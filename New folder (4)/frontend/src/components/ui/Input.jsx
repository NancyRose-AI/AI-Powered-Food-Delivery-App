export default function Input({ className = '', error = '', icon: Icon, ...props }) {
  return (
    <div className="w-full">
      <div className="relative group">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted transition-colors group-focus-within:text-brand-500">
            <Icon size={18} />
          </div>
        )}
        <input
          className={`
            w-full rounded-3xl border border-white/5 bg-white/5 px-6 py-4 text-sm font-medium text-white transition-all
            placeholder:text-muted/60
            focus:border-brand-600/50 focus:bg-white/10 focus:outline-none focus:ring-4 focus:ring-brand-600/10
            ${Icon ? 'pl-12' : ''}
            ${error ? 'border-rose-500/50 focus:ring-rose-500/10' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && <p className="mt-2 ml-4 text-xs font-bold text-rose-500">{error}</p>}
    </div>
  );
}
