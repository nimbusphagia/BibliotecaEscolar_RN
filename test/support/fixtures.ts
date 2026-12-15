import { db } from "@/db/client";
import { account, loanMovement } from "@/db/schema";
import {
  completeSetup,
  setInitialPassword,
} from "@/features/account/internal/service";
import type { AccountRole } from "@/features/account/internal/types";
import { createAuthor } from "@/features/catalog/internal/author/service";
import { listCategories } from "@/features/catalog/internal/category/service";
import { listSubcategories } from "@/features/catalog/internal/subcategory/service";
import { registerCopies } from "@/features/inventory/internal/movement/service";
import { listSchoolGrades } from "@/features/loans/internal/reference/service";
import { createVisitor } from "@/features/loans/internal/visitor/service";
import type { VisitorRole } from "@/features/loans/internal/visitor/types";
import { addDays, toISODate } from "@/features/shared/format/dates";
import { eq, sql } from "drizzle-orm";

export const ADMIN_PASSWORD = "admin-pass-1";
export const USER_PASSWORD = "user-pass-1";

/** Configuración inicial completa; librarian y staff ya cambiaron su contraseña. */
export async function setupAccounts() {
  const recoveryCode = await completeSetup({ password: ADMIN_PASSWORD });
  const rows = await db.select().from(account);
  const ids = Object.fromEntries(rows.map((a) => [a.role, a.id])) as Record<
    AccountRole,
    number
  >;
  for (const role of ["librarian", "staff"] as const) {
    await setInitialPassword(ids[role], { newPassword: USER_PASSWORD });
  }
  return { ...ids, recoveryCode };
}

export async function addVisitor(role: VisitorRole = "student", name?: string) {
  const [grade] = await listSchoolGrades();
  const visitor = await createVisitor({
    name: name ?? `Visitante ${role} ${Math.random().toString(36).slice(2, 7)}`,
    role,
    gradeId: role === "student" ? grade.id : null,
  });
  return visitor.id;
}

const idOf = async (
  list: () => Promise<{ id: number; name: string }[]>,
  name: string,
) => (await list()).find((i) => i.name === name)!.id;

/** Datos de un libro nuevo, clasificado como Literatura / Cuento. */
export async function bookInput(title: string, authorLastName = title) {
  const author = await createAuthor({
    firstName: "Autor",
    lastName: authorLastName,
  });
  return {
    title,
    categoryId: await idOf(listCategories, "Literatura"),
    subcategoryId: await idOf(listSubcategories, "Cuento"),
    collaborators: [{ authorId: author.id, role: "writer" as const }],
  };
}

/** Registra un libro nuevo con `quantity` ejemplares y devuelve sus ids. */
export async function addCopies(actorId: number, title: string, quantity = 1) {
  const result = await registerCopies(actorId, {
    reason: "purchase",
    lines: [{ quantity, book: await bookInput(title) }],
  });
  return result.lines[0].copies.map((c) => c.copyId);
}

export const daysFromToday = (days: number) => addDays(toISODate(), days);

/** Mueve el vencimiento de un préstamo, como si se hubiera hecho antes. */
export async function setLoanExpiry(loanId: number, expiresBy: string) {
  await db
    .update(loanMovement)
    .set({ expiresBy })
    .where(eq(loanMovement.id, loanId));
}

export const rowCount = async (table: string) =>
  db.get<{ n: number }>(sql.raw(`SELECT count(*) AS n FROM ${table}`)).n;
