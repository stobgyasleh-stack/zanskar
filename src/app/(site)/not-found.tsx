import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Page not found | Zanskar Thema Tour", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="wrap flex min-h-[60vh] flex-col justify-center py-20">
      <h1 className="h-page max-w-[18ch]">This path does not lead anywhere</h1>
      <p className="lede mt-5 max-w-[52ch]">The page may have moved, or the address may be mistyped. Try one of these instead.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/">Go to the homepage</ButtonLink>
        <ButtonLink href="/destinations" variant="secondary">Explore destinations</ButtonLink>
      </div>
    </section>
  );
}
