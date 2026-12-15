import { addDays, toISODate } from "@/features/shared/format/dates";

describe("RN-01 cálculo de vencimientos", () => {
  test.each([
    ["2026-03-10", 7, "2026-03-17"],
    ["2026-01-28", 7, "2026-02-04"],
    ["2026-12-28", 10, "2027-01-07"],
    ["2028-02-25", 7, "2028-03-03"],
    ["2028-02-28", 1, "2028-02-29"],
    ["2026-03-04", -4, "2026-02-28"],
  ])("%s + %i días = %s", (from, days, expected) => {
    expect(addDays(from, days)).toBe(expected);
  });

  test("usa la fecha local, no UTC", () => {
    expect(toISODate(new Date(2026, 11, 31, 23, 30))).toBe("2026-12-31");
  });
});
