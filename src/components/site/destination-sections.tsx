import { Check } from "lucide-react";
import type { Pair } from "@/lib/content";

/** Splits admin text at its ### headings. Text without headings comes back as one untitled part. */
export function splitTopics(text: string | null): Pair[] {
  if (!text?.trim()) return [];
  const [intro, ...rest] = `\n${text.replace(/\r\n?/g, "\n")}`.split(/\n###\s+/);
  const topics = rest.map((t) => { const [title, ...body] = t.split("\n"); return { title: title.trim(), text: body.join("\n").trim() }; });
  return intro.trim() ? [{ title: "", text: intro.trim() }, ...topics] : topics;
}

/** Serif heading used through the page. */
export function Heading({ start, end, text, light }: { start: string; end: string; text?: string; light?: boolean }) {
  return (
    <div className="mb-7 md:mb-9">
      <h2 className={`font-serif text-[2rem] leading-[1.1] font-semibold text-balance sm:text-[2.75rem] ${light ? "text-white" : ""}`}>{start} <em className={light ? "text-accent" : "text-azure"}>{end}</em></h2>
      {text && <p className={`mt-3 max-w-[60ch] text-lg leading-relaxed ${light ? "text-white/80" : "text-soft"}`}>{text}</p>}
    </div>
  );
}

/** One white block of the page. */
export function Block({ id, title, end, note, children }: { id?: string; title: string; end: string; note?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 rounded-panel bg-white p-5 shadow-card sm:p-8">
      <h2 className="text-2xl sm:text-[1.75rem]">{title} <span className="text-azure">{end}</span></h2>
      {note && <p className="mt-2 max-w-[65ch] leading-relaxed text-soft">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Takes the "Night in ..." line out of a day, so it can stand on its own. */
export function splitDay(text: string) {
  const lines = text.split("\n").map((t) => t.trim()).filter(Boolean);
  const night = lines.find((t) => /^Night (in|near|by) /.test(t));
  return { stops: lines.filter((t) => t !== night), night };
}

export function Highlights({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <>
      <h3 className="mt-9 text-xl">Highlights</h3>
      <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {items.map((t, i) => <li key={i} className="flex gap-3 leading-relaxed"><span aria-hidden="true" className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent text-navy"><Check size={14} strokeWidth={3} /></span>{t}</li>)}
      </ul>
    </>
  );
}
