import type { ReactNode } from "react";
import { Connect, type Client } from "@/components/docs/connect";
import { highlight, type Lang } from "@/lib/highlight";
import { MCP, PRO, SITE, SOCIAL_IMAGE } from "@/lib/site";

const title = "MCP Server for React Micro-Interactions";
const description = "Connect Claude, Claude Code, Codex, Cursor or VS Code to interior.dev. Your agent finds the right animated component, reads its source and installs it. Free, no key.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/docs/ai" },
  openGraph: { type: "website", url: `${SITE}/docs/ai`, title, description, siteName: "interior.dev", images: [SOCIAL_IMAGE] },
  twitter: { card: "summary_large_image", title, description, images: [SOCIAL_IMAGE.url] },
};

const file = (server: Record<string, string>) => JSON.stringify({ mcpServers: { interior: server } }, null, 2);

const setups: (Omit<Client, "html"> & { lang: Lang })[] = [
  { id: "claude-code", name: "Claude Code", lang: "bash", where: "terminal", code: `claude mcp add --transport http interior ${MCP}`, note: "Run it in your project. Add --scope user to have it in every project." },
  { id: "claude", name: "Claude", lang: "bash", where: "Settings, Connectors", code: MCP, note: "Choose Add custom connector, paste this address and pick No sign-in." },
  { id: "codex", name: "Codex", lang: "bash", where: "terminal", code: `codex mcp add interior --url ${MCP}`, note: "Run it once. It is there in every project after that." },
  { id: "cursor", name: "Cursor", lang: "json", where: ".cursor/mcp.json", code: file({ url: MCP }), note: "In your project, or in your home folder for every project. Grok Build reads it too." },
  { id: "vs-code", name: "VS Code", lang: "json", where: ".mcp.json", code: file({ type: "http", url: MCP }), note: "Put it at the root of your project." },
];

const asks = [
  "Make the delete button harder to press by accident. Use interior.",
  "Our table jumps when you sort it. Fix that with interior.",
  "Add a one-time code field to the sign-in page with interior.",
];

const tools: [string, string][] = [
  ["search_components", "Finds a component by what it does."],
  ["list_components", "Every component, by category."],
  ["get_component", "Install command, usage, props and behaviour notes."],
  ["get_source", "The full TypeScript file."],
  ["get_install_command", "One command for several components."],
];

export default async function AiPage() {
  const clients = await Promise.all(setups.map(async ({ id, name, where, code, note, lang }) => ({ id, name, where, code, note, html: await highlight(code, lang) })));
  return (
    <div className="mx-auto max-w-[680px] px-6 py-12 sm:px-10">
      <header>
        <h1 className="text-[27px] font-medium leading-[1.15] tracking-[-0.03em] text-ink">Use with AI</h1>
        <p className="mt-3.5 text-[15px] leading-relaxed text-ink-2">
          Left alone, an agent writes the eighty percent version too. Connect it to interior.dev and it can find the finished component, read how it behaves and copy the file into your project.
        </p>
      </header>

      <Section title="Connect">
        <P>One address, free, with no key and no account.</P>
        <Connect clients={clients} />
      </Section>

      <Section title="Then ask">
        <ul className="mt-4 divide-y divide-hairline border-y border-hairline">
          {asks.map((ask) => (
            <li key={ask} className="py-3 text-[13.5px] leading-relaxed text-ink">{ask}</li>
          ))}
        </ul>
      </Section>

      <Section title="What the agent can do">
        <P>The server only reads. It never sees your code or your files, only the words the agent sends with a question.</P>
        <dl className="mt-4 divide-y divide-hairline border-y border-hairline">
          {tools.map(([name, note]) => (
            <div key={name} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-4">
              <dt className="w-[180px] shrink-0 font-mono text-[12px] text-ink">{name}</dt>
              <dd className="text-[13px] leading-relaxed text-ink-2">{note}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Without a server">
        <P>
          <A href="/llms.txt">llms.txt</A> lists every component with one line each, and <A href="/llms-full.txt">llms-full.txt</A> has the props and the source of all of them.
        </P>
      </Section>

      <Section title="Whole screens">
        <P>
          This server has the free components. When you ask for a full screen, it can also name a matching block from <A href={`${PRO}/docs/ai`}>interior Pro</A>, which is paid and has its own server.
        </P>
      </Section>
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
  return <p className="mt-3 text-[13.5px] leading-relaxed text-ink-2">{children}</p>;
}

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="text-ink underline decoration-[var(--hairline)] underline-offset-[3px] hover:decoration-current">
      {children}
    </a>
  );
}
