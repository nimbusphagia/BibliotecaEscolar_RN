// La base rechaza datos inválidos aunque se salten las validaciones de la app.
import { sqlite } from "../support/db";
import { createAuthor } from "@/features/catalog/internal/author/service";
import { createVisitor } from "@/features/loans/internal/visitor/service";
import { DuplicateError } from "@/features/shared/errors/errors";
import { addCopies, addVisitor, setupAccounts } from "../support/fixtures";

const run = (sql: string) => () => sqlite.exec(sql);

describe("RN-22 restricciones CHECK", () => {
  test.each([
    ["estado de ejemplar desconocido", "UPDATE copy SET status = 'stolen'"],
    ["número de ejemplar 0", "UPDATE copy SET copy_number = 0"],
    ["libro con 0 páginas", "UPDATE book SET page_count = 0"],
    ["plazo de préstamo 0", "UPDATE loan_rule SET max_days = 0"],
    [
      "rol de cuenta desconocido",
      "UPDATE account SET role = 'root' WHERE role = 'staff'",
    ],
  ])("%s", async (_, sql) => {
    const ids = await setupAccounts();
    await addCopies(ids.librarian, "Trilce");
    expect(run(sql)).toThrow(/CHECK constraint failed/);
  });

  test("una línea de préstamo resuelta necesita su resultado", async () => {
    const ids = await setupAccounts();
    const [copyId] = await addCopies(ids.librarian, "Trilce");
    const visitorId = await addVisitor();
    sqlite.exec(
      `INSERT INTO loan_movement (loaned_by_id, loaned_to_id, expires_by) VALUES (${ids.staff}, ${visitorId}, '2026-01-01')`,
    );
    expect(
      run(
        `INSERT INTO loan_movement_line (movement_id, copy_id, resolved_at) VALUES (1, ${copyId}, unixepoch())`,
      ),
    ).toThrow(/CHECK constraint failed/);
  });
});

describe("RN-22 índices únicos y claves foráneas", () => {
  test("un ejemplar no puede estar en dos préstamos abiertos", async () => {
    const ids = await setupAccounts();
    const [copyId] = await addCopies(ids.librarian, "Trilce");
    const visitorId = await addVisitor();
    sqlite.exec(
      `INSERT INTO loan_movement (loaned_by_id, loaned_to_id, expires_by) VALUES
        (${ids.staff}, ${visitorId}, '2026-01-01'),
        (${ids.staff}, ${visitorId}, '2026-01-01');
       INSERT INTO loan_movement_line (movement_id, copy_id) VALUES (1, ${copyId})`,
    );
    expect(
      run(
        `INSERT INTO loan_movement_line (movement_id, copy_id) VALUES (2, ${copyId})`,
      ),
    ).toThrow(/UNIQUE constraint failed/);
  });

  test("solo existe un estante por defecto", () => {
    expect(
      run(
        "INSERT INTO shelf (name, name_key, is_default) VALUES ('Otro', 'otro', 1)",
      ),
    ).toThrow(/UNIQUE constraint failed/);
  });

  test("las claves foráneas están activas", () => {
    expect(
      run(
        "INSERT INTO copy (book_id, copy_number, shelf_id) VALUES (999, 1, 1)",
      ),
    ).toThrow(/FOREIGN KEY constraint failed/);
  });
});

describe("RN-20 duplicados en mantenedores", () => {
  test("un autor repetido, aunque cambien mayúsculas y tildes, se informa como duplicado", async () => {
    await createAuthor({ firstName: "Gabriel", lastName: "García Márquez" });
    await expect(
      createAuthor({ firstName: "gabriel", lastName: "GARCIA  MARQUEZ" }),
    ).rejects.toThrow(DuplicateError);
  });

  test("un visitante repetido se informa como duplicado", async () => {
    await createVisitor({ name: "Ana Torres", role: "teacher" });
    await expect(
      createVisitor({ name: "ana torres", role: "teacher" }),
    ).rejects.toThrow(DuplicateError);
  });
});
