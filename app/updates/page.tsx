import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { ConfirmUpdates } from "@/components/site/confirm-updates";

export const metadata: Metadata = {
  title: "Updates",
  robots: { index: false },
  alternates: { canonical: "/updates" },
};

export default function UpdatesPage() {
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
        <ConfirmUpdates />
      </main>
    </div>
  );
}
