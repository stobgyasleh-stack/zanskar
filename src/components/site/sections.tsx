import { Check, Minus, Plus } from "lucide-react";
import type { Pair } from "@/lib/content";
import { getPage } from "@/lib/queries";
import { ButtonLink } from "../ui/button";
import { Markdown } from "../ui/markdown";

export function SectionHead({ title, text, action }: { title: string; text?: string | null; action?: { href: string; label: string } }) {
  return (
    <div className="mb-7 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <h2 className="h-section max-w-[22ch]">{title}</h2>
        {text && <p className="lede mt-2.5 max-w-[58ch]">{text}</p>}
      </div>
      {action && <ButtonLink href={action.href} variant="secondary" className="self-start md:self-auto md:shrink-0">{action.label}</ButtonLink>}
    </div>
  );
}

export function FaqList({ faqs }: { faqs: { id: number; question: string; answer: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {faqs.map((f) => (
        <details key={f.id} className="group">
          <summary className="flex items-start justify-between gap-6 py-5 text-lg font-medium text-navy hover:text-mountain">
            <h3 className="font-sans text-inherit">{f.question}</h3>
            <Plus aria-hidden="true" size={22} className="mt-0.5 shrink-0 text-mountain transition-transform duration-300 group-open:rotate-45" />
          </summary>
          <p className="max-w-[68ch] pb-6 leading-relaxed whitespace-pre-line text-soft">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

/** A titled part of a detail page. Renders nothing when there is no content. */
export function Part({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="border-t border-line py-10 first:border-t-0 first:pt-0 md:py-12">
      <h2 className="mb-6 text-2xl sm:text-3xl">{title}</h2>
      {children}
    </section>
  );
}

export const TextPart = ({ title, text }: { title: string; text: string | null }) =>
  text?.trim() ? <Part title={title}><Markdown text={text} /></Part> : null;

export function ListPart({ title, items, excluded = false }: { title: string; items: string[]; excluded?: boolean }) {
  if (!items.length) return null;
  const Icon = excluded ? Minus : Check;
  return (
    <Part title={title}>
      <ul className="grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
        {items.map((t, i) => <li key={i} className="flex gap-3 leading-relaxed"><Icon aria-hidden="true" size={20} className={`mt-1 shrink-0 ${excluded ? "text-stone" : "text-mountain"}`} />{t}</li>)}
      </ul>
    </Part>
  );
}

export function Itinerary({ days }: { days: Pair[] }) {
  if (!days.length) return null;
  return (
    <Part title="Day-wise itinerary">
      <ol className="ml-1.5 border-l border-mountain/40">
        {days.map((d, i) => (
          <li key={i} className="relative pb-8 pl-7 last:pb-0">
            <span aria-hidden="true" className="absolute top-2 -left-[5.5px] size-2.5 rounded-full bg-mountain" />
            <h3 className="font-sans text-lg font-semibold">Day {i + 1}{d.title && `: ${d.title}`}</h3>
            {d.text && <p className="mt-2 max-w-[66ch] leading-relaxed whitespace-pre-line text-soft">{d.text}</p>}
          </li>
        ))}
      </ol>
    </Part>
  );
}

/** Closing invitation used at the foot of most pages. */
export async function EnquiryCta({ title, text }: { title?: string; text?: string }) {
  const p = await getPage("home-cta");
  return (
    <section className="on-dark bg-navy text-white">
      <div className="wrap flex flex-col gap-7 py-11 md:flex-row md:items-center md:justify-between md:py-14">
        <div>
          <h2 className="h-section text-white">{title ?? p.heading}</h2>
          <p className="mt-4 max-w-[54ch] text-lg leading-relaxed text-white/80">{text ?? p.intro}</p>
        </div>
        <ButtonLink href="/contact" variant="light" className="self-start md:shrink-0 md:self-auto">Plan Your Custom Trip</ButtonLink>
      </div>
    </section>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: { href: string; label: string } }) {
  return (
    <div className="flex flex-col gap-8 rounded-panel bg-mist px-6 py-10 sm:px-10 md:py-12 lg:flex-row lg:items-end lg:justify-between">
      <div><h2 className="h-section max-w-[24ch]">{title}</h2>
      <p className="lede mt-4 max-w-[56ch]">{text}</p></div>
      {action && <ButtonLink href={action.href} className="shrink-0 self-start lg:self-auto">{action.label}</ButtonLink>}
    </div>
  );
}
