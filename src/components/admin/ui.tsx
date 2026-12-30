import Link from "next/link";

export function AdminHead({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div><h1 className="text-[1.75rem] leading-tight sm:text-3xl">{title}</h1>{text && <p className="mt-1.5 max-w-[62ch] text-soft">{text}</p>}</div>
      {children && <div className="flex shrink-0 flex-wrap gap-2.5">{children}</div>}
    </div>
  );
}

export const panel = "relative rounded-card border border-line bg-white";
export const th = "px-4 py-3 text-left font-medium text-soft whitespace-nowrap";
export const td = "px-4 py-3.5 align-top";

const TONES: Record<string, string> = {
  PUBLISHED: "bg-mountain text-white", DRAFT: "border border-line bg-white text-soft", NEW: "bg-navy text-white", CONTACTED: "bg-mountain/15 text-navy",
  IN_PROGRESS: "bg-stone/35 text-navy", CONVERTED: "bg-mountain text-white", CLOSED: "border border-line bg-white text-soft",
};
export const Badge = ({ value, label }: { value: string; label: string }) => <span className={`inline-block rounded-md px-2.5 py-0.5 text-sm whitespace-nowrap ${TONES[value] ?? "bg-mist"}`}>{label}</span>;

export function Pager({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center justify-between text-[0.9375rem]">
      {page > 1 ? <Link href={href(page - 1)} className="text-link py-2">Previous</Link> : <span />}
      <span className="text-soft">Page {page} of {pages}</span>
      {page < pages ? <Link href={href(page + 1)} className="text-link py-2">Next</Link> : <span />}
    </nav>
  );
}
