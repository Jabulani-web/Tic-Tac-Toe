export default function Mark({ mark, animate = false, className = "" }) {
  const lower = (mark ?? "").toLowerCase();
  if (!["x", "o", "t", "s"].includes(lower)) return null;
  const classes = `mark mark--${lower} ${animate ? "mark--in" : ""} ${className}`.trim();

  if (lower === "x") {
    return (
      <svg className={classes} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <line x1="27" y1="27" x2="73" y2="73" className="mark-line mark-line--one" />
        <line x1="73" y1="27" x2="27" y2="73" className="mark-line mark-line--two" />
      </svg>
    );
  }

  if (lower === "t") {
    return (
      <svg className={classes} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <path d="M50 26 74 72 26 72z" className="mark-line" strokeLinejoin="round" />
      </svg>
    );
  }

  if (lower === "s") {
    return (
      <svg className={classes} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <rect x="30" y="30" width="40" height="40" rx="9" className="mark-line" />
      </svg>
    );
  }

  return (
    <svg className={classes} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="25" className="mark-line" />
    </svg>
  );
}
