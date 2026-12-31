"use client";

import { ChevronDown } from "lucide-react";
import { type ReactNode, useId, useLayoutEffect, useRef, useState } from "react";

const COLLAPSED = "max-sm:[&>div:first-child>:not(:first-child)]:hidden max-sm:[&>div:first-child>p]:line-clamp-3 max-sm:[&>div~div]:hidden";

/**
 * On phones, shows the first three lines of its text until "Read more" is tapped, then
 * slides the rest open. Larger screens always show everything. The full text stays in
 * the HTML for search engines.
 */
export function ReadMore({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  // Stays true while the text slides shut, so it does not vanish before the slide ends.
  const [full, setFull] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const shut = useRef(0);
  const running = useRef<Animation | null>(null);
  const id = useId();

  const slide = (from: number, to: number) => {
    running.current?.cancel();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = box.current!.animate([{ height: `${from}px`, overflow: "hidden" }, { height: `${to}px`, overflow: "hidden" }], { duration: still ? 0 : 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
    running.current = a;
    return a;
  };

  // The full height is only known once the hidden text is back on the page.
  useLayoutEffect(() => {
    if (!full || !box.current) return;
    const a = slide(shut.current, box.current.scrollHeight);
    a.onfinish = () => a.cancel();
  }, [full]);

  function toggle() {
    const el = box.current;
    if (!el) return;
    if (!open) {
      setOpen(true);
      if (full) {
        const a = slide(el.offsetHeight, el.scrollHeight);
        a.onfinish = () => a.cancel();
      } else {
        shut.current = el.offsetHeight;
        setFull(true);
      }
    } else {
      setOpen(false);
      slide(el.offsetHeight, shut.current).onfinish = () => setFull(false);
    }
  }

  // Lets go of the closing height after the text is back to three lines.
  useLayoutEffect(() => {
    if (!full) running.current?.cancel();
  }, [full]);

  return (
    <>
      <div ref={box} id={id} className={full ? "" : COLLAPSED}>{children}</div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={toggle} className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold text-azure sm:hidden">
        {open ? "Read less" : "Read more"}
        <ChevronDown size={18} aria-hidden="true" className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
    </>
  );
}
