import {
  lendSchema,
  returnSchema,
} from "@/features/loans/internal/loan/schemas";

const copies = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe("RN-02 validación de un préstamo", () => {
  test.each([
    [0, false],
    [1, true],
    [5, true],
    [6, false],
  ])("%i ejemplares → válido=%s", (n, valid) => {
    expect(
      lendSchema.safeParse({ visitorId: 1, copyIds: copies(n) }).success,
    ).toBe(valid);
  });

  test("rechaza el mismo ejemplar dos veces", () => {
    const result = lendSchema.safeParse({ visitorId: 1, copyIds: [3, 3] });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(
      "El mismo ejemplar aparece más de una vez",
    );
  });

  test.each([0, -1, 1.5])("rechaza el id %p", (id) => {
    expect(lendSchema.safeParse({ visitorId: id, copyIds: [1] }).success).toBe(
      false,
    );
  });

  test("normaliza las notas y deja null si quedan vacías", () => {
    const parse = (notes: string | null) =>
      lendSchema.parse({ visitorId: 1, copyIds: [1], notes }).notes;
    expect(parse("  plan   lector ")).toBe("plan lector");
    expect(parse("   ")).toBeNull();
    expect(parse(null)).toBeNull();
  });

  test.each([
    [500, true],
    [501, false],
  ])("notas de %i caracteres → válido=%s", (length, valid) => {
    const notes = "a".repeat(length);
    expect(
      lendSchema.safeParse({ visitorId: 1, copyIds: [1], notes }).success,
    ).toBe(valid);
  });
});

describe("RN-07 validación de una devolución", () => {
  test("el resultado por defecto es devuelto", () => {
    expect(
      returnSchema.parse({ items: [{ copyId: 1 }] }).items[0].outcome,
    ).toBe("returned");
  });

  test("rechaza un resultado desconocido", () => {
    expect(
      returnSchema.safeParse({ items: [{ copyId: 1, outcome: "stolen" }] })
        .success,
    ).toBe(false);
  });

  test.each([
    [50, true],
    [51, false],
  ])("%i ejemplares → válido=%s", (n, valid) => {
    const items = copies(n).map((copyId) => ({ copyId }));
    expect(returnSchema.safeParse({ items }).success).toBe(valid);
  });
});
