import { proMatch } from "@/lib/pro-match";
import { PRO } from "@/lib/site";

export function ProLink({ slug }: { slug: string }) {
  const match = proMatch(slug);
  return (
    <a
      href={`${PRO}/docs/${match.slug}?ref=free`}
      className="group mt-3 flex min-h-11 items-center gap-1.5 text-[13.5px] leading-relaxed text-ink-2 transition-colors hover:text-ink"
    >
      <span className="min-w-0">
        Liked this one? Pro has <span className="font-medium text-ink">{match.name}</span>: {match.line}.
      </span>
      <svg aria-hidden width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-[var(--accent)] transition-transform duration-200 ease-out group-hover:-translate-y-px group-hover:translate-x-px">
        <path d="M7 17 17 7M8 7h9v9" />
      </svg>
    </a>
  );
}
