import { db } from "@/db/client";
import {
  direction,
  hasNoReferences,
  hasNoRows,
  hasRows,
  likeTokens,
  rowCount,
  toPage,
  type Reference,
} from "@/db/helpers";
import { author, bookCollaborator, series } from "@/db/schema";
import type { Executor } from "@/db/transaction";
import { Page } from "@/features/shared/types/types";
import { and, asc, eq, getTableColumns } from "drizzle-orm";
import type {
  Author,
  AuthorListFilters,
  AuthorUsage,
  AuthorWithBookCount,
  CollaboratorRole,
  NewAuthor,
} from "./types";

const collab: Reference = {
  table: bookCollaborator,
  column: bookCollaborator.collaboratorId,
};
const collabAs = (role: CollaboratorRole): Reference => ({
  ...collab,
  where: eq(bookCollaborator.role, role),
});
const authoredSeries: Reference = { table: series, column: series.authorId };

const bookCount = rowCount(collab, author.id, bookCollaborator.bookId);
const seriesCount = rowCount(authoredSeries, author.id);

export async function findAuthorById(id: number): Promise<Author | null> {
  const [row] = await db.select().from(author).where(eq(author.id, id));
  return row ?? null;
}

export async function listAuthors(
  filters: AuthorListFilters,
): Promise<Page<AuthorWithBookCount>> {
  const { tokens, role, withBooks, sortBy, sortDir, limit, offset } = filters;

  const withRole = role ? hasRows(collabAs(role), author.id) : undefined;

  const bookPresence =
    withBooks === undefined
      ? undefined
      : withBooks
        ? hasRows(collab, author.id)
        : hasNoRows(collab, author.id);

  const where = and(
    ...likeTokens(author.nameKey, tokens),
    withRole,
    bookPresence,
  );

  const sortKey = {
    name: author.nameKey,
    createdAt: author.createdAt,
    bookCount,
  }[sortBy];

  const items = await db
    .select({ ...getTableColumns(author), bookCount })
    .from(author)
    .where(where)
    .orderBy(direction(sortDir)(sortKey), asc(author.nameKey), asc(author.id))
    .limit(limit)
    .offset(offset);
  return toPage(items, filters);
}

export async function countAuthorUsage(
  id: number,
): Promise<AuthorUsage | null> {
  const [row] = await db
    .select({ books: bookCount, series: seriesCount })
    .from(author)
    .where(eq(author.id, id));
  return row ?? null;
}

export async function insertAuthor(values: NewAuthor): Promise<Author> {
  const [row] = await db.insert(author).values(values).returning();
  return row;
}

export function findAuthorByIdSync(ex: Executor, id: number): Author | null {
  return ex.select().from(author).where(eq(author.id, id)).get() ?? null;
}

export function updateAuthorSync(
  ex: Executor,
  id: number,
  patch: Partial<NewAuthor>,
): Author | null {
  return (
    ex.update(author).set(patch).where(eq(author.id, id)).returning().get() ??
    null
  );
}

/** Libros en los que el autor figura como escritor. */
export function findWrittenBookIdsSync(ex: Executor, id: number): number[] {
  return ex
    .selectDistinct({ id: bookCollaborator.bookId })
    .from(bookCollaborator)
    .where(
      and(
        eq(bookCollaborator.collaboratorId, id),
        eq(bookCollaborator.role, "writer"),
      ),
    )
    .all()
    .map((r) => r.id);
}

export async function deleteAuthorIfUnused(id: number): Promise<boolean> {
  const deleted = await db
    .delete(author)
    .where(
      and(
        eq(author.id, id),
        hasNoReferences(author.id, collab, authoredSeries),
      ),
    )
    .returning({ id: author.id });
  return deleted.length > 0;
}
