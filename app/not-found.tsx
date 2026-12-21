import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { LostDigits } from "@/components/site/lost-digits";
import { ThemeToggle } from "@/components/site/theme-toggle";

export const metadata: Metadata = {
  title: "Not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-white dark:bg-black">
      <header className="flex h-14 shrink-0 items-center gap-5 px-5 sm:px-7">
        <Link href="/" aria-label="interior.dev home">
          <Logo size={15} />
        </Link>
        <span className="flex-1" />
        <ThemeToggle />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
        <LostDigits />
        <h1 className="mt-6 text-[clamp(20px,2.6vw,24px)] font-medium tracking-[-0.03em] text-ink">This page is not here.</h1>
        <p className="mt-2 max-w-[40ch] text-[14.5px] leading-relaxed text-ink-2">The components are.</p>
        <Link href="/docs" className="mat-ink press mt-7 inline-flex h-10 items-center rounded-[9px] px-4 text-[14.5px] font-medium">
          See the components
        </Link>
      </main>
    </div>
  );
}
