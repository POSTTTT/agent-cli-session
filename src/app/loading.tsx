export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-6 py-2"
    >
      <div className="space-y-2">
        <div className="h-7 w-48 rounded-sm bg-subtle" />
        <div className="h-4 w-72 rounded-sm bg-subtle/70" />
      </div>
      <div className="rounded-md border border-line bg-surface p-4">
        <p className="text-sm font-medium text-muted">
          Reading local session logs...
        </p>
        <div className="mt-4 space-y-3">
          <div className="h-12 rounded-sm bg-subtle/80" />
          <div className="h-12 rounded-sm bg-subtle/60" />
          <div className="h-12 rounded-sm bg-subtle/40" />
        </div>
      </div>
    </div>
  );
}
