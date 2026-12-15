import {
  reputationOf,
  type LineHistory,
} from "@/features/loans/internal/visitor/reputation";

const history = (h: Partial<LineHistory>): LineHistory => ({
  resolved: 0,
  late: 0,
  damaged: 0,
  discarded: 0,
  lost: 0,
  ...h,
});

// Puntos: retraso 1, daño 2, descarte 3, pérdida 4. Puntaje = puntos / resueltos.
describe("RN-04 tabla de decisión de reputación", () => {
  test.each([
    ["sin historial", {}, "new"],
    ["2 préstamos limpios", { resolved: 2 }, "new"],
    ["3 préstamos limpios", { resolved: 3 }, "reliable"],
    ["puntaje 0,33 (1 retraso en 3)", { resolved: 3, late: 1 }, "reliable"],
    ["puntaje 0,5 (2 retrasos en 4)", { resolved: 4, late: 2 }, "regular"],
    ["puntaje 0,4 (1 daño en 5)", { resolved: 5, damaged: 1 }, "reliable"],
    ["puntaje 0,67 (1 daño en 3)", { resolved: 3, damaged: 1 }, "regular"],
    ["1 pérdida en 10", { resolved: 10, lost: 1 }, "reliable"],
    [
      "2 graves con puntaje 1,4",
      { resolved: 5, lost: 1, discarded: 1 },
      "regular",
    ],
    [
      "2 graves con puntaje 1,75",
      { resolved: 4, lost: 1, discarded: 1 },
      "at_risk",
    ],
    ["3 graves aunque sea nuevo", { resolved: 3, lost: 3 }, "at_risk"],
    [
      "3 graves en 40 préstamos",
      { resolved: 40, lost: 2, discarded: 1 },
      "at_risk",
    ],
  ] as const)("%s → %s", (_, h, expected) => {
    expect(reputationOf(history(h))).toBe(expected);
  });

  test("cada incidente pesa distinto: retraso < daño < descarte < pérdida", () => {
    const at = (h: Partial<LineHistory>) =>
      reputationOf(history({ resolved: 5, ...h }));
    // Con 5 préstamos, el umbral de "regular" es 2,5 puntos.
    expect(at({ late: 2 })).toBe("reliable");
    expect(at({ late: 3 })).toBe("regular");
    expect(at({ damaged: 1 })).toBe("reliable");
    expect(at({ damaged: 2 })).toBe("regular");
    expect(at({ discarded: 1 })).toBe("regular");
    expect(at({ lost: 1 })).toBe("regular");
  });
});
