import {
  assertCanBorrow,
  loanStateOf,
  statusOf,
} from "@/features/loans/internal/loan/rules";
import {
  LoanLimitError,
  VisitorBlockedError,
} from "@/features/shared/errors/errors";

describe("RN-02 / RN-03 assertCanBorrow", () => {
  test.each([
    // abiertos, vencidos, pedidos, resultado
    [0, 0, 1, null],
    [0, 0, 5, null],
    [0, 0, 6, LoanLimitError],
    [4, 0, 1, null],
    [4, 0, 2, LoanLimitError],
    [5, 0, 1, LoanLimitError],
    [2, 2, 3, null],
    [3, 3, 1, VisitorBlockedError],
    [5, 5, 1, VisitorBlockedError],
  ])("abiertos=%i vencidos=%i pide=%i", (open, overdue, requested, error) => {
    const attempt = () => assertCanBorrow({ open, overdue }, requested);
    if (error) expect(attempt).toThrow(error);
    else expect(attempt).not.toThrow();
  });

  test("el bloqueo por vencidos se informa antes que el límite", () => {
    expect(() => assertCanBorrow({ open: 5, overdue: 3 }, 1)).toThrow(
      VisitorBlockedError,
    );
  });
});

describe("RN-03 statusOf", () => {
  test.each([
    [0, 0, false, 5],
    [3, 0, false, 2],
    [5, 2, false, 0],
    [2, 3, true, 0],
  ])(
    "abiertos=%i vencidos=%i → bloqueado=%s, quedan %i",
    (open, overdue, blocked, remaining) => {
      expect(statusOf({ open, overdue })).toEqual({
        open,
        overdue,
        blocked,
        remaining,
      });
    },
  );
});

describe("loanStateOf", () => {
  test.each([
    [true, 2, "overdue"],
    [false, 1, "open"],
    [false, 0, "closed"],
  ] as const)("vencido=%s abiertos=%i → %s", (overdue, openCount, state) => {
    expect(loanStateOf({ overdue, openCount })).toBe(state);
  });
});
