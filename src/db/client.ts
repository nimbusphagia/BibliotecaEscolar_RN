import { openDatabaseSync } from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";
import * as schema from "./schema";

export const sqlite = openDatabaseSync("library.db", {
  enableChangeListener: true,
});
// WAL + synchronous NORMAL: escrituras mucho más rápidas, seguras ante cierres
// de la app (solo un corte de energía podría perder la última transacción).
sqlite.execSync(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA temp_store = MEMORY;
  PRAGMA foreign_keys = ON;
`);

export const db = drizzle(sqlite, { schema });
