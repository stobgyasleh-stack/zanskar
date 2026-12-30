export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse">
      <div className="h-9 w-56 rounded-control bg-line" />
      <div className="mt-8 h-80 rounded-card border border-line bg-white" />
    </div>
  );
}
