import "server-only";
import { z } from "zod";
import type { Field } from "./resources";

const imagePath = z.string().trim().max(500).regex(/^\/(images|media)\/[\w./ -]+$/, "Upload an image, or enter a path that starts with /images/.").refine((v) => !v.includes(".."), "That path is not allowed.");
const emptyToNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : (v ?? null));
const pair = z.object({ title: z.string().trim().max(300), text: z.string().trim().max(5000) });

function fieldSchema(f: Field): z.ZodType {
  const text = (s: z.ZodString) => (f.required ? s.min(1, `${f.label} is required.`) : z.preprocess(emptyToNull, s.nullable()));
  switch (f.type) {
    case "text":
    case "textarea":
    case "markdown":
      return text(z.string().trim().max(f.max, `Use at most ${f.max} characters.`));
    case "url":
      return z.preprocess(emptyToNull, z.url({ protocol: /^https?$/, error: "Enter a full address that starts with https://" }).max(f.max).nullable());
    case "path":
      return z.string().trim().max(f.max).regex(/^\/(?!\/)[^\s?#]*$/, "Enter a path that starts with /").transform((v) => (v === "/" ? v : v.replace(/\/+$/, "")));
    case "target":
      return z.string().trim().max(f.max).regex(/^(\/(?![/\\])\S*|https?:\/\/\S+)$/, "Enter a path that starts with /, or a full https:// address.");
    case "slug":
      return z.string().trim().max(160).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens.");
    case "number":
      return z.coerce.number({ error: "Enter a whole number." }).int("Enter a whole number.").min(-100000).max(100000);
    case "checkbox":
      return z.boolean();
    case "datetime":
      return z.preprocess(emptyToNull, z.coerce.date({ error: "Enter a valid date." }).nullable());
    case "image":
      return f.required ? z.preprocess((v) => v ?? "", z.string().min(1, `${f.label} is required.`).pipe(imagePath)) : z.preprocess(emptyToNull, imagePath.nullable());
    case "video":
      return z.preprocess(emptyToNull, z.string().max(500).regex(/^\/media\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.(mp4|webm)$/, "Upload a video file.").nullable());
    case "images":
      return z.array(z.object({ src: imagePath, alt: z.string().trim().max(255) })).max(60);
    case "strings":
      return z.array(z.string().trim().max(500)).max(100).transform((a) => a.filter(Boolean));
    case "pairs":
      return z.array(pair).max(100).transform((a) => a.filter((p) => p.title || p.text));
    case "faqs":
      return z.array(z.object({ question: z.string().trim().max(300), answer: z.string().trim().max(5000) })).max(50).transform((a) => a.filter((q) => q.question && q.answer));
    case "select": {
      const e = z.enum(Object.keys(f.options) as [string, ...string[]], { error: `Choose a ${f.label.toLowerCase()}.` });
      return f.required ? e : z.preprocess(emptyToNull, e.nullable());
    }
    case "relation":
      return z.preprocess(emptyToNull, z.coerce.number().int().positive().nullable());
    case "relations":
      return z.array(z.coerce.number().int().positive()).max(100);
  }
}

export function validate(fields: Field[], input: unknown) {
  const schema = z.object(Object.fromEntries(fields.map((f) => [f.name, fieldSchema(f)])));
  const result = schema.safeParse(input);
  if (result.success) return { data: result.data as Record<string, unknown>, errors: null };
  const errors: Record<string, string> = {};
  for (const i of result.error.issues) errors[String(i.path[0] ?? "form")] ??= i.message;
  return { data: null, errors };
}
