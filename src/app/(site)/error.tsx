"use client";

import { buttonClass } from "@/components/ui/button";

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="wrap flex min-h-[60vh] flex-col justify-center py-20">
      <h1 className="h-page">This page could not be loaded</h1>
      <p className="lede mt-5 max-w-[52ch]">Something went wrong on our side. Try again in a moment.</p>
      <button type="button" onClick={reset} className={buttonClass("primary", "mt-8 self-start")}>Try again</button>
    </section>
  );
}
