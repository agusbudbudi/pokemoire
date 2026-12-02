export default function AdminLoading() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="animate-pulse space-y-4"
    >
      <span className="sr-only">Memuat…</span>
      <div className="h-4 w-32 rounded-[2px] bg-sand" />
      <div className="h-12 w-72 rounded-[2px] bg-sand" />
      <div className="h-64 w-full rounded-[2px] bg-sand/70" />
    </div>
  );
}
