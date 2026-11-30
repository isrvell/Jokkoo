/** A short message in place of an empty list, with an optional next step. */
export default function EmptyState({ title, text, action, compact = false }) {
  return (
    <div className={`text-center border border-dashed border-border-light rounded-2xl px-5 ${compact ? 'py-6' : 'py-12'}`}>
      <p className="text-[15px] font-bold text-cream">{title}</p>
      {text && <p className="mt-1 text-[14px] text-text-secondary max-w-[420px] mx-auto">{text}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
