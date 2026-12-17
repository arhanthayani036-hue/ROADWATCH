export function BrandLogo({
  darkText = false,
  compact = false,
}: {
  darkText?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className="h-9 w-9 shrink-0"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill="#0B1F3A" />
        <path
          d="M32 10L50 18V31C50 42.5 42.2 51.6 32 54.5C21.8 51.6 14 42.5 14 31V18L32 10Z"
          fill="#132C53"
          stroke="#14B8A6"
          strokeWidth="2.5"
        />
        <path
          d="M25 42L29 22H35L39 42"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M32 25V29M32 33V37" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="44" cy="20" r="4" fill="#14B8A6" />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <div
            className={`text-base font-extrabold tracking-tight ${
              darkText ? 'text-navy-900' : 'text-white'
            }`}
          >
            ROAD<span className="text-teal-400">WATCH</span>
          </div>
          <div
            className={`text-[10px] font-semibold uppercase tracking-wider ${
              darkText ? 'text-slate-500' : 'text-slate-300/80'
            }`}
          >
            Civic Safety Grid
          </div>
        </div>
      )}
    </div>
  );
}
