export default function Segmented({ value, onChange, items }) {
  return (
    <div className="glass inline-flex rounded-full p-1 shadow-soft">
      {items.map((it) => (
        <button
          key={it.value}
          type="button"
          onClick={() => onChange(it.value)}
          className={[
            'rounded-full px-4 py-2 text-sm font-extrabold transition',
            value === it.value
              ? 'bg-gradient-to-r from-brand-600 via-brand-500 to-brand-400 text-white shadow-soft'
              : 'text-muted hover:text-foreground'
          ].join(' ')}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

