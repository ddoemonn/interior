import Link from "next/link";
import { Film } from "@/components/docs/film";
import { SiteHeader } from "@/components/site/site-header";
import { UpdatesNote } from "@/components/site/updates";
import { longDate, updates } from "@/lib/changelog";
import { getEntry } from "@/lib/registry";
import { SITE, SOCIAL_IMAGE } from "@/lib/site";

const FEED = "/changelog/rss.xml";
const title = "Changelog";
const description = "New components, changes and fixes in interior.dev, newest first.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/changelog", types: { "application/rss+xml": FEED } },
  openGraph: { type: "website", url: `${SITE}/changelog`, title, description, siteName: "interior.dev", images: [SOCIAL_IMAGE] },
  twitter: { card: "summary_large_image", title, description, images: [SOCIAL_IMAGE.url] },
};

export default function ChangelogPage() {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-white dark:bg-black">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[920px] flex-1 px-6 pb-24 pt-14 sm:px-10 sm:pt-20">
        <header className="flex items-start justify-between gap-6">
          <div>
            <h1 className="text-[34px] font-medium leading-[1.1] tracking-[-0.035em] text-ink">Changelog</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">New components, changes and fixes, newest first.</p>
          </div>
          <a
            href={FEED}
            className="mat-cap press inline-flex h-8 shrink-0 items-center rounded-[9px] px-3 text-[12.5px] font-medium text-ink-2 hover:text-ink"
          >
            RSS
          </a>
        </header>

        <div className="mt-14 grid gap-16 sm:mt-20 sm:gap-24">
          {updates.map((update) => {
            const added = update.added?.map(getEntry).filter((entry) => entry !== undefined);
            const film = update.film;
            return (
              <article key={update.date} id={update.date} className="grid scroll-mt-24 gap-x-6 gap-y-1 sm:grid-cols-[170px_minmax(0,1fr)]">
                <time dateTime={update.date} className="self-start text-[13.5px] leading-7 text-ink-3 sm:sticky sm:top-20">
                  {longDate(update.date)}
                </time>
                <div className="min-w-0">
                  <h2 className="text-[20px] font-medium leading-7 tracking-[-0.02em] text-ink">
                    <a href={`#${update.date}`}>{update.title}</a>
                  </h2>
                  <p className="mt-3 max-w-[62ch] text-[14.5px] leading-[23px] text-ink-2">{update.summary}</p>
                  {film
                    ? (["light", "dark"] as const).map((theme) => (
                        <Film
                          key={theme}
                          src={`/changelog/${film.name}-${theme}.mp4`}
                          width={film.width}
                          height={film.height}
                          label={film.label}
                          className={`mt-6 h-auto w-full rounded-[20px] ${theme === "light" ? "dark:hidden" : "hidden dark:block"}`}
                        />
                      ))
                    : null}
                  {update.notes ? (
                    <ul className="mt-3 grid gap-1.5">
                      {update.notes.map((note) => (
                        <li key={note} className="max-w-[62ch] text-[14.5px] leading-[23px] text-ink-2">
                          {note}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {added?.length ? (
                    <ul className="-mx-3 mt-5">
                      {added.map((entry) => (
                        <li key={entry.slug}>
                          <Link
                            href={`/docs/${entry.slug}`}
                            className="flex flex-col gap-x-4 rounded-[9px] px-3 py-2 hover:bg-well sm:flex-row sm:items-baseline"
                          >
                            <span className="w-[140px] shrink-0 text-[14px] font-medium text-ink">{entry.name}</span>
                            <span className="text-[13.5px] leading-relaxed text-ink-2">{entry.blurb}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>

        <UpdatesNote />
      </main>
    </div>
  );
}
