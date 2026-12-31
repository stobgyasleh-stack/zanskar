"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { buttonClass } from "../ui/button";

type Item = { name: string; card: React.ReactNode };

/** The heading on the left and a row of tall photo cards that runs to the edge of the screen. On large screens the card under the pointer opens up. */
export function DestinationFinder({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(items[0]?.name);
  const row = useRef<HTMLUListElement>(null);
  const move = (by: number) => {
    const el = row.current;
    if (!el) return;
    const next = Math.min(items.length - 1, Math.max(0, items.findIndex((d) => d.name === open) + by));
    setOpen(items[next].name);
    // Closed cards all have the same width, so the place of the next card is known before it opens.
    const closed = Math.min(...[...el.children].map((x) => x.clientWidth)) + 16;
    el.scrollTo({ left: next * closed, behavior: "smooth" });
  };
  const arrow = "grid size-11 shrink-0 place-items-center rounded-full border border-navy/20 text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white disabled:pointer-events-none disabled:opacity-35";
  const all = (className: string) => <Link href="/destinations" className={buttonClass("primary", `min-h-12 px-6 ${className}`)}>See all<span className="lg:sr-only">destinations</span><ArrowRight size={18} aria-hidden="true" /></Link>;
  return (
    <div className="grid gap-5 lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-center lg:gap-11">
      <div>
        <p className="font-script text-2xl text-accent-deep sm:text-[1.75rem]">Top destinations</p>
        <h2 className="mt-1 font-serif text-[2.25rem] leading-[1.06] font-semibold sm:text-5xl lg:text-[2.875rem]">Where do you <em className="text-azure lg:block">want to go?</em></h2>
        <p className="mt-3 leading-relaxed text-soft max-lg:hidden">High valleys, mountain lakes and old monasteries across Ladakh, with Kashmir close by.</p>
        <div className="mt-5 hidden items-center gap-2.5 lg:flex">
          {all("mr-1")}
          <button type="button" aria-label="Previous destination" disabled={open === items[0]?.name} onClick={() => move(-1)} className={arrow}><ChevronLeft size={21} /></button>
          <button type="button" aria-label="Next destination" disabled={open === items.at(-1)?.name} onClick={() => move(1)} className={arrow}><ChevronRight size={21} /></button>
        </div>
      </div>
      <ul ref={row} aria-label="Destinations" className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mr-[calc(max(0px,(100vw-1440px)/2)*-1-2rem)] lg:ml-0 lg:snap-none lg:gap-4 lg:rounded-l-panel lg:pr-12 lg:pl-0">
        {items.map((d) => (
          <li key={d.name} data-open={d.name === open} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(d.name)} onFocus={() => setOpen(d.name)}
            className="group/card w-[80%] shrink-0 snap-start transition-[width] duration-500 ease-out sm:w-[44%] lg:w-[12.5rem] lg:data-[open=true]:w-[27rem]">
            {d.card}
          </li>
        ))}
      </ul>
      {all("w-full sm:w-fit lg:hidden")}
    </div>
  );
}
