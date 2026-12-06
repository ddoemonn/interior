/** Marks a component added in the latest release: a small flat pill in the accent. */
export function NewBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex h-[16px] shrink-0 items-center rounded-full px-[6px] text-[9.5px] font-semibold uppercase leading-none tracking-[0.06em] text-[#0f6fff] dark:text-[#4c9dff] ${className}`}
      style={{ background: "color-mix(in oklab, var(--accent) 20%, transparent)" }}
    >
      New
    </span>
  );
}
