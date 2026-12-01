/**
 * The wordmark from the brand guide: "jokkoo" in Inter Black, lower case,
 * followed by a round Hibiscus dot on the baseline. Pure text: only the
 * glyphs j, k and o are downloaded (see index.html).
 */
export default function Logo({ className = '' }) {
  return (
    <span className={`logo text-[24px] ${className}`}>
      jokkoo
      <span className="logo-dot" aria-hidden="true" />
    </span>
  );
}
