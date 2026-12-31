"use client";

import { useEffect, useState } from "react";

/** A row of links to the parts of a long page. The part on screen is highlighted. */
export function SectionTabs({ tabs, className = "-mt-10" }: { tabs: { id: string; label: string; icon: React.ReactNode }[]; className?: string }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const ids = tabs.map((t) => t.id).join(" ");
  useEffect(() => {
    const parts = ids.split(" ").flatMap((id) => document.getElementById(id) ?? []);
    const top = (el: HTMLElement) => el.getBoundingClientRect().top;
    // Two parts can stand side by side. A click on one keeps it active.
    const update = () => {
      const last = parts.findLast((el) => top(el) < 220) ?? parts[0];
      if (!last) return;
      const level = parts.filter((el) => Math.abs(top(el) - top(last)) < 4);
      setActive((level.find((el) => `#${el.id}` === window.location.hash) ?? level[0]).id);
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("hashchange", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("hashchange", update); };
  }, [ids]);
  return (
    <nav aria-label="On this page" className={`sticky top-[4.75rem] z-20 rounded-full bg-white p-1.5 shadow-menu ${className}`}>
      <ul className="flex gap-1 overflow-x-auto rounded-full [scrollbar-width:none]">
        {tabs.map((t) => (
          <li key={t.id} className="flex-1 shrink-0">
            <a href={`#${t.id}`} aria-current={active === t.id ? "true" : undefined}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-full px-3.5 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors ${active === t.id ? "bg-navy text-white [&_svg]:text-accent" : "text-navy hover:bg-mist [&_svg]:text-mountain"}`}>
              {t.icon}{t.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
