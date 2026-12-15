// Reemplaza @/db/client: la misma base de la app, en memoria y con las
// migraciones reales. Algunos módulos arman sus consultas al importarse, así
// que la conexión es una sola y entre tests se restauran los datos iniciales.
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as schema from "@/db/schema";

const MIGRATIONS_DIR = join(__dirname, "../../drizzle");

export const sqlite = new Database(":memory:");
export const db = drizzle(sqlite, { schema });

for (const file of readdirSync(MIGRATIONS_DIR)
  .filter((f) => f.endsWith(".sql"))
  .sort()) {
  const sql = readFileSync(join(MIGRATIONS_DIR, file), "utf8");
  for (const statement of sql.split("--> statement-breakpoint")) {
    sqlite.exec(statement);
  }
}

const tables = sqlite
  .prepare<[], { name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
  )
  .all()
  .map((t) => t.name);

const initial = tables.map((name) => ({
  name,
  rows: sqlite.prepare(`SELECT * FROM "${name}"`).all() as Record<
    string,
    unknown
  >[],
}));

const restore = sqlite.transaction(() => {
  for (const name of tables) sqlite.exec(`DELETE FROM "${name}"`);
  sqlite.exec("DELETE FROM sqlite_sequence");
  for (const { name, rows } of initial) {
    for (const row of rows) {
      const cols = Object.keys(row);
      sqlite
        .prepare(
          `INSERT INTO "${name}" (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${cols.map((c) => `@${c}`).join(", ")})`,
        )
        .run(row);
    }
  }
});

export function resetDatabase() {
  sqlite.pragma("foreign_keys = OFF");
  restore();
  sqlite.pragma("foreign_keys = ON");
}
