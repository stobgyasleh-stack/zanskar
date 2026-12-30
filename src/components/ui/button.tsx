import Link from "next/link";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 py-2.5 text-center text-[0.9375rem] font-medium leading-tight transition-colors disabled:cursor-not-allowed disabled:opacity-60";
const variants = {
  primary: "bg-accent font-semibold text-navy hover:bg-[#ffb95c]",
  secondary: "border border-navy/25 text-navy hover:border-navy hover:bg-navy hover:text-white",
  light: "bg-white text-navy hover:bg-mist",
  outlineLight: "border border-white/50 text-white hover:border-white hover:bg-white hover:text-navy",
} as const;
type Variant = keyof typeof variants;

export const buttonClass = (variant: Variant = "primary", className = "") => `${base} ${variants[variant]} ${className}`;

export function ButtonLink({ href, variant, className, children }: { href: string; variant?: Variant; className?: string; children: React.ReactNode }) {
  // Contact buttons open the trip form over the page. See plan-dialog.tsx.
  return <Link href={href} data-plan={href === "/contact" || undefined} className={buttonClass(variant, className)}>{children}</Link>;
}
