import { outranks } from "@/features/account/internal/setup";
import type { AccountRole } from "@/features/account/internal/types";
import { canManageStock } from "@/features/inventory/internal/movement/utils/auth";

const ROLES: AccountRole[] = ["admin", "librarian", "staff"];

describe("RN-10 jerarquía de cuentas", () => {
  test.each([
    ["admin", ["librarian", "staff"]],
    ["librarian", ["staff"]],
    ["staff", []],
  ] as const)("%s está sobre %p", (actor, below) => {
    expect(ROLES.filter((target) => outranks(actor, target))).toEqual(below);
  });
});

describe("RN-12 permisos de inventario", () => {
  test.each([
    ["admin", true],
    ["librarian", true],
    ["staff", false],
  ] as const)("%s → %s", (role, allowed) => {
    expect(canManageStock(role)).toBe(allowed);
  });
});
