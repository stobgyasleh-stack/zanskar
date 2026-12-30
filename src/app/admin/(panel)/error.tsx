"use client";

import { buttonClass } from "@/components/ui/button";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-card border border-line bg-white p-8">
      <h1 className="text-2xl">This screen could not be loaded</h1>
      <p className="mt-2 text-soft">Try again. If it keeps happening, check that the database is running.</p>
      <button type="button" onClick={reset} className={buttonClass("primary", "mt-5")}>Try again</button>
    </div>
  );
}
