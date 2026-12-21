import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { componentDocs, componentSource } from "@/lib/component-reference";
import { INSTRUCTIONS, installCommand, listComponents, missing, readyComponent, searchComponents } from "@/lib/mcp-data";
import { tooMany } from "@/lib/rate-limit";

export const maxDuration = 15;

const READ = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const text = (value: string) => ({ content: [{ type: "text" as const, text: value }] });
const absent = async (slug: string) => ({ ...text(await missing(slug)), isError: true });
const slugs = z.string().max(80).describe("The component's slug, for example copy-button.");

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "search_components",
      {
        title: "Search components",
        description: "Find free animated React components by what they do. Use it when building or planning any React interface, from one button to a whole page. Returns the best matches with slug and description, and names a related paid interior Pro screen when there is one.",
        inputSchema: z.object({ query: z.string().max(200).describe("Plain words, for example: confirm a destructive action, sortable table, one-time code."), limit: z.number().int().min(1).max(20).optional() }),
        annotations: { title: "Search components", ...READ },
      },
      async ({ query, limit }) => text(await searchComponents(query, limit)),
    );
    server.registerTool(
      "list_components",
      {
        title: "List components",
        description: "Every free component with its slug and a one-line description, by category.",
        inputSchema: z.object({ category: z.string().max(80).optional().describe("A category name, for example Input or Overlay.") }),
        annotations: { title: "List components", ...READ },
      },
      async ({ category }) => text(listComponents(category)),
    );
    server.registerTool(
      "get_component",
      {
        title: "Get component",
        description: "How to use one component: install command, usage, props with types and defaults, and behaviour notes. The source is in get_source.",
        inputSchema: z.object({ slug: slugs }),
        annotations: { title: "Get component", ...READ },
      },
      async ({ slug }) => {
        const entry = readyComponent(slug);
        return entry ? text(componentDocs(entry)) : absent(slug);
      },
    );
    server.registerTool(
      "get_source",
      {
        title: "Get source",
        description: "The full TypeScript source of one component, as it is installed. Read it before changing the component.",
        inputSchema: z.object({ slug: slugs }),
        annotations: { title: "Get source", ...READ },
      },
      async ({ slug }) => {
        const entry = readyComponent(slug);
        return entry ? text(`// components/interior/${entry.slug}.tsx\n${await componentSource(entry)}`) : absent(slug);
      },
    );
    server.registerTool(
      "get_install_command",
      {
        title: "Get install command",
        description: "One shadcn command that installs one or more components.",
        inputSchema: z.object({ slugs: z.array(z.string().max(80)).min(1).max(20).describe("Component slugs.") }),
        annotations: { title: "Get install command", ...READ },
      },
      async ({ slugs: wanted }) => {
        const found = wanted.map(readyComponent);
        const bad = wanted.find((_, i) => !found[i]);
        if (bad !== undefined) return absent(bad);
        return text(installCommand(found.flatMap((entry) => (entry ? [entry.slug] : []))));
      },
    );
  },
  { serverInfo: { name: "interior", version: "1.0.0" }, instructions: INSTRUCTIONS },
);

async function handle(request: Request) {
  if (tooMany(request)) {
    return Response.json({ error: "Too Many Requests", message: "Too many requests from this address. Wait a minute and try again." }, { status: 429, headers: { "Retry-After": "60", "Cache-Control": "no-store" } });
  }
  return handler(request);
}

export { handle as GET, handle as POST, handle as DELETE };
