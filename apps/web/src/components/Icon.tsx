const paths = {
  down: <path d="M10 3v13m-5-5 5 5 5-5" />,
  up: <path d="M10 17V4m-5 5 5-5 5 5" />,
  out: <path d="M5 15 15 5M6 5h9v9" />,
  back: <path d="M16 10H4m5-5-5 5 5 5" />,
  download: <path d="M10 3v10m-4-4 4 4 4-4M4 17h12" />,
  menu: <path d="M3 7h14M3 13h14" />,
  close: <path d="m4 4 12 12m0-12L4 16" />,
  waves: <path d="M3 8q3.5-3 7 0t7 0M3 12.5q3.5-3 7 0t7 0" />,
};

/** Directional icons (`out`, `back`) mirror in RTL through the `.flip` class. */
export function Icon({ name, size = 16 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={name === "out" || name === "back" ? "flip" : undefined}
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
