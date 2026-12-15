import {
  changeOwnPassword,
  completeSetup,
  listLowerAccounts,
  login,
  recoverAdmin,
  resetAccountPassword,
} from "@/features/account/internal/service";
import type { AccountRole } from "@/features/account/internal/types";
import {
  ForbiddenError,
  InvalidCredentialsError,
  SetupClosedError,
} from "@/features/shared/errors/errors";
import {
  ADMIN_PASSWORD,
  setupAccounts,
  USER_PASSWORD,
} from "../support/fixtures";

describe("RN-21 configuración inicial", () => {
  test("crea las tres cuentas y solo el administrador queda listo para usar", async () => {
    await completeSetup({ password: ADMIN_PASSWORD });

    const admin = await login({ role: "admin", password: ADMIN_PASSWORD });
    expect(admin.mustChangePassword).toBe(false);
    for (const role of ["librarian", "staff"] as const) {
      const other = await login({ role, password: "library_password_123" });
      expect(other.mustChangePassword).toBe(true);
    }
  });

  test("no se puede repetir", async () => {
    await completeSetup({ password: ADMIN_PASSWORD });
    await expect(completeSetup({ password: "otra-clave" })).rejects.toThrow(
      SetupClosedError,
    );
  });

  test("el código de recuperación tiene 12 caracteres en grupos de 4", async () => {
    const code = await completeSetup({ password: ADMIN_PASSWORD });
    expect(code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  });
});

describe("Inicio de sesión", () => {
  beforeEach(() => setupAccounts());

  test("rechaza una contraseña incorrecta", async () => {
    await expect(
      login({ role: "admin", password: "incorrecta" }),
    ).rejects.toThrow(InvalidCredentialsError);
  });

  test("no expone el hash de la contraseña", async () => {
    const admin = await login({ role: "admin", password: ADMIN_PASSWORD });
    expect(admin).not.toHaveProperty("passwordHash");
    expect(admin).not.toHaveProperty("recoveryHash");
  });
});

describe("RN-10 cada cuenta restablece solo a las de menor rango", () => {
  let ids: Record<AccountRole, number>;
  beforeEach(async () => {
    ids = await setupAccounts();
  });

  test.each([
    ["admin", "librarian", true],
    ["admin", "staff", true],
    ["librarian", "staff", true],
    ["librarian", "admin", false],
    ["staff", "librarian", false],
    ["staff", "admin", false],
    ["librarian", "librarian", false],
  ] as const)("%s → %s: permitido = %s", async (actor, target, allowed) => {
    const attempt = resetAccountPassword(ids[actor], { role: target });
    if (allowed) {
      await expect(attempt).resolves.toMatchObject({
        mustChangePassword: true,
      });
    } else {
      await expect(attempt).rejects.toThrow(ForbiddenError);
    }
  });

  test("lista solo las cuentas de menor rango", async () => {
    const roles = async (actor: AccountRole) =>
      (await listLowerAccounts(ids[actor])).map((a) => a.role);

    expect(await roles("admin")).toEqual(["librarian", "staff"]);
    expect(await roles("librarian")).toEqual(["staff"]);
    expect(await roles("staff")).toEqual([]);
  });

  test("tras el restablecimiento, la cuenta vuelve a la contraseña inicial", async () => {
    await resetAccountPassword(ids.librarian, { role: "staff" });

    await expect(
      login({ role: "staff", password: USER_PASSWORD }),
    ).rejects.toThrow(InvalidCredentialsError);
    await expect(
      login({ role: "staff", password: "library_password_123" }),
    ).resolves.toMatchObject({ mustChangePassword: true });
  });
});

describe("RN-14 cambio de contraseña", () => {
  test("exige la contraseña actual", async () => {
    const ids = await setupAccounts();
    await expect(
      changeOwnPassword(ids.staff, {
        currentPassword: "incorrecta",
        newPassword: "nueva-clave",
      }),
    ).rejects.toThrow(InvalidCredentialsError);
  });
});

describe("RN-11 recuperación del administrador", () => {
  test("el código sirve una vez y se reemplaza por uno nuevo", async () => {
    const { recoveryCode } = await setupAccounts();

    const newCode = await recoverAdmin({
      code: recoveryCode.toLowerCase().replaceAll("-", " "),
      password: "nueva-clave",
    });

    expect(newCode).not.toBe(recoveryCode);
    await expect(
      login({ role: "admin", password: "nueva-clave" }),
    ).resolves.toBeDefined();
    await expect(
      recoverAdmin({ code: recoveryCode, password: "otra-clave" }),
    ).rejects.toThrow(InvalidCredentialsError);
  });

  test("rechaza un código incorrecto", async () => {
    await setupAccounts();
    await expect(
      recoverAdmin({ code: "AAAA-BBBB-CCCC", password: "nueva-clave" }),
    ).rejects.toThrow(InvalidCredentialsError);
  });
});
