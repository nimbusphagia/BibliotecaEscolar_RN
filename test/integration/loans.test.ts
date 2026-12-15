import { db } from "@/db/client";
import { account, copy } from "@/db/schema";
import {
  getVisitorLoanStatus,
  lendCopies,
  returnCopies,
} from "@/features/loans/internal/loan/service";
import { updateVisitor } from "@/features/loans/internal/visitor/service";
import {
  CopiesNotLendableError,
  ForbiddenError,
  LoanLimitError,
  ValidationError,
  VisitorBlockedError,
} from "@/features/shared/errors/errors";
import { eq, inArray } from "drizzle-orm";
import {
  addCopies,
  addVisitor,
  daysFromToday,
  rowCount,
  setLoanExpiry,
  setupAccounts,
} from "../support/fixtures";

const statusOf = async (ids: number[]) =>
  (
    await db
      .select({ status: copy.status })
      .from(copy)
      .where(inArray(copy.id, ids))
  ).map((c) => c.status);

let accounts: Awaited<ReturnType<typeof setupAccounts>>;
beforeEach(async () => {
  accounts = await setupAccounts();
});

describe("RN-01 plazo del préstamo según el rol", () => {
  test.each([
    ["student", 7],
    ["teacher", 10],
  ] as const)("%s: vence en %i días", async (role, days) => {
    const visitorId = await addVisitor(role);
    const copyIds = await addCopies(accounts.librarian, "Cuentos de la selva");

    const { movement } = await lendCopies(accounts.staff, {
      visitorId,
      copyIds,
    });

    expect(movement.expiresBy).toBe(daysFromToday(days));
    expect(await statusOf(copyIds)).toEqual(["on_loan"]);
  });
});

describe("RN-02 máximo 5 ejemplares a la vez", () => {
  test("acepta hasta 5 sumando préstamos y rechaza el sexto", async () => {
    const visitorId = await addVisitor();
    const copyIds = await addCopies(accounts.librarian, "Papelucho", 6);

    await lendCopies(accounts.staff, {
      visitorId,
      copyIds: copyIds.slice(0, 3),
    });
    await lendCopies(accounts.staff, {
      visitorId,
      copyIds: copyIds.slice(3, 5),
    });

    await expect(
      lendCopies(accounts.staff, { visitorId, copyIds: [copyIds[5]] }),
    ).rejects.toThrow(LoanLimitError);
    expect(await statusOf([copyIds[5]])).toEqual(["available"]);
  });

  test("al devolver, vuelve a tener cupo", async () => {
    const visitorId = await addVisitor();
    const copyIds = await addCopies(accounts.librarian, "Papelucho", 6);
    await lendCopies(accounts.staff, {
      visitorId,
      copyIds: copyIds.slice(0, 5),
    });

    await returnCopies(accounts.staff, { items: [{ copyId: copyIds[0] }] });

    await expect(
      lendCopies(accounts.staff, { visitorId, copyIds: [copyIds[5]] }),
    ).resolves.toBeDefined();
  });
});

describe("RN-03 bloqueo con 3 ejemplares vencidos", () => {
  async function lendOverdue(visitorId: number, copyIds: number[]) {
    const { movement } = await lendCopies(accounts.staff, {
      visitorId,
      copyIds,
    });
    await setLoanExpiry(movement.id, daysFromToday(-1));
  }

  test("con 2 vencidos aún puede pedir", async () => {
    const visitorId = await addVisitor();
    const copyIds = await addCopies(accounts.librarian, "Mafalda", 3);
    await lendOverdue(visitorId, copyIds.slice(0, 2));

    await expect(
      lendCopies(accounts.staff, { visitorId, copyIds: [copyIds[2]] }),
    ).resolves.toBeDefined();
  });

  test("con 3 vencidos queda bloqueado hasta devolver", async () => {
    const visitorId = await addVisitor();
    const copyIds = await addCopies(accounts.librarian, "Mafalda", 4);
    await lendOverdue(visitorId, copyIds.slice(0, 3));

    expect(await getVisitorLoanStatus(visitorId)).toMatchObject({
      overdue: 3,
      blocked: true,
      remaining: 0,
    });
    await expect(
      lendCopies(accounts.staff, { visitorId, copyIds: [copyIds[3]] }),
    ).rejects.toThrow(VisitorBlockedError);

    await returnCopies(accounts.staff, { items: [{ copyId: copyIds[0] }] });
    await expect(
      lendCopies(accounts.staff, { visitorId, copyIds: [copyIds[3]] }),
    ).resolves.toBeDefined();
  });

  test("un préstamo que vence hoy no cuenta como vencido", async () => {
    const visitorId = await addVisitor();
    const copyIds = await addCopies(accounts.librarian, "Mafalda", 3);
    const { movement } = await lendCopies(accounts.staff, {
      visitorId,
      copyIds,
    });
    await setLoanExpiry(movement.id, daysFromToday(0));

    expect(await getVisitorLoanStatus(visitorId)).toMatchObject({
      overdue: 0,
      blocked: false,
    });
  });
});

describe("RN-06 solo se prestan ejemplares disponibles a visitantes activos", () => {
  test("rechaza el préstamo completo si un ejemplar ya está prestado", async () => {
    const [a, b] = await addCopies(accounts.librarian, "Rayuela", 2);
    const first = await addVisitor();
    const second = await addVisitor();
    await lendCopies(accounts.staff, { visitorId: first, copyIds: [a] });
    const loansBefore = await rowCount("loan_movement");

    const attempt = lendCopies(accounts.staff, {
      visitorId: second,
      copyIds: [b, a],
    });

    await expect(attempt).rejects.toThrow(CopiesNotLendableError);
    await expect(attempt).rejects.toMatchObject({
      problems: [{ copyId: a, problem: "on_loan" }],
    });
    expect(await rowCount("loan_movement")).toBe(loansBefore);
    expect(await statusOf([b])).toEqual(["available"]);
  });

  test("rechaza un ejemplar que no existe sin guardar nada", async () => {
    const visitorId = await addVisitor();
    const [a] = await addCopies(accounts.librarian, "Rayuela");

    await expect(
      lendCopies(accounts.staff, { visitorId, copyIds: [a, 9999] }),
    ).rejects.toMatchObject({
      problems: [{ copyId: 9999, problem: "not_found" }],
    });
    expect(await rowCount("loan_movement")).toBe(0);
    expect(await rowCount("loan_movement_line")).toBe(0);
  });

  test("no presta a un visitante inactivo", async () => {
    const visitorId = await addVisitor();
    const copyIds = await addCopies(accounts.librarian, "Rayuela");
    await updateVisitor(visitorId, { active: false });

    await expect(
      lendCopies(accounts.staff, { visitorId, copyIds }),
    ).rejects.toThrow(ValidationError);
  });

  test("RN-14 una cuenta con la contraseña inicial no puede prestar", async () => {
    const visitorId = await addVisitor();
    const copyIds = await addCopies(accounts.librarian, "Rayuela");
    await db
      .update(account)
      .set({ mustChangePassword: true })
      .where(eq(account.id, accounts.staff));

    await expect(
      lendCopies(accounts.staff, { visitorId, copyIds }),
    ).rejects.toThrow(ForbiddenError);
  });
});

describe("RN-07 resultado de cada devolución", () => {
  test("cada resultado deja el ejemplar en el estado correcto", async () => {
    const visitorId = await addVisitor();
    const copyIds = await addCopies(accounts.librarian, "Trilce", 4);
    await lendCopies(accounts.staff, { visitorId, copyIds });
    const [ok, damaged, discarded, lost] = copyIds;

    const result = await returnCopies(accounts.staff, {
      items: [
        { copyId: ok, outcome: "returned" },
        { copyId: damaged, outcome: "returned_damaged" },
        { copyId: discarded, outcome: "discarded" },
        { copyId: lost, outcome: "lost" },
      ],
    });

    expect(result).toMatchObject({ returned: 1, damaged: 1 });
    expect(result.lost).not.toBeNull();
    expect(result.discarded).not.toBeNull();
    expect(await statusOf([ok, damaged, discarded, lost])).toEqual([
      "available",
      "available",
      "discarded",
      "lost",
    ]);
    const [{ damagedAt }] = await db
      .select({ damagedAt: copy.damagedAt })
      .from(copy)
      .where(eq(copy.id, damaged));
    expect(damagedAt).not.toBeNull();
  });

  test("no acepta devolver un ejemplar que no está prestado", async () => {
    const [a] = await addCopies(accounts.librarian, "Trilce");

    await expect(
      returnCopies(accounts.staff, { items: [{ copyId: a }] }),
    ).rejects.toThrow(ValidationError);
  });
});
