export function BrandWordmark({ className = "" }) {
  return (
    <span
      className={`inline-flex items-baseline gap-1.5 font-extrabold tracking-tight ${className}`}
      style={{ fontFamily: "'Plus Jakarta Sans', 'Noto Sans Devanagari', sans-serif" }}
    >
      <span className="text-slate-900 dark:text-white">पैसा</span>
      <span className="bg-gradient-to-r from-emerald-600 to-teal-400 dark:from-emerald-400 dark:to-teal-300 bg-clip-text text-transparent">
        Track
      </span>
    </span>
  );
}

export function BrandMark({ size = "md" }) {
  const sizes = {
    sm: "h-8 w-8 rounded-lg text-sm",
    md: "h-11 w-11 rounded-xl text-xl",
    lg: "h-13 w-13 rounded-2xl text-2xl",
    xl: "h-14 w-14 rounded-2xl text-2xl",
  };

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 font-extrabold text-white shadow-lg shadow-emerald-600/25 ring-1 ring-white/20 ${sizes[size] || sizes.md}`}
      style={{ fontFamily: "'Noto Sans Devanagari', 'Plus Jakarta Sans', sans-serif" }}
    >
      <span className="leading-none drop-shadow-xs">रू</span>
    </div>
  );
}
