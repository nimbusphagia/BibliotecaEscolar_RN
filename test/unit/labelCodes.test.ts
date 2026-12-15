import {
  authorCode,
  titleCode,
} from "@/features/catalog/internal/_shared/codes";

describe("RN-08 código del título para el tejuelo", () => {
  test.each([
    ["Doce cuentos peregrinos", [], "DOC"],
    ["El principito", [], "PRI"],
    ["La casa de los espíritus", [], "CAS"],
    ["Ñandú", [], "NAN"],
    ["Él", [], "EL"],
    ["De la A a la Z", [], "Z"],
    ["1984", [], "198"],
    ["Harry Potter y la cámara secreta", ["Harry Potter"], "CAM"],
    // Si se omite todo, vuelve a usar las palabras omitidas
    ["Mafalda", ["Mafalda"], "MAF"],
    ["", [], null],
    ["¿¡!?", [], null],
  ] as const)("%p omitiendo %p → %p", (title, omit, expected) => {
    expect(titleCode(title, omit)).toBe(expected);
  });
});

describe("RN-08 código del autor", () => {
  test.each([
    ["Gabriel", "García Márquez", "GAR"],
    ["Antoine", "de Saint-Exupéry", "SAI"],
    ["Quino", null, "QUI"],
  ] as const)("%s %s → %s", (first, last, expected) => {
    expect(authorCode(first, last)).toBe(expected);
  });
});
