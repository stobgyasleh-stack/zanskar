"use client";

import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { EnquiryForm } from "./enquiry-form";

/**
 * Opens the trip form over the page when a link marked `data-plan` is clicked.
 * Those links still point to /contact, so they work in a new tab or without JavaScript.
 */
export function PlanDialog({ destinations, whatsapp, online }: { destinations: string[]; whatsapp: string | null; online: boolean }) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [used, setUsed] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    // Capture runs before the link's own handler, which then leaves the page alone.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (!(e.target instanceof Element) || !e.target.closest("a[data-plan]")) return;
      e.preventDefault();
      setUsed(true);
      dialog.current?.showModal();
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);
  useEffect(() => { dialog.current?.close(); }, [path]);

  return (
    <dialog ref={dialog} aria-labelledby="plan-title"
      onClose={(e) => { if (e.currentTarget.querySelector("[role=status]")) setRound(round + 1); }} // A sent form opens empty next time
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className="m-auto max-h-[92dvh] w-[min(35rem,calc(100vw-1.5rem))] max-w-none overflow-y-auto overscroll-contain rounded-panel bg-white p-0 text-charcoal shadow-menu backdrop:bg-night/70">
      <div className="p-5 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="plan-title" className="text-2xl sm:text-3xl">Plan your trip</h2>
            <p className="mt-2 leading-relaxed text-soft">Leave your name and number, and we will call you back.</p>
          </div>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="-mt-1 -mr-1 grid size-11 shrink-0 place-items-center rounded-full bg-mist text-navy hover:bg-line"><X size={22} aria-hidden="true" /></button>
        </div>
        {used && <EnquiryForm key={round} quick online={online} idPrefix="plan-" destinations={destinations} whatsapp={whatsapp} source={`Plan your trip form on ${path}`} />}
      </div>
    </dialog>
  );
}
