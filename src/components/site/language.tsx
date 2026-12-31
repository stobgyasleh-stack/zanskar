"use client";

import { Check, Globe, Search, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { patchDomForTranslate } from "@/lib/translate-dom";

// The languages Google Translate offers for websites. The first row is shown at the top.
const POPULAR = ["en", "hi", "fr", "de", "es", "it", "ru", "ja", "ko", "zh-CN", "iw", "ar"];
const OTHERS = "af sq am hy as awa ay az bm eu be bn bho bs bo bg yue ca ceb ny zh-TW co hr cs da dv doi nl dz eo et ee tl fi fy gl ka el gn gu ht ha haw hmn hu is ig ilo id ga jw kn kk km rw gom kri ku ckb ky lo la lv ln lt lg lb mk mai mg ms ml mt mi mr mni-Mtei lus mn my new ne no or om ps fa pl pt pa qu ro sm sa gd nso sr st sn sd si sk sl so su sw sv tg ta tt te th ti ts tr tk ak uk ur ug uz vi cy xh yi yo zu".split(" ");
/** Codes Google spells differently from the browser. */
const STANDARD: Record<string, string> = { iw: "he", jw: "jv", "zh-CN": "zh-Hans", "zh-TW": "zh-Hant", tl: "fil", no: "nb" };

type Language = { code: string; own: string; english: string };
function describe(code: string): Language {
  const tag = STANDARD[code] ?? code;
  const name = (locale: string) => { try { return new Intl.DisplayNames([locale], { type: "language" }).of(tag) ?? code; } catch { return code; } };
  const english = name("en");
  const own = Intl.DisplayNames.supportedLocalesOf([tag]).length ? name(tag) : english;
  return { code, english, own: own.charAt(0).toLocaleUpperCase(tag) + own.slice(1) };
}

// Google Translate reads the chosen language from this cookie.
const COOKIE = "googtrans";
const current = () => decodeURIComponent(document.cookie.match(/(?:^|; )googtrans=([^;]*)/)?.[1] ?? "").split("/")[2] || "en";
function choose(code: string) {
  // Google also keeps a copy for the whole domain, so every copy is cleared first.
  const parts = location.hostname.split(".");
  for (const domain of ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)]) document.cookie = `${COOKIE}=; path=/; max-age=0${domain}`;
  if (code !== "en") document.cookie = `${COOKIE}=/en/${code}; path=/; max-age=31536000; samesite=lax`;
  location.reload();
}

declare global {
  interface Window {
    google?: { translate?: { TranslateElement: new (options: object, id: string) => unknown } };
    startTranslate?: () => void;
  }
}

/** Nothing is loaded from Google until a visitor has picked a language. */
function loadTranslate(onFail: () => void) {
  if (window.startTranslate) return;
  patchDomForTranslate();
  const holder = document.createElement("div");
  holder.id = "google-translate";
  holder.hidden = true;
  document.body.append(holder);
  window.startTranslate = () => { new window.google!.translate!.TranslateElement({ pageLanguage: "en", autoDisplay: false }, holder.id); };
  const script = document.createElement("script");
  script.src = "https://translate.google.com/translate_a/element.js?cb=startTranslate";
  script.onerror = onFail;
  document.head.append(script);
}

const never = () => () => {};

export function LanguageMenu({ light, onOpen }: { light: boolean; onOpen: () => void }) {
  const code = useSyncExternalStore(never, current, () => "en");
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => { if (code !== "en") loadTranslate(() => setFailed(true)); }, [code]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    const onDown = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  const row = (l: Language) => (
    <li key={l.code}>
      <button type="button" aria-current={l.code === code ? "true" : undefined} onClick={() => (l.code === code ? setOpen(false) : choose(l.code))}
        className={`flex min-h-12 w-full items-center gap-2 rounded-control px-3 py-1.5 text-left hover:bg-mist ${l.code === code ? "bg-cream" : ""}`}>
        <span className="min-w-0 flex-1 leading-tight"><span lang={STANDARD[l.code] ?? l.code} className="block truncate text-[0.9375rem] font-medium text-navy">{l.own}</span>{l.own !== l.english && <span className="block truncate text-xs text-soft">{l.english}</span>}</span>
        {l.code === code && <Check size={17} aria-hidden="true" className="shrink-0 text-accent-deep" />}
      </button>
    </li>
  );
  const list = () => {
    const find = text.trim().toLowerCase();
    const popular = POPULAR.map(describe);
    const others = OTHERS.map(describe).sort((a, b) => a.english.localeCompare(b.english));
    const grid = "grid grid-cols-2 gap-1";
    if (find) {
      const found = [...popular, ...others].filter((l) => `${l.own} ${l.english}`.toLowerCase().includes(find));
      return found.length ? <ul className={grid}>{found.map(row)}</ul> : <p className="px-3 py-4 text-soft">No language found. Try its English name.</p>;
    }
    return (
      <>
        <ul className={grid}>{popular.map(row)}</ul>
        <p className="mt-3 mb-1 border-t border-line px-3 pt-3 text-sm font-semibold text-navy">More languages</p>
        <ul className={grid}>{others.map(row)}</ul>
      </>
    );
  };

  return (
    <div ref={box} translate="no" dir="ltr" className="notranslate relative shrink-0">
      <button ref={button} type="button" aria-label={`Change language. Now: ${code}`} aria-expanded={open} aria-controls="language-panel" onClick={() => { if (!open) onOpen(); setText(""); setOpen(!open); }}
        className={`flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm max-sm:w-11 max-sm:justify-center max-sm:px-0 font-semibold uppercase transition-colors ${light ? "border-white/40 bg-white/15 text-white backdrop-blur-md hover:bg-white/25" : "border-line text-navy hover:border-navy"}`}>
        <Globe size={18} aria-hidden="true" /><span className="max-sm:hidden">{(STANDARD[code] ?? code).split("-")[0]}</span>
      </button>
      {open && (
        <div id="language-panel" role="group" aria-label="Choose a language" className="absolute top-full right-0 z-10 mt-3 flex max-h-[min(34rem,calc(100dvh-6rem))] w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-card border border-line bg-white text-charcoal shadow-menu max-xl:-right-12">
          <div className="border-b border-line p-3">
            <div className="flex items-center justify-between pl-1"><p className="font-display text-lg font-bold text-navy">Choose a language</p><button type="button" aria-label="Close" onClick={() => { setOpen(false); button.current?.focus(); }} className="grid size-11 place-items-center text-navy"><X size={20} aria-hidden="true" /></button></div>
            <label className="relative mt-1 block"><span className="sr-only">Search languages</span><Search size={17} aria-hidden="true" className="absolute top-1/2 left-3.5 -translate-y-1/2 text-soft" /><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search, for example French" className="field pl-10!" /></label>
            {failed && <p role="alert" className="mt-2 px-1 text-sm text-[#9b2c2c]">The translation could not load. Check your connection and refresh the page.</p>}
          </div>
          <div className="overflow-y-auto overscroll-contain p-2">{list()}</div>
          <p className="border-t border-line px-4 py-2 text-xs text-soft">Automatic translation by Google Translate</p>
        </div>
      )}
    </div>
  );
}
