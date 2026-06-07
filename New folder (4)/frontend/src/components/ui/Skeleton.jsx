export default function Skeleton({ className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-slate-200/70 dark:bg-slate-800/70 ${className}`}
      aria-busy="true"
      aria-live="polite"
    >
      <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent dark:via-white/10 animate-shimmer" />
    </div>
  );
}

