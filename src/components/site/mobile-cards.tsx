"use client";

import { Building2, Compass, type LucideIcon, Mountain, Sparkles, Waves } from "lucide-react";
import { useRef, useState } from "react";

const ICONS: Record<string, LucideIcon> = { Popular: Compass, Valleys: Mountain, Lakes: Waves, Stars: Sparkles, Kashmir: Building2 };

type Item = { id: string; groups: string[]; card: React.ReactNode };

/** Category buttons and the large package cards they filter. Phones only. */
export function MobileCards({ groups, items }: { groups: string[]; items: Item[] }) {
  const [group, setGroup] = useState(groups[0]);
  const [at, setAt] = useState(0);
  const row = useRef<HTMLUListElement>(null);
  const shown = items.filter((i) => i.groups.includes(group));
  const pick = (name: string) => {
    setGroup(name);
    setAt(0);
    row.current?.scrollTo({ left: 0 });
  };
  return (
    <>
      <div role="group" aria-label="Show packages for" className="mt-4 flex gap-2 max-[359px]:gap-1.5">
        {groups.map((name) => {
          const Icon = ICONS[name] ?? Compass;
          const on = name === group;
          return (
            <button key={name} type="button" aria-pressed={on} onClick={() => pick(name)}
              className={`flex min-h-[4.25rem] min-w-0 flex-1 flex-col items-center justify-center gap-1.5 rounded-[1.25rem] border text-xs max-[359px]:text-[0.6875rem] font-semibold shadow-card backdrop-blur-md transition-colors ${on ? "border-accent bg-accent text-navy" : "border-white/60 bg-white/80 text-navy"}`}>
              <Icon size={21} aria-hidden="true" />{name}
            </button>
          );
        })}
      </div>
      <ul ref={row} aria-label={`${group} packages`} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / (e.currentTarget.clientWidth - 28)))}
        className="-mx-5 mt-4 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 [scrollbar-width:none]">
        {shown.map((i) => <li key={i.id} className="w-full shrink-0 snap-start snap-always">{i.card}</li>)}
      </ul>
      {shown.length > 1 && (
        <div aria-hidden="true" className="mt-3.5 flex justify-center gap-1.5">
          {shown.map((i, n) => <span key={i.id} className={`h-2 rounded-full transition-[width,background-color] duration-300 ${n === Math.min(at, shown.length - 1) ? "w-6 bg-accent" : "w-2 bg-navy/20"}`} />)}
        </div>
      )}
    </>
  );
}
