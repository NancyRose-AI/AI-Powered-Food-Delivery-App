export default function IconButton({ className = '', children, ...props }) {
  return (
    <button
      className={[
        'inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-white/55 shadow-soft transition',
        'hover:bg-white/70 hover:shadow-lifted active:scale-[0.99]',
        'dark:bg-slate-900/35 dark:hover:bg-slate-900/55',
        className
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}

