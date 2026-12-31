// Safe readers for the JSON columns.
export type Pair = { title: string; text: string };
export type Img = { src: string; alt: string };

export const asStrings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "") : [];

export const asPairs = (v: unknown): Pair[] =>
  Array.isArray(v)
    ? v.flatMap((x) => (x && typeof x === "object" && typeof x.title === "string" ? [{ title: x.title, text: String(x.text ?? "") }] : []))
    : [];

export const asImages = (v: unknown): Img[] =>
  Array.isArray(v)
    ? v.flatMap((x) => (x && typeof x === "object" && typeof x.src === "string" ? [{ src: x.src, alt: String(x.alt ?? "") }] : []))
    : [];

/** Wildlife tours have their own place on the homepage. */
export const isWildlife = (p: { name: string }) => /wildlife|snow leopard/i.test(p.name);
