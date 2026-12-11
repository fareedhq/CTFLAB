/** Logo CyberLab dengan siluet awan + terminal khas TryHackMe. */
export function Logo({
  inverted = true,
  className = '',
}: {
  inverted?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 40 28"
        className="h-7 w-10 shrink-0"
        fill="none"
        aria-hidden
      >
        {/* Awan merah khas TryHackMe */}
        <path
          d="M11 24h19.5a6.5 6.5 0 0 0 1.4-12.85A9 9 0 0 0 14.5 7.2 7.5 7.5 0 0 0 11 24Z"
          fill="#C11111"
        />
        {/* Tanda prompt terminal putih di dalam awan */}
        <path
          d="M14 14.5l3.2 2.5L14 19.5M19.5 19.5h5"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`text-[17px] font-bold tracking-tight ${
          inverted ? 'text-white' : 'text-navy'
        }`}
      >
        CyberLab
      </span>
    </span>
  );
}
