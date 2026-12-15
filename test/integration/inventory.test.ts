import { db } from "@/db/client";
import { copy } from "@/db/schema";
import { markCopiesLabeled } from "@/features/inventory/internal/copy/service";
import {
  exitCopies,
  registerCopies,
} from "@/features/inventory/internal/movement/service";
import { lendCopies } from "@/features/loans/internal/loan/service";
import {
  CopiesNotExitableError,
  ForbiddenError,
  LabelConflictError,
} from "@/features/shared/errors/errors";
import { eq } from "drizzle-orm";
import {
  addCopies,
  addVisitor,
  bookInput,
  rowCount,
  setupAccounts,
} from "../support/fixtures";

let accounts: Awaited<ReturnType<typeof setupAccounts>>;
beforeEach(async () => {
  accounts = await setupAccounts();
});

describe("RN-12 solo Administrador y Bibliotecario mueven inventario", () => {
  test.each(["admin", "librarian"] as const)(
    "%s registra una entrada",
    async (role) => {
      await expect(
        addCopies(accounts[role], "Anaconda", 2),
      ).resolves.toHaveLength(2);
    },
  );

  test("el Auxiliar no puede registrar entradas y no se guarda nada", async () => {
    await expect(addCopies(accounts.staff, "Anaconda")).rejects.toThrow(
      ForbiddenError,
    );
    expect(await rowCount("stock_movement")).toBe(0);
    expect(await rowCount("copy")).toBe(0);
  });

  test("el Auxiliar no puede dar de baja", async () => {
    const copyIds = await addCopies(accounts.librarian, "Anaconda");
    await expect(
      exitCopies(accounts.staff, { reason: "loss", copyIds }),
    ).rejects.toThrow(ForbiddenError);
  });

  test("el Auxiliar sí puede etiquetar", async () => {
    const copyIds = await addCopies(accounts.librarian, "Anaconda");
    const result = await markCopiesLabeled(accounts.staff, { copyIds });
    expect(result.failed).toEqual([]);
  });
});

describe("RN-15 entradas de inventario", () => {
  test("numera los ejemplares de un libro de forma correlativa", async () => {
    const [first] = await addCopies(accounts.librarian, "Bestiario", 2);
    const [{ bookId }] = await db.select().from(copy).where(eq(copy.id, first));

    const more = await registerCopies(accounts.librarian, {
      reason: "donation",
      lines: [{ bookId, quantity: 2 }],
    });

    const numbers = (
      await db.select().from(copy).where(eq(copy.bookId, bookId))
    )
      .map((c) => c.copyNumber)
      .sort();
    expect(numbers).toEqual([1, 2, 3, 4]);
    expect(more.lines[0].copies.map((c) => c.copyNumber)).toEqual([3, 4]);
  });

  test("RN-09 si una línea choca de tejuelo, la entrada completa se deshace", async () => {
    // Mismo autor y mismas 3 primeras letras del título: mismo tejuelo. El
    // choque se detecta al escribir la segunda línea, con la primera ya guardada.
    const first = await bookInput("Cuentos de amor", "Quiroga");
    const second = { ...first, title: "Cuentos de la selva" };

    await expect(
      registerCopies(accounts.librarian, {
        reason: "purchase",
        lines: [
          { quantity: 3, book: first },
          { quantity: 2, book: second },
        ],
      }),
    ).rejects.toThrow(
      expect.objectContaining({
        constructor: LabelConflictError,
        lineIndex: 1,
      }),
    );

    expect(await rowCount("book")).toBe(0);
    expect(await rowCount("copy")).toBe(0);
    expect(await rowCount("stock_movement")).toBe(0);
  });
});

describe("RN-16 bajas", () => {
  test("no se puede dar de baja un ejemplar prestado", async () => {
    const copyIds = await addCopies(accounts.librarian, "Anaconda");
    await lendCopies(accounts.staff, {
      visitorId: await addVisitor(),
      copyIds,
    });

    await expect(
      exitCopies(accounts.librarian, { reason: "discard", copyIds }),
    ).rejects.toThrow(CopiesNotExitableError);
  });

  test("la baja queda firmada por quien la hizo", async () => {
    const copyIds = await addCopies(accounts.librarian, "Anaconda");
    const { movement } = await exitCopies(accounts.admin, {
      reason: "loss",
      copyIds,
      notes: "No apareció en el inventario",
    });
    expect(movement.signedById).toBe(accounts.admin);
  });
});
