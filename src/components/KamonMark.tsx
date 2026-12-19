interface KamonMarkProps {
  className?: string;
  accent?: boolean;
}

/**
 * Minimalist Japanese Kamon-inspired geometric spiral emblem for Sorted Ventures.
 * Represents the Inside-Out Spiral: precision origin unwinding outward in structured loops.
 */
export function KamonMark({ className = 'w-6 h-6', accent = true }: KamonMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="32" height="32" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M18 18V12.5H23.5V23.5H11.5V9.5H26.5V26.5H8.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <rect
        x="15.75"
        y="15.75"
        width="4.5"
        height="4.5"
        fill={accent ? '#C85A28' : 'currentColor'}
      />
    </svg>
  );
}
