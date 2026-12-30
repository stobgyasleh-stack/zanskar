"use client";

import { useEffect, useRef, useState } from "react";

/** A row that scrolls sideways when it does not fit. The dots appear only when there is more to see. */
export function Carousel({ label, children }: { label: string; children: React.ReactNode[] }) {
  const row = useRef<HTMLUListElement>(null);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const update = () => {
      const hidden = el.scrollWidth - el.clientWidth;
      const step = (el.firstElementChild?.clientWidth ?? el.clientWidth) * Math.max(1, Math.floor(el.clientWidth / (el.firstElementChild?.clientWidth || 1)));
      const total = hidden < 8 ? 1 : Math.ceil(hidden / step - 0.1) + 1;
      setPages(total);
      setPage(total === 1 ? 0 : Math.round((el.scrollLeft / hidden) * (total - 1)));
    };
    const size = new ResizeObserver(update);
    size.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => { size.disconnect(); el.removeEventListener("scroll", update); };
  }, []);
  const go = (i: number) => { const el = row.current; el?.scrollTo({ left: ((el.scrollWidth - el.clientWidth) * i) / (pages - 1), behavior: "smooth" }); };
  return (
    <>
      <ul ref={row} aria-label={label} className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pt-2 pb-7 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:-mx-3 lg:scroll-px-3 lg:px-3">
        {children.map((c, i) => <li key={i} className={`w-[82%] max-[359px]:w-[95%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)] ${children.length > 3 ? "xl:w-[calc((100%-3.75rem)/4)]" : ""}`}>{c}</li>)}
      </ul>
      {pages > 1 && (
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
