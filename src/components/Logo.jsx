/** The wordmark: lower-case name and a green dot. Pure text, nothing to download. */
export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-end text-[22px] leading-none font-extrabold tracking-[-0.04em] text-cream ${className}`}>
      jokkoo
      <span className="ml-[2px] mb-[3px] w-[7px] h-[7px] rounded-full bg-terra" aria-hidden="true" />
    </span>
  );
}
