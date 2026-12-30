import fs from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Enter } from "@/components/docs/enter";
import { Preview } from "@/components/docs/preview";
import { NewBadge } from "@/components/site/new-badge";
import { UpdatesNote } from "@/components/site/updates";
import { CodeBlock } from "@/components/docs/code-block";
import { PageActions } from "@/components/docs/page-actions";
import { ProLink } from "@/components/docs/pro-link";
import { componentReference } from "@/lib/component-reference";
import { bleedDemos, demos } from "@/lib/demos";
import { getCategoryOf, getEntry, readyEntries } from "@/lib/registry";
import { pageCopy } from "@/lib/page-copy";
import { GITHUB, MCP, SITE, SOCIAL_IMAGE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return readyEntries.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry || entry.status !== "ready") return {};
  const copy = pageCopy[slug];
  const title = copy?.title ?? `React ${entry.name}`;
  const description = copy?.description ?? `${entry.blurb}. Free React ${entry.name.toLowerCase()} component with TypeScript source, a live demo and shadcn CLI installation.`;
  return {
    title,
    description,
    alternates: {
      canonical: `/docs/${slug}`,
      types: { "text/plain": `${SITE}/reference/${slug}` },
    },
    openGraph: {
      type: "article",
      url: `${SITE}/docs/${slug}`,
      title,
      description,
      siteName: "interior.dev",
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      images: [SOCIAL_IMAGE.url],
      title,
      description,
    },
  };
}

export default async function SheetPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getEntry(slug);

  if (!entry || entry.status !== "ready" || !entry.src) notFound();

  const category = getCategoryOf(slug);
  const Demo = demos[slug];
  const copy = pageCopy[slug];
  const siblings = category?.entries.filter((other) => other.status === "ready") ?? [];
  const place = siblings.findIndex((other) => other.slug === slug);
  const related = copy
    ? copy.related.flatMap((name) => getEntry(name) ?? [])
    : [...siblings.slice(place + 1), ...siblings.slice(0, place)].slice(0, 4);
  // scoped to one folder so the build only traces that folder
  const source = await fs.readFile(
    path.join(process.cwd(), "components/interior", `${slug}.tsx`),
    "utf8",
  );
  const markdown = await componentReference(entry);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    "@id": `${SITE}/docs/${slug}#source`,
    name: entry.name,
    description: entry.blurb,
    url: `${SITE}/docs/${slug}`,
    codeRepository: GITHUB,
    license: `${GITHUB}/blob/main/LICENSE`,
    programmingLanguage: "TypeScript",
    runtimePlatform: "React",
    isAccessibleForFree: true,
    isPartOf: { "@type": "WebSite", "@id": `${SITE}/#website`, name: "interior.dev", url: SITE },
  };

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "interior.dev", item: SITE },
      { "@type": "ListItem", position: 2, name: "Components", item: `${SITE}/docs` },
      { "@type": "ListItem", position: 3, name: entry.name, item: `${SITE}/docs/${slug}` },
    ],
  };

  return (
    <article className="mx-auto max-w-[740px] px-6 pb-24 pt-11 sm:px-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumbs]).replace(/</g, "\\u003c") }}
      />
      <Enter className="relative z-20">
        <header>
          <p className="flex items-center gap-1.5 text-[11px] text-ink-3">
            <span>{category?.name}</span>
            <span className="text-ink-3/60">·</span>
            <span className="tnum font-mono">{entry.id}</span>
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <h1 className="flex items-center gap-2.5 text-[27px] font-medium leading-[1.15] tracking-[-0.03em] text-ink">
              {entry.name}
              {entry.isNew ? <NewBadge className="mt-0.5 scale-[1.15]" /> : null}
            </h1>
            <PageActions
              name={entry.name}
              markdown={markdown}
              install={`bunx shadcn@latest add @interior/${slug}`}
              reference={`${SITE}/reference/${slug}`}
            />
          </div>
          <p className="mt-2.5 max-w-[54ch] text-[14px] leading-relaxed text-ink-2">
            {entry.blurb}.
          </p>
        </header>
      </Enter>

      {Demo && (
        <Enter className="mt-8">
          <Preview label={entry.slug} bleed={bleedDemos.has(slug)}>
            <Demo />
          </Preview>
          <ProLink slug={slug} />
        </Enter>
      )}

      <Enter>
      {copy ? (
        <>
          <H2>When to use it</H2>
          <div className="grid max-w-[64ch] gap-3 text-[13.5px] leading-relaxed text-ink-2">
            {copy.about.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </>
      ) : null}

      <H2>Install</H2>
      <p className="mb-3 max-w-[58ch] text-[13.5px] leading-relaxed text-ink-2">
        One dependency. The component is copied into your project, so the file
        is yours after that.
      </p>
      <CodeBlock code="bun add motion" lang="bash" filename="terminal" />
      <p className="mb-3 mt-5 max-w-[58ch] text-[13.5px] leading-relaxed text-ink-2">
        Or let the shadcn CLI do the copying — same file, landing in
        components/interior.
      </p>
      <CodeBlock
        code={`bunx shadcn@latest add @interior/${slug}`}
        lang="bash"
        filename="terminal"
      />
      <p className="mb-3 mt-5 max-w-[58ch] text-[13.5px] leading-relaxed text-ink-2">
        Or let your agent do it. Connect the MCP server once, free and without
        a key, then ask for {entry.name} by name. This is the line for Claude
        Code,{" "}
        <Link href="/docs/ai" className="text-ink underline decoration-[var(--hairline)] underline-offset-[3px] hover:decoration-current">
          Codex, Cursor and the others are here
        </Link>
        .
      </p>
      <CodeBlock
        code={`claude mcp add --transport http interior ${MCP}`}
        lang="bash"
        filename="terminal"
      />

      {entry.usage && (
        <>
          <H2>Usage</H2>
          <CodeBlock code={entry.usage} lang="tsx" filename="stats.tsx" />
        </>
      )}

      <H2>Source</H2>
      <CodeBlock code={source} lang="tsx" filename={entry.src} />

      {entry.notes?.length ? (
        <>
          <H2>Behaviour</H2>
          <ul className="grid max-w-[64ch] gap-3 text-[13.5px] leading-relaxed text-ink-2">
            {entry.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </>
      ) : null}

      {entry.props && (
        <>
          <H2>Props</H2>
          <div className="docs-card rounded-[20px] px-4">
            {entry.props.map((prop, i) => (
              <div
                key={`${prop.name}-${i}`}
                className={`grid gap-x-5 gap-y-1.5 py-3.5 sm:grid-cols-[168px_minmax(0,1fr)] ${
                  i > 0 ? "border-t border-hairline" : ""
                }`}
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <code className="font-mono text-[12px] font-medium text-ink">
                    {prop.name}
                  </code>
                  {prop.default && (
                    <span className="mat-well tnum rounded-[5px] px-1.5 py-0.5 font-mono text-[10px] text-ink-3">
                      {prop.default}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <code
                    className="font-mono text-[11px]"
                    style={{ color: "var(--accent)" }}
                  >
                    {prop.type}
                  </code>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
                    {prop.note}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {related.length > 0 ? (
        <>
          <H2>Related</H2>
          <ul className="grid gap-2.5 text-[13.5px] leading-relaxed text-ink-2">
            {related.map((other) => (
              <li key={other.slug}>
                <Link href={`/docs/${other.slug}`} className="text-ink underline decoration-[var(--hairline)] underline-offset-[3px] hover:decoration-current">
                  {other.name}
                </Link>
                : {other.blurb}.
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <UpdatesNote />
      </Enter>
    </article>
  );
}

function H2({ children }: { children: string }) {
  return (
    <h2
      id={children.toLowerCase().replace(/\s+/g, "-")}
      className="mb-3 mt-12 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3"
    >
      {children}
    </h2>
  );
}
