"use client";

import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

export type Photo = { src: string; alt: string; title?: string; video?: string | null };

/** Photo grid with a full-screen viewer. Arrow keys and Escape work in the viewer. */
export function GalleryGrid({ photos, feature = true }: { photos: Photo[]; feature?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const move = (by: number) => setIndex((i) => (i === null ? i : (i + by + photos.length) % photos.length));
  // Few photos fill the row instead of leaving empty columns.
  const columns = ["", "grid-cols-1 lg:auto-rows-[26rem]", "grid-cols-2 lg:auto-rows-[18rem]", "grid-cols-2 lg:grid-cols-3"][photos.length] ?? "grid-cols-2 lg:grid-cols-4";
  const current = index === null ? null : photos[index];

  return (
    <>
      <ul className={`grid auto-rows-[9.5rem] grid-flow-dense gap-3 sm:auto-rows-[13rem] sm:gap-4 ${columns}`}>
        {photos.map((p, i) => {
          const big = feature && photos.length >= 5 && i % 10 === 0;
          return (
            <li key={`${p.src}-${i}`} className={big ? "col-span-2 row-span-2" : ""}>
              <button type="button" aria-label={`${p.video ? "Play video" : "View photo"}: ${p.title || p.alt || i + 1}`} onClick={() => { setIndex(i); dialog.current?.showModal(); }} className="group relative block size-full overflow-hidden rounded-card bg-mist">
                <Image src={p.src} alt={p.alt} fill sizes={big ? "(min-width: 1024px) 620px, 100vw" : photos.length < 3 ? "(min-width: 1024px) 620px, 100vw" : "(min-width: 1024px) 310px, 50vw"} className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                {p.video && <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-navy/25"><span className="grid size-14 place-items-center rounded-full bg-white text-navy"><Play fill="currentColor" size={22} className="ml-0.5" /></span></span>}
              </button>
            </li>
          );
        })}
      </ul>
      <dialog ref={dialog} aria-label="Photo viewer" onClose={() => setIndex(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="on-dark m-0 h-dvh max-h-none w-screen max-w-none bg-navy/95 p-0 text-white backdrop:bg-navy">
        {current && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-4 py-3">
              <p className="text-sm text-white/80" aria-live="polite">{index! + 1} of {photos.length}</p>
              <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center"><X /></button>
            </div>
            <div className="relative mx-4 min-h-0 flex-1">{current.video ? <video key={current.video} src={current.video} poster={current.src} controls autoPlay playsInline aria-label={current.alt} className="absolute inset-0 size-full" /> : <Image key={current.src} src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />}</div>
            <div className="flex items-center justify-between gap-4 px-4 py-4">
              <button type="button" aria-label="Previous photo" onClick={() => move(-1)} className="grid size-11 shrink-0 place-items-center rounded-full border border-white/40 hover:bg-white hover:text-navy"><ChevronLeft /></button>
              <p className="text-center">{current.title || current.alt}</p>
              <button type="button" aria-label="Next photo" onClick={() => move(1)} className="grid size-11 shrink-0 place-items-center rounded-full border border-white/40 hover:bg-white hover:text-navy"><ChevronRight /></button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
