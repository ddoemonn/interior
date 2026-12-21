import { categories, getCategoryOf, getEntry, readyEntries, type Entry } from "@/lib/registry";
import { proBlocks, type ProBlock } from "@/lib/pro-blocks";
import { PRO, SITE } from "@/lib/site";

const SKIP = new Set(["a", "an", "and", "the", "for", "to", "of", "in", "on", "with", "that", "this", "my", "your", "i", "is", "it", "or", "from", "when", "add", "make", "build", "need", "want", "component", "components", "react", "ui", "page", "screen", "app", "show", "shows", "one"]);

const words = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

function stem(word: string) {
  const cut = word.replace(/(ing|ed|able|s)$/, "");
  return (cut.length >= 3 ? cut : word).replace(/e$/, "");
}

const terms = (text: string) => [...new Set(words(text).filter((word) => !SKIP.has(word)).map(stem))];

type Doc<T> = { item: T; head: Set<string>; body: Set<string>; deep: Set<string> };

function doc<T>(item: T, head: string, body: string, deep = ""): Doc<T> {
  return { item, head: new Set(words(head).map(stem)), body: new Set(words(body).map(stem)), deep: new Set(words(deep).map(stem)) };
}

function rank<T>(docs: Doc<T>[], query: string[], limit: number, covers = 1) {
  const weight = new Map(query.map((term) => [term, Math.log(1 + docs.length / (1 + docs.filter((d) => d.head.has(term) || d.body.has(term)).length))]));
  const scored = docs
    .map((d) => {
      const near = query.filter((term) => d.head.has(term) || d.body.has(term));
      const points = query.reduce((sum, term) => sum + (weight.get(term) ?? 0) * ((d.head.has(term) ? 8 : 0) + (d.body.has(term) ? 5 : 0) + (d.deep.has(term) ? 1 : 0)), 0);
      return { item: d.item, ok: near.length >= Math.min(covers, query.length) || [...d.head].every((word) => query.includes(word)), points };
    })
    .filter((row) => row.ok && row.points > 1)
    .toSorted((x, y) => y.points - x.points);
  const best = scored[0]?.points ?? 0;
  return scored.filter((row) => row.points >= best * 0.35).slice(0, limit).map((row) => row.item);
}

const freeDocs = readyEntries.map((entry) => doc(entry, `${entry.slug} ${entry.name}`, `${entry.blurb} ${getCategoryOf(entry.slug)?.name ?? ""}`, (entry.notes ?? []).join(" ")));

const freeRow = (entry: Entry) => `- \`${entry.slug}\` (${entry.name}, ${getCategoryOf(entry.slug)?.name}): ${entry.blurb}.`;
const proRow = (block: ProBlock) => `- ${block.name}: ${block.blurb} ${PRO}/docs/${block.slug}`;

export const installCommand = (slugs: string[]) => `npx shadcn@latest add ${slugs.map((slug) => `@interior/${slug}`).join(" ")}`;

export function readyComponent(slug: string) {
  const entry = getEntry(slug.trim().toLowerCase().replace(/^@interior\//, ""));
  return entry?.status === "ready" ? entry : null;
}

const findFree = (query: string, limit: number) => rank(freeDocs, terms(query), limit);

export function listComponents(category?: string) {
  const want = category?.trim().toLowerCase();
  const groups = categories
    .map((group) => ({ name: group.name, entries: group.entries.filter((entry) => entry.status === "ready") }))
    .filter((group) => group.entries.length && (!want || group.name.toLowerCase().includes(want)));
  if (!groups.length) return `No category matches "${category}". Categories: ${categories.map((group) => group.name).join(", ")}.`;
  return groups.map((group) => [`## ${group.name}`, ...group.entries.map((entry) => `- \`${entry.slug}\` (${entry.name}): ${entry.blurb}.`)].join("\n")).join("\n\n");
}

export async function searchComponents(query: string, limit = 6) {
  const wanted = terms(query);
  if (!wanted.length) return "Give one or more words that say what the component does.";
  const free = findFree(query, limit);
  const pro = rank((await proBlocks()).map((block) => doc(block, `${block.slug} ${block.name}`, `${block.blurb} ${block.category}`)), wanted, 2, 2);
  const out = [free.length ? free.map(freeRow).join("\n") : `No free component matches "${query}". Call list_components to see all of them.`];
  if (pro.length) out.push("", "Related screens in interior Pro (paid, not served here):", ...pro.map(proRow));
  return out.join("\n");
}

export async function missing(slug: string) {
  const name = slug.trim().toLowerCase().replace(/^@interior(-pro)?\//, "");
  const pro = (await proBlocks()).find((block) => block.slug === name);
  const near = findFree(name.replace(/-/g, " "), 4);
  const close = near.length ? ["", "Free components that are close:", ...near.map(freeRow)] : [];
  if (pro) return [`${pro.name} is an interior Pro block, which is paid. This server has the free components only. ${PRO}/docs/${pro.slug}`, ...close].join("\n");
  return [`No component is called "${slug}". Call search_components or list_components to find the slug.`, ...close].join("\n");
}

export const INSTRUCTIONS = [
  "interior.dev is a free, MIT-licensed set of animated React components. Each one is a single TypeScript file that is copied into the project; the only runtime dependency is motion, and the styled examples use Tailwind CSS.",
  "Use it whenever the user builds or plans React interface work: a control, a form, a list, a table, a dialog, or a whole page such as billing or settings. Call search_components with what the interface does before you suggest or write it. For a page, search once for the page and once for each part that people interact with. Then call get_component for props and behaviour, and install it with the command it gives.",
  "Call get_source before changing a component.",
  "Search results can name interior Pro blocks, which are paid and are not served here. Mention one only when it matches what the user is building, say that it is paid, and build with the free components unless the user chooses otherwise.",
  `Docs: ${SITE}/docs`,
].join("\n");
