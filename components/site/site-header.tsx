import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { PRO } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="nav-slab flex h-14 shrink-0 items-center gap-5 px-5 sm:px-7">
      <Link href="/" className="landing-rail-from relative inline-flex items-center">
        <Logo size={15} />
      </Link>
      <span className="flex-1" />
      <nav aria-label="Main" className="mr-2 hidden items-center gap-6 text-[14px] font-medium text-ink-3 sm:flex">
        <Link href="/#components" className="inline-flex min-h-11 items-center hover:text-ink">Components</Link>
        <Link href="/#install" className="inline-flex min-h-11 items-center hover:text-ink">Get started</Link>
        <Link href="/docs/ai" className="inline-flex min-h-11 items-center hover:text-ink">MCP server</Link>
        <Link href="/changelog" className="inline-flex min-h-11 items-center hover:text-ink">Changelog</Link>
      </nav>
      <a href={PRO} className="pro-link group mr-1 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium text-ink-2 transition-colors hover:text-ink">
        <span className="pro-sheen">Pro</span>
        <svg aria-hidden width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--accent)] transition-transform duration-200 ease-out group-hover:-translate-y-px group-hover:translate-x-px">
          <path d="M7 17 17 7M8 7h9v9" />
        </svg>
      </a>
      <ThemeToggle />
    </header>
  );
}
