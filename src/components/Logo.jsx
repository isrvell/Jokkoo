/** The wordmark: heavy lower-case name and a magenta dot. Pure text, nothing to download. */
export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-end text-[22px] leading-none font-black tracking-[-0.05em] text-cream ${className}`}>
      jokkoo
      <span className="ml-[2px] mb-[2px] w-[7px] h-[7px] rounded-full bg-accent" aria-hidden="true" />
    </span>
  );
}
