import { normalizeRecoveryCode } from "@/features/account/internal/recovery";
import {
  recoverAdminSchema,
  setInitialPasswordSchema,
} from "@/features/account/internal/schemas";
import { INITIAL_PASSWORD } from "@/features/account/internal/setup";

describe("RN-14 contraseña nueva", () => {
  test.each([
    ["12345", false],
    ["123456", true],
    ["a".repeat(128), true],
    ["a".repeat(129), false],
    [INITIAL_PASSWORD, false],
  ])("%p → válida=%s", (newPassword, valid) => {
    expect(setInitialPasswordSchema.safeParse({ newPassword }).success).toBe(
      valid,
    );
  });
});

describe("RN-11 código de recuperación", () => {
  test("ignora mayúsculas, espacios y guiones", () => {
    expect(normalizeRecoveryCode(" abcd-efgh ijkl ")).toBe("ABCDEFGHIJKL");
  });

  test.each([
    ["ABCD-EFGH-JKLM", true],
    ["abcd efgh jklm", true],
    ["ABCD-EFGH-JKL", false],
    ["ABCD-EFGH-JKLMN", false],
  ])("%p → válido=%s", (code, valid) => {
    expect(
      recoverAdminSchema.safeParse({ code, password: "123456" }).success,
    ).toBe(valid);
  });
});
