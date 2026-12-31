import type { PrismaClient } from "@/generated/prisma/client";
import prices from "../../prices.json";
import data from "./content-snapshot.json";

// Read-only stand-in for the database, used when DATABASE_URL is not set. It serves the
// content saved by `npm run content:export` and understands only the query options that
// the public pages use. Tables that are not in the file are empty.
type Row = Record<string, unknown>;
type Args = { where?: Row; orderBy?: Row | Row[]; skip?: number; take?: number; include?: Row; select?: Row };

const DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const tables: Record<string, Row[]> = Object.fromEntries(
  Object.entries(data as unknown as Record<string, Row[]>).map(([name, rows]) => [name, rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === "string" && DATE.test(v) ? new Date(v) : v])))]),
);

// prices.json holds the price per person of each package, in rupees. An empty one stays hidden.
const amounts = Object.entries(prices).flatMap(([name, value]) => {
  const amount = Number(String(value).replace(/[₹,\s]/g, ""));
  return amount > 0 ? [[name, `₹${amount.toLocaleString("en-IN")}`] as const] : [];
});
for (const [name, price] of amounts) {
  const row = tables.package.find((p) => p.name === name);
  if (!row) throw new Error(`prices.json: there is no package called "${name}".`);
  Object.assign(row, { price: `${price} per person`, showPrice: true });
}
if (amounts.length) tables.fAQ = tables.fAQ.filter((f) => f.question !== "Why are prices not listed on the website?");

/** How a relation field finds its rows. */
type Relation = { table: string; one?: boolean; match: (row: Row, other: Row) => boolean };
const parent = (table: string, key: string): Relation => ({ table, one: true, match: (r, o) => o.id === r[key] });
const children = (table: string, key: string): Relation => ({ table, match: (r, o) => o[key] === r.id });
const linked = (activity: Row, destination: Row) => (activity.destinationIds as number[]).includes(destination.id as number);
const RELATIONS: Record<string, Record<string, Relation>> = {
  destination: { packages: children("package", "destinationId"), treks: children("trek", "destinationId"), faqs: children("fAQ", "destinationId"), activities: { table: "activity", match: (d, a) => linked(a, d) } },
  package: { destination: parent("destination", "destinationId"), faqs: children("fAQ", "packageId") },
  trek: { destination: parent("destination", "destinationId") },
  activity: { destinations: { table: "destination", match: linked } },
  blog: { category: parent("blogCategory", "categoryId") },
  blogCategory: { posts: children("blog", "categoryId") },
  offer: { package: parent("package", "packageId") },
};
const related = (rel: Relation, row: Row) => (tables[rel.table] ?? []).filter((o) => rel.match(row, o));
const comparable = (v: unknown) => (v instanceof Date ? v.getTime() : typeof v === "boolean" ? Number(v) : v) as number | string;

const OPS: Record<string, (value: unknown, wanted: unknown) => boolean> = {
  not: (v, w) => v !== w,
  in: (v, w) => (w as unknown[]).includes(v),
  lte: (v, w) => v != null && comparable(v) <= comparable(w),
  gte: (v, w) => v != null && comparable(v) >= comparable(w),
  array_contains: (v, w) => Array.isArray(v) && v.includes(w),
};

function matches(table: string, row: Row, where: Row = {}): boolean {
  return Object.entries(where).every(([key, wanted]) => {
    if (wanted === undefined) return true;
    if (key === "OR") return (wanted as Row[]).some((w) => matches(table, row, w));
    const rel = RELATIONS[table]?.[key];
    if (rel) return related(rel, row).some((o) => matches(rel.table, o, (rel.one ? wanted : (wanted as { some: Row }).some) as Row));
    if (wanted === null || typeof wanted !== "object" || wanted instanceof Date) return comparable(row[key] ?? null) === comparable(wanted);
    return Object.entries(wanted).every(([op, w]) => {
      if (!OPS[op]) throw new Error(`The saved content does not support the filter "${op}".`);
      return OPS[op](row[key], w);
    });
  });
}

function shape(table: string, row: Row, { include, select }: Args): Row {
  const out: Row = select ? {} : { ...row };
  for (const [key, want] of Object.entries(select ?? include ?? {})) {
    if (!want) continue;
    const rel = RELATIONS[table]?.[key];
    if (!rel) { out[key] = row[key]; continue; }
    const found = query(rel.table, want === true ? {} : (want as Args), related(rel, row));
    out[key] = rel.one ? (found[0] ?? null) : found;
  }
  return out;
}

function query(table: string, args: Args = {}, rows = tables[table] ?? []): Row[] {
  const order = [args.orderBy ?? []].flat().flatMap((o) => Object.entries(o));
  const sorted = rows.filter((r) => matches(table, r, args.where)).sort((a, b) => {
    for (const [key, direction] of order) {
      const [x, y] = [comparable(a[key]), comparable(b[key])];
      if (x !== y) return (x < y ? -1 : 1) * (direction === "desc" ? -1 : 1);
    }
    return 0;
  });
  const from = args.skip ?? 0;
  return sorted.slice(from, args.take === undefined ? undefined : from + args.take).map((r) => shape(table, r, args));
}

const reader = (table: string) => ({
  findMany: async (args?: Args) => query(table, args),
  findFirst: async (args?: Args) => query(table, { ...args, take: 1 })[0] ?? null,
  findUnique: async (args?: Args) => query(table, { ...args, take: 1 })[0] ?? null,
  count: async (args?: Args) => query(table, { where: args?.where }).length,
});

export const snapshotDb = () => new Proxy({}, { get: (_, name) => (typeof name === "string" && name !== "then" ? reader(name) : undefined) }) as unknown as PrismaClient;
