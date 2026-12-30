"use client";

import { Heart } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

// Saved packages stay in this browser only. Nothing is sent to the server.
const KEY = "saved-packages";
const listeners = new Set<() => void>();
let memory = "[]"; // Used when the browser blocks storage
const read = () => { try { return localStorage.getItem(KEY) ?? "[]"; } catch { return memory; } };
const parse = (raw: string): string[] => { try { const v = JSON.parse(raw); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; } };
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => { listeners.delete(fn); window.removeEventListener("storage", fn); };
};
const useSaved = () => parse(useSyncExternalStore(subscribe, read, () => "[]"));

function toggle(slug: string) {
  const now = parse(read());
  memory = JSON.stringify(now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug]);
  try { localStorage.setItem(KEY, memory); } catch {}
  listeners.forEach((fn) => fn());
}

export function SaveButton({ slug, name }: { slug: string; name: string }) {
  const on = useSaved().includes(slug);
  return (
    <button type="button" aria-pressed={on} aria-label={`Save ${name}`} onClick={() => toggle(slug)}
      className="absolute top-3.5 right-3.5 z-10 grid size-11 place-items-center rounded-full bg-night/45 text-white transition-colors hover:bg-night/70">
      <Heart size={21} aria-hidden="true" fill={on ? "currentColor" : "none"} className={on ? "text-accent" : ""} />
    </button>
  );
}

/** Package grid with a button that shows only the packages saved with the heart. */
export function PackageGrid({ items }: { items: { slug: string; card: React.ReactNode }[] }) {
  const saved = useSaved();
  const [only, setOnly] = useState(false);
  const count = items.filter((i) => saved.includes(i.slug)).length;
  const filter = only && count > 0;
  return (
    <>
      {count > 0 && (
        <button type="button" aria-pressed={filter} onClick={() => setOnly(!filter)}
          className={`mb-6 inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-[0.9375rem] font-medium transition-colors ${filter ? "border-royal bg-royal text-white" : "border-line text-navy hover:border-royal"}`}>
          <Heart size={17} aria-hidden="true" fill="currentColor" className="text-accent" />{filter ? "Show all packages" : `Saved packages (${count})`}
        </button>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.filter((i) => !filter || saved.includes(i.slug)).map((i) => <div key={i.slug}>{i.card}</div>)}</div>
    </>
  );
}
