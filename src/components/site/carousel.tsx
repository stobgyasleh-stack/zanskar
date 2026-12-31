"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const round = "grid size-11 place-items-center rounded-full border border-navy/20 bg-white text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white";

/** A row that scrolls sideways when it does not fit. The dots appear only when there is more to see.
 * With `auto` it moves on by itself, waits while someone reads or touches it, and has arrows and a pause button. */
export function Carousel({ label, children, auto = false, two = false }: { label: string; children: React.ReactNode[]; auto?: boolean; /** At most two cards side by side. */ two?: boolean }) {
  const row = useRef<HTMLUListElement>(null);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const update = () => {
      // While the page is still being laid out the cards can be 0 wide, which would give an endless number of dots.
      const card = el.firstElementChild?.clientWidth;
      if (!card || !el.clientWidth) return;
      const hidden = el.scrollWidth - el.clientWidth;
      const step = card * Math.max(1, Math.floor(el.clientWidth / card));
      const total = hidden < 8 ? 1 : Math.min(children.length, Math.ceil(hidden / step - 0.1) + 1);
      setPages(total);
      setPage(total === 1 ? 0 : Math.round((el.scrollLeft / hidden) * (total - 1)));
    };
    const size = new ResizeObserver(update);
    size.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => { size.disconnect(); el.removeEventListener("scroll", update); };
  }, [children.length]);
  const [playing, setPlaying] = useState(auto);
  const held = useRef(false);
  useEffect(() => {
    if (!playing || pages < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      const el = row.current;
      if (!el || held.current || document.hidden) return;
      const hidden = el.scrollWidth - el.clientWidth;
      const card = (el.firstElementChild?.clientWidth ?? 0) + 20;
      el.scrollTo({ left: el.scrollLeft > hidden - 8 ? 0 : el.scrollLeft + card, behavior: "smooth" });
    }, 4500);
    return () => clearInterval(timer);
  }, [playing, pages]);
  const go = (i: number) => { const el = row.current; el?.scrollTo({ left: ((el.scrollWidth - el.clientWidth) * i) / (pages - 1), behavior: "smooth" }); };
  const step = (by: number) => { setPlaying(false); go((page + by + pages) % pages); };
  return (
    <>
      <ul ref={row} aria-label={label} onPointerEnter={() => { held.current = true; }} onPointerLeave={() => { held.current = false; }} onFocus={() => { held.current = true; }} onBlur={() => { held.current = false; }} onTouchStart={() => setPlaying(false)} className={`-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pt-2 ${auto ? "pb-5" : "pb-7"} [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:-mx-3 lg:scroll-px-3 lg:px-3`}>
        {children.map((c, i) => <li key={i} className={`w-[82%] max-[359px]:w-[95%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] ${two ? "" : `lg:w-[calc((100%-2.5rem)/3)] ${children.length > 3 ? "xl:w-[calc((100%-3.75rem)/4)]" : ""}`}`}>{c}</li>)}
      </ul>
      {auto && pages > 1 && (
        <div className={`flex items-center gap-3 ${two ? "justify-center lg:justify-start" : "justify-center"}`}>
          <button type="button" aria-label="Previous" onClick={() => step(-1)} className={round}><ChevronLeft size={21} aria-hidden="true" /></button>
          <p translate="no" className="notranslate min-w-16 text-center text-sm font-semibold tabular-nums">{page + 1} / {pages}</p>
          <button type="button" aria-label="Next" onClick={() => step(1)} className={round}><ChevronRight size={21} aria-hidden="true" /></button>
          <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)} className={`${round} motion-reduce:hidden`}>{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
        </div>
      )}
      {!auto && pages > 1 && (
        <div className="flex justify-center">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" aria-label={`Show part ${i + 1} of ${pages}`} aria-current={i === page ? "true" : undefined} onClick={() => go(i)} className="grid h-8 place-items-center px-1.5">
              <span className={`block h-2.5 rounded-full transition-[width,background-color] duration-300 ${i === page ? "w-10 bg-azure" : "w-7 bg-[#c3d0e0]"}`} />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
