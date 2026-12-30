import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="rounded-card border border-line bg-white p-8">
      <h1 className="text-2xl">Nothing here</h1>
      <p className="mt-2 text-soft">This item may have been deleted.</p>
      <ButtonLink href="/admin" className="mt-5">Go to the dashboard</ButtonLink>
    </div>
  );
}
