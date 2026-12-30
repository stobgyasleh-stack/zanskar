import "server-only";
import { db } from "../db";
import { RESOURCES, type Model, type Resource } from "./resources";

type Row = Record<string, unknown> & { id: number };
type Delegate = {
  findMany(a: object): Promise<Row[]>;
  findUnique(a: object): Promise<Row | null>;
  count(a: object): Promise<number>;
  create(a: object): Promise<Row>;
  update(a: object): Promise<Row>;
  delete(a: object): Promise<Row>;
};

/** Prisma types each model separately, so shared CRUD needs one narrow, untyped doorway. */
export const table = (model: Model, client: unknown = db) => (client as Record<Model, Delegate>)[model];

export const getResource = (key: string): Resource | null => (Object.hasOwn(RESOURCES, key) ? RESOURCES[key] : null);

/** General FAQs only: the others are edited with their destination or package. */
export const baseWhere = (r: Resource) => (r.model === "fAQ" ? { destinationId: null, packageId: null } : {});

export async function getOptions() {
  const [destinations, blogCategories, packages] = await Promise.all([
    db.destination.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.blogCategory.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.package.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return { destinations, blogCategories, packages };
}
export type Options = Awaited<ReturnType<typeof getOptions>>;
