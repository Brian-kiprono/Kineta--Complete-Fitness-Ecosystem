export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="26"
        height="26"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          className="fill-[#111317] dark:fill-[#F3F4F6]"
        />
        <path
          d="M18 46V18h7.5v11.8L37.4 18h9.2L33.2 31.4 47.5 46h-9.4L27.7 35.1 25.5 37.3V46H18Z"
          className="fill-[#F7F7F5] dark:fill-[#111317]"
        />
        <circle cx="45" cy="19" r="4.5" fill="#E84D27" />
      </svg>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-[#111317] dark:text-[#F3F4F6]">
          Kineta
        </span>
      )}
    </span>
  );
}
