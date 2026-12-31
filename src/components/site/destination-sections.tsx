import { Check, ChevronDown, Moon } from "lucide-react";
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

/** The days of a plan as cards that open. The first one is open. */
export function DayList({ days }: { days: Pair[] }) {
  return (
    <ol className="space-y-3">
      {days.map((day, i) => {
        const { stops, night } = splitDay(day.text);
        return (
          <li key={i} className="group/day relative not-last:before:absolute not-last:before:top-7 not-last:before:-bottom-9 not-last:before:left-[1.3125rem] not-last:before:w-0.5 not-last:before:bg-[#fbd090] sm:not-last:before:left-[1.4375rem] grid grid-cols-[2.75rem_minmax(0,1fr)] gap-2.5 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-4">
            <span className="z-10 mt-2 grid size-11 place-content-center rounded-full bg-navy text-center text-white transition-colors group-has-[details[open]]/day:bg-accent group-has-[details[open]]/day:text-navy sm:mt-1.5 sm:size-12"><span className="block text-[0.625rem] leading-none opacity-85">Day</span><span className="mt-0.5 block font-display text-lg leading-none font-bold">{i + 1}</span></span>
            <details open={i === 0} className="day-card group overflow-hidden rounded-card border border-line bg-white transition-[border-color,box-shadow] open:border-accent open:shadow-card">
              <summary className="flex min-h-15 items-center gap-3 px-4 py-3 transition-colors group-open:bg-cream sm:gap-4 sm:px-5">
                <span className="min-w-0 flex-1"><h3 className="font-sans text-base font-semibold sm:text-lg">{day.title}</h3>{night && <span className="mt-1 flex items-center gap-1.5 text-sm text-soft"><Moon size={14} aria-hidden="true" className="shrink-0 text-azure" />{night}</span>}</span>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mist text-navy transition-[rotate,background-color] duration-300 group-open:rotate-180 group-open:bg-accent"><ChevronDown size={18} aria-hidden="true" /></span>
              </summary>
              {stops.length > 0 && <ul className="space-y-2.5 px-4 py-4 sm:px-5">{stops.map((t) => <li key={t} className="flex gap-3 leading-relaxed"><span aria-hidden="true" className="mt-0.5 grid size-5.5 shrink-0 place-items-center rounded-full bg-cream text-accent-deep"><Check size={13} strokeWidth={3} /></span>{t}</li>)}</ul>}
            </details>
          </li>
        );
      })}
    </ol>
  );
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
