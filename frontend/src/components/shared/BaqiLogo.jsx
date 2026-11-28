export default function BaqiLogo({
  className = "h-8 w-auto",
  stitched = true,       // false = solid letters (better below ~28px tall)
  accent = "#5568D3",    // thread + needle eye
  title = "Baqi",
}) {
  const dash = stitched ? "7 4.5" : undefined;

  return (
    <svg
      viewBox="36 18 144 50"
      className={className}
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Stitched letters: B A Q (use the text color) */}
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dash}
      >
        <path d="M40 22 L40 58" />
        <path d="M40 22 L51 22 C60 22 60 39 51 39 L40 39" />
        <path d="M40 39 L53 39 C64 39 64 58 53 58 L40 58" />
        <path d="M74 58 L87 22 L100 58" />
        <ellipse cx="124" cy="40" rx="15" ry="18" />
      </g>

      {/* Solid parts: A crossbar + needle body */}
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      >
        <path d="M79 46 L95 46" />
        <path d="M172 33 L172 58" />
      </g>

      {/* Thread from the Q through the needle eye */}
      <g
        fill="none"
        stroke={accent}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M133 54 C140 62 146 68 154 63 C163 58 165 40 169 28"
          strokeWidth="3"
          strokeDasharray="4 4"
        />
        <ellipse cx="172" cy="27" rx="3.2" ry="5.5" strokeWidth="2.5" />
      </g>
    </svg>
  );
}