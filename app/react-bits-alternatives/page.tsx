import type { ReactNode } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site/site-header";
import { SITE, SOCIAL_IMAGE } from "@/lib/site";

const title = "React Bits Alternatives: Which Library for Which Job";
const description = "React Bits, Magic UI, Aceternity UI, Animate UI and interior.dev compared by what they are good at, how they install and what the licence allows.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/react-bits-alternatives" },
  openGraph: { type: "article", url: `${SITE}/react-bits-alternatives`, title, description, siteName: "interior.dev", images: [SOCIAL_IMAGE] },
  twitter: { card: "summary_large_image", title, description, images: [SOCIAL_IMAGE.url] },
};

const libraries: { name: string; href: string; best: string; text: string; facts: string }[] = [
  {
    name: "React Bits",
    href: "https://reactbits.dev",
    best: "Backgrounds and text effects",
    text: "The widest choice of the five, and the one to beat for a hero section. Every piece comes in JavaScript or TypeScript, with plain CSS or Tailwind.",
    facts: "More than 220 free components. MIT with the Commons Clause, so using them in your product is fine and selling the components themselves is not. Paid tier from $129.",
  },
  {
    name: "Magic UI",
    href: "https://magicui.design",
    best: "Landing pages in a shadcn/ui project",
    text: "Marquees, borders of light, number tickers and other effects that sit well beside shadcn/ui. A safe choice when the page is for marketing and the licence has to be simple.",
    facts: "More than 150 free components. MIT. Paid blocks and templates.",
  },
  {
    name: "Aceternity UI",
    href: "https://ui.aceternity.com",
    best: "Big, cinematic sections",
    text: "Whole sections with strong effects: spotlights, beams, 3D cards. One of them can carry a landing page. Several on one page compete with each other.",
    facts: "More than 110 free components, copied by hand or added with the shadcn CLI. Paid templates and an all-access plan.",
  },
  {
    name: "Animate UI",
    href: "https://animate-ui.com",
    best: "Animated controls on Radix, Base UI or React Aria",
    text: "Switches, tabs, checkboxes and accordions with motion added to the primitives you may already use. The closest one to interior.dev in purpose.",
    facts: "Installed with its own CLI. We found no paid tier on its site.",
  },
  {
    name: "interior.dev",
    href: "/docs",
    best: "What happens after the click",
    text: "This is ours, so read it with that in mind. It has no backgrounds and hardly any text effects. It is for the controls people use all day: a button that does not change width while it saves, a table whose rows travel when you sort, a code field that takes a paste. If you need a hero, take one of the others.",
    facts: "More than 70 free components. MIT. One dependency, motion. Whole screens are sold separately as interior Pro.",
  },
];

const picks: [string, ReactNode][] = [
  ["A landing page that has to impress", "React Bits or Aceternity UI."],
  ["A marketing page in a shadcn/ui project", "Magic UI."],
  ["An app already built on Radix, Base UI or React Aria", "Animate UI."],
  ["Buttons, forms, lists and tables that feel finished", <A key="docs" href="/docs">interior.dev</A>],
  ["A component library you want to sell", "Check every licence first. React Bits does not allow it."],
];

export default function AlternativesPage() {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-white dark:bg-black">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[680px] flex-1 px-6 pb-24 pt-14 sm:px-10 sm:pt-20">
      <header>
        <h1 className="text-[27px] font-medium leading-[1.15] tracking-[-0.03em] text-ink">React Bits alternatives</h1>
        <p className="mt-3.5 text-[15px] leading-relaxed text-ink-2">
          Most people who look for an alternative to React Bits do not want a copy of it. They want something it is not made for. So this page sorts five libraries by the job, not by the number of components.
        </p>
      </header>

      <Section title="The short answer">
        <dl className="mt-4 grid gap-4">
          {picks.map(([job, pick]) => (
            <div key={job} className="grid gap-x-6 gap-y-0.5 text-[14px] leading-relaxed sm:grid-cols-[250px_minmax(0,1fr)]">
              <dt className="text-ink-2">{job}</dt>
              <dd className="text-ink">{pick}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="The five libraries">
        <div className="mt-5 grid gap-9">
          {libraries.map((library) => (
            <div key={library.name}>
              <h3 className="text-[16px] font-medium tracking-[-0.015em] text-ink">
                <A href={library.href}>{library.name}</A>
              </h3>
              <p className="mt-1 text-[13.5px] text-ink-3">{library.best}</p>
              <p className="mt-2.5 text-[14px] leading-relaxed text-ink-2">{library.text}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{library.facts}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Effects and controls are different work">
        <P>
          A background is seen once. It may take two seconds and be as loud as the page allows. A save button is pressed thirty times a day, and the same two seconds would make it unbearable. That is why a library that is great at one is often the wrong place to look for the other, and why many projects end up with two: one for the front page and one for the app.
        </P>
        <P>
          All of these copy source code into your project, so mixing them is cheap. Look at what each piece brings along. Some effects in React Bits need GSAP or Three.js, which is fine for a hero and a lot for a button.
        </P>
      </Section>

      <Section title="Try the difference">
        <P>
          Three pages here show what “after the click” means better than a paragraph can: the <A href="/docs/loading-button">loading button</A>, the <A href="/docs/sortable-table">sortable table</A> and <A href="/docs/hold-to-confirm">hold to confirm</A>.
        </P>
      </Section>

      <p className="mt-12 text-[13px] leading-relaxed text-ink-3">
        Checked against each project’s own site on December 30, 2026. Counts and prices change. If something here is wrong, <A href="https://github.com/ddoemonn/interior/issues">tell us</A> and we will correct it.
      </p>
      </main>
    </div>
  );
}

function Section({ title: heading, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">{heading}</h2>
      {children}
    </section>
  );
}

function P({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-[14px] leading-relaxed text-ink-2">{children}</p>;
}

function A({ href, children }: { href: string; children: ReactNode }) {
  const className = "text-ink underline decoration-[var(--hairline)] underline-offset-[3px] hover:decoration-current";
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} className={className}>
      {children}
    </a>
  );
}
