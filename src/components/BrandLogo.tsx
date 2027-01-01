export function BrandLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="28" height="28" rx="7" fill="#111317" />
        <path
          d="M7.5 9.5H20.5L18.8 17.5H9.2L7.5 9.5Z"
          stroke="#FFFFFF"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M11.5 13.5H16.5"
          stroke="#60A5FA"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="11" cy="21" r="1.4" fill="#FFFFFF" />
        <circle cx="17.2" cy="21" r="1.4" fill="#FFFFFF" />
      </svg>
      <span className="font-display text-[17px] font-bold tracking-tight text-[#111317]">
        SmartCart
      </span>
    </span>
  );
}
