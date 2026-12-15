import { sqlite } from "../support/db";
import {
  lendCopies,
  returnCopies,
} from "@/features/loans/internal/loan/service";
import type { LineOutcome } from "@/features/loans/internal/loan/types";
import {
  getVisitorHistory,
  getVisitorItem,
} from "@/features/loans/internal/visitor/service";
import {
  addCopies,
  addVisitor,
  daysFromToday,
  setLoanExpiry,
  setupAccounts,
} from "../support/fixtures";

let accounts: Awaited<ReturnType<typeof setupAccounts>>;
let pool: number[];
beforeEach(async () => {
  accounts = await setupAccounts();
  pool = await addCopies(accounts.librarian, "Papelucho", 20);
});

/** Presta un ejemplar y lo devuelve hoy, `daysLate` días después del vencimiento. */
async function loanReturned(
  visitorId: number,
  daysLate: number,
  outcome: LineOutcome = "returned",
) {
  const copyIds = [pool.shift()!];
  const { movement } = await lendCopies(accounts.staff, { visitorId, copyIds });
  await setLoanExpiry(movement.id, daysFromToday(-daysLate));
  await returnCopies(accounts.staff, {
    items: [{ copyId: copyIds[0], outcome }],
  });
  return movement.id;
}

describe("RN-05 los retrasos de hasta 3 días no cuentan", () => {
  test.each([
    [0, 0],
    [3, 0],
    [4, 1],
    [10, 1],
  ])("devuelto %i días tarde cuenta %i retraso", async (daysLate, late) => {
    const visitorId = await addVisitor();
    await loanReturned(visitorId, daysLate);

    expect(await getVisitorHistory(visitorId)).toMatchObject({
      resolved: 1,
      late,
    });
  });
});

describe("RN-04 reputación a partir del historial", () => {
  test("con menos de 3 préstamos es nuevo", async () => {
    const visitorId = await addVisitor();
    await loanReturned(visitorId, 0);
    await loanReturned(visitorId, 0);

    expect((await getVisitorItem(visitorId)).reputation).toBe("new");
  });

  test("con 3 devoluciones a tiempo es confiable", async () => {
    const visitorId = await addVisitor();
    for (let i = 0; i < 3; i++) await loanReturned(visitorId, 0);

    expect((await getVisitorItem(visitorId)).reputation).toBe("reliable");
  });

  test("el mismo retraso pesa más con menos préstamos", async () => {
    const few = await addVisitor();
    const many = await addVisitor();
    for (const visitorId of [few, many]) {
      await loanReturned(visitorId, 5);
      await loanReturned(visitorId, 5);
    }
    await loanReturned(few, 0);
    for (let i = 0; i < 4; i++) await loanReturned(many, 0);

    expect((await getVisitorItem(few)).reputation).toBe("regular");
    expect((await getVisitorItem(many)).reputation).toBe("reliable");
  });

  test("3 pérdidas lo dejan con incidencias aunque sea nuevo", async () => {
    const visitorId = await addVisitor();
    for (let i = 0; i < 3; i++) await loanReturned(visitorId, 0, "lost");

    expect((await getVisitorItem(visitorId)).reputation).toBe("at_risk");
  });

  test("solo cuentan los últimos 12 meses", async () => {
    const visitorId = await addVisitor();
    for (let i = 0; i < 3; i++) await loanReturned(visitorId, 0, "lost");
    sqlite.exec(
      "UPDATE loan_movement_line SET resolved_at = unixepoch('now', '-13 months')",
    );

    expect((await getVisitorItem(visitorId)).reputation).toBe("new");
    expect((await getVisitorHistory(visitorId)).lost).toBe(3);
  });
});
