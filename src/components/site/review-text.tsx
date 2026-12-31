"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";

/** A review. Phones show three lines of a long one until "Read more" is tapped, so one long review does not make every card tall. */
export function ReviewText({ name, children }: { name: string; children: ReactNode }) {
  const text = useRef<HTMLQuoteElement>(null);
  const before = useRef(0);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);

  useEffect(() => {
    const el = text.current;
    if (!el || open) return;
    const size = new ResizeObserver(() => setLong(el.scrollHeight > el.clientHeight + 2));
    size.observe(el);
    return () => size.disconnect();
  }, [open]);

  useLayoutEffect(() => {
    const el = text.current;
    if (!el || !before.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ height: `${before.current}px`, overflow: "hidden" }, { height: `${el.offsetHeight}px`, overflow: "hidden" }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, [open]);

  return (
    <>
      <blockquote ref={text} className={`mt-3.5 font-serif text-[1.0625rem] leading-[1.5] whitespace-pre-line text-navy max-sm:mt-2.5 max-sm:text-base ${open ? "" : "max-sm:line-clamp-3"}`}>{children}</blockquote>
      {long && (
        <button type="button" aria-expanded={open} aria-label={`${open ? "Read less" : "Read more"} of the review by ${name}`} onClick={() => { before.current = text.current?.offsetHeight ?? 0; setOpen(!open); }}
          className="-mb-3 flex min-h-11 items-center self-start text-[0.9375rem] font-semibold text-azure sm:hidden">{open ? "Read less" : "Read more"}</button>
      )}
    </>
  );
}
