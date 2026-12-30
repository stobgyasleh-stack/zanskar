import { CalendarDays, Check, Flower2, Leaf, type LucideIcon, MapPin, Moon, Mountain, Plane, Route, Snowflake, Sparkles, Sun } from "lucide-react";
import type { Img, Pair } from "@/lib/content";
import { resolveImage } from "@/lib/images";
import { breadcrumbLd } from "@/lib/seo";
import { REGIONS, type RegionKey } from "@/lib/site";
import Link from "next/link";
import { ButtonLink } from "../ui/button";
import { JsonLd } from "../ui/json-ld";
import { Markdown } from "../ui/markdown";
import { SmartImage } from "../ui/smart-image";

const pick = (rules: [RegExp, LucideIcon][], text: string, other: LucideIcon) => rules.find(([re]) => re.test(text))?.[1] ?? other;
const FACT_ICONS: [RegExp, LucideIcon][] = [
  [/airport|flight/i, Plane], [/season|month|rest|days/i, CalendarDays], [/altitude|height|peak|town/i, Mountain], [/from|route|drive|distance| to /i, Route], [/region|village|start/i, MapPin],
];
const SEASON_ICONS: [RegExp, LucideIcon][] = [
  [/star|night|moon/i, Moon], [/winter|snow/i, Snowflake], [/spring|early summer/i, Flower2], [/autumn|fall/i, Leaf], [/summer/i, Sun],
];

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

type HeroProps = { name: string; slug: string; region: RegionKey; tagline: string | null; text: string; image: string | null; imageAlt: string | null; facts: Pair[]; hasPackages: boolean };

export function DestinationHero({ name, slug, region, tagline, text, image, imageAlt, facts, hasPackages }: HeroProps) {
  const slot = `destinations/${slug}`;
  const file = resolveImage(image, slot);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Destinations", path: "/destinations" }, { name, path: `/destinations/${slug}` }];
  return (
    <>
      <section className={`on-dark relative isolate overflow-hidden bg-night text-white ${facts.length ? "pb-14 md:pb-16" : ""}`}>
        {/* The photo keeps to the right on wide screens, where it still looks sharp. */}
        <div className={`absolute inset-y-0 right-0 -z-10 w-full ${file ? "lg:w-[60%]" : ""}`}>
          <SmartImage src={image} slot={slot} alt={file ? imageAlt || name : ""} sizes="(min-width: 1024px) 60vw, 100vw" className="absolute inset-0" imageClassName="object-[50%_60%]" dark priority={!!file} />
          <div className="absolute inset-0 bg-linear-to-r from-night via-night/25 to-transparent to-65% max-lg:hidden" />
          <div className="absolute inset-0 bg-linear-to-b from-night/70 via-night/50 to-night/95 lg:from-night/25 lg:via-transparent lg:to-night/70" />
        </div>
        <div className="wrap flex min-h-[29rem] flex-col gap-8 pt-6 pb-11 lg:min-h-[33rem]">
          <JsonLd data={breadcrumbLd(crumbs)} />
          <nav aria-label="Breadcrumb" className="text-sm text-white/80">
            <ol className="flex flex-wrap gap-x-2 gap-y-1">
              {crumbs.map((c, i) => <li key={c.path} className="flex gap-2">{i > 0 && <span aria-hidden="true">/</span>}{i < crumbs.length - 1 ? <Link href={c.path} className="hover:text-white hover:underline">{c.name}</Link> : <span aria-current="page" className="text-white">{c.name}</span>}</li>)}
            </ol>
          </nav>
          <div className="my-auto max-w-xl">
            <p className="flex w-fit items-center gap-2 rounded-full bg-white/12 px-3.5 py-1.5 text-sm font-medium"><MapPin size={15} aria-hidden="true" className="text-accent" />{REGIONS[region]}</p>
            <h1 className="mt-4 text-[2.75rem] leading-[1.04] font-extrabold text-balance text-white sm:text-6xl lg:text-[4.25rem]">{name}</h1>
            {tagline && <p className="mt-4 font-script text-2xl leading-snug text-accent sm:text-[1.75rem]">{tagline}</p>}
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-white/90">{text}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="#enquire" className="min-h-13 px-7">Plan your visit</ButtonLink>
              {hasPackages && <ButtonLink href="#packages" variant="outlineLight" className="min-h-13 px-7">See packages</ButtonLink>}
            </div>
          </div>
        </div>
      </section>
      {facts.length > 0 && (
        <div className="wrap relative z-10 -mt-14 md:-mt-16">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-6 rounded-panel bg-white p-5 shadow-menu sm:p-7 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-line">
            {facts.slice(0, 4).map((f) => {
              const Icon = pick(FACT_ICONS, f.title, Sparkles);
              return (
                <div key={f.title} className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4 lg:px-5 lg:first:pl-1 lg:last:pr-1">
                  <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-cream text-accent-deep"><Icon size={21} /></span>
                  <div className="min-w-0"><dt className="text-sm text-soft">{f.title}</dt><dd className="mt-0.5 leading-snug font-semibold text-navy">{f.text}</dd></div>
                </div>
              );
            })}
          </dl>
        </div>
      )}
    </>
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

export function Experiences({ name, items, photo }: { name: string; items: Pair[]; photo?: Img }) {
  if (!items.length) return null;
  return (
    <section className="section bg-cream">
      <div className={`wrap ${photo ? "grid gap-9 lg:grid-cols-[0.62fr_1.38fr] lg:gap-14" : ""}`}>
        {photo && <SmartImage src={photo.src} alt={photo.alt} sizes="(min-width: 1024px) 360px, 100vw" className="aspect-[4/3] rounded-panel lg:aspect-auto lg:h-full lg:min-h-[30rem]" />}
        <div>
          <Heading start="Things to do in" end={name} />
          <dl className={`grid gap-x-10 gap-y-7 sm:grid-cols-2 ${photo ? "" : "lg:grid-cols-3"}`}>
            {items.map((e, i) => <div key={i} className="border-t-2 border-accent/70 pt-4"><dt className="font-display text-lg leading-snug font-bold text-navy">{e.title}</dt><dd className="mt-2 leading-relaxed whitespace-pre-line text-soft">{e.text}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function BestTime({ text }: { text: string | null }) {
  const seasons = splitTopics(text);
  if (!seasons.length) return null;
  const intro = seasons[0].title ? null : seasons.shift()!;
  return (
    <section className="section wrap">
      <Heading start="Best time" end="to visit" />
      {intro && <Markdown text={intro.text} className={seasons.length ? "mb-7" : ""} />}
      {seasons.length > 0 && (
        <ul className={`grid gap-4 sm:grid-cols-2 ${seasons.length % 2 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {seasons.map((s) => {
            const Icon = pick(SEASON_ICONS, s.title, CalendarDays);
            return (
              <li key={s.title} className="rounded-panel bg-linear-to-b from-[#dcebfb] to-[#f3f8fd] p-6">
                <Icon size={30} strokeWidth={1.6} aria-hidden="true" className="text-azure" />
                <h3 className="mt-4 text-xl">{s.title}</h3>
                <Markdown text={s.text} className="mt-2" />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function TravelInfo({ text, name }: { text: string | null; name: string }) {
  const topics = splitTopics(text);
  if (!topics.length) return null;
  return (
    <section className="on-dark section bg-night text-white">
      <div className="wrap grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
        <div>
          <Heading light start="Before" end="you go" text={`Roads, weather and local rules change through the year. Ask us for the latest before you travel to ${name}.`} />
          <ButtonLink href="#enquire" variant="outlineLight">Ask a question</ButtonLink>
        </div>
        <dl className="divide-y divide-white/15 border-y border-white/15">
          {topics.map((t, i) => (
            <div key={i} className={`grid gap-2 py-5 sm:gap-6 ${t.title ? "sm:grid-cols-[11rem_1fr]" : ""}`}>
              {t.title && <dt className="font-display text-lg leading-snug font-bold text-accent">{t.title}</dt>}
              <dd><Markdown text={t.text} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
