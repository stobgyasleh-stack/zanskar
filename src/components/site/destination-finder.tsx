"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useRef, useState } from "react";

type Item = { name: string; region: "LADAKH" | "KASHMIR"; card: React.ReactNode };
const TABS = [{ key: "ALL", label: "All" }, { key: "KASHMIR", label: "Kashmir" }, { key: "LADAKH", label: "Ladakh" }] as const;

/** One row of tall photo cards. On large screens the card under the pointer opens up. */
export function DestinationFinder({ items }: { items: Item[] }) {
  const [region, setRegion] = useState<(typeof TABS)[number]["key"]>("ALL");
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState("");
  const row = useRef<HTMLUListElement>(null);
  const q = query.trim().toLowerCase();
  const inTab = (key: string) => items.filter((d) => key === "ALL" || d.region === key);
  const shown = inTab(region).filter((d) => d.name.toLowerCase().includes(q));
  const open = shown.some((d) => d.name === chosen) ? chosen : shown[0]?.name;
  const move = (by: number) => row.current?.scrollBy({ left: by * row.current.clientWidth * 0.7, behavior: "smooth" });
  const reset = () => { setChosen(""); row.current?.scrollTo({ left: 0 }); };
  const arrow = "grid size-12 place-items-center rounded-full border border-navy/15 bg-white text-navy transition-colors hover:border-accent hover:bg-accent";
  return (
    <div>
      <div className="flex items-end justify-between gap-8">
        <div>
          <p className="font-script text-2xl text-accent-deep sm:text-[1.75rem]">Top destinations</p>
          <h2 className="mt-1 text-[6.6vw] leading-[1.12] whitespace-nowrap sm:text-4xl lg:text-5xl">Where do you want to go?</h2>
        </div>
        <div className="hidden gap-2.5 md:flex">
          <button type="button" aria-label="Previous destinations" onClick={() => move(-1)} className={arrow}><ChevronLeft size={21} /></button>
          <button type="button" aria-label="More destinations" onClick={() => move(1)} className={arrow}><ChevronRight size={21} /></button>
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Region" className="flex rounded-full bg-white p-1.5 shadow-card md:w-auto">
          {TABS.map(({ key, label }) => (
            <button key={key} type="button" aria-pressed={region === key} onClick={() => { setRegion(key); reset(); }}
              className={`min-h-11 flex-1 rounded-full px-4 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors sm:px-6 ${region === key ? "bg-navy text-white" : "text-navy hover:text-accent-deep"}`}>
              {label} <span className={`ml-1 text-sm font-medium ${region === key ? "text-accent" : "text-soft"}`}>{inTab(key).length}</span>
            </button>
          ))}
        </div>
        <div className="relative md:w-80">
          <label htmlFor="destination-search" className="sr-only">Search destinations</label>
          <Search size={19} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-accent-deep" />
          <input id="destination-search" type="search" value={query} onChange={(e) => { setQuery(e.target.value); reset(); }} placeholder="Search destinations" className="field rounded-full! border-transparent! py-3.5! pr-5! pl-12.5! shadow-card" />
        </div>
      </div>
      {shown.length > 0 ? (
        <ul ref={row} className="-mx-5 mt-6 flex snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:snap-none lg:gap-4 lg:px-0">
          {shown.map((d) => (
            <li key={d.name} data-open={d.name === open} onPointerEnter={(e) => e.pointerType === "mouse" && setChosen(d.name)} onFocus={() => setChosen(d.name)}
              className="group/card w-[76%] shrink-0 snap-start transition-[width] duration-500 ease-out sm:w-[44%] lg:w-[12.5rem] lg:data-[open=true]:w-[27rem]">
              {d.card}
            </li>
          ))}
        </ul>
      ) : <p role="status" className="mt-6 rounded-card bg-white px-6 py-12 text-lg text-soft">No destination matches “{query}”. Try Leh, Zanskar or Srinagar.</p>}
    </div>
  );
}
