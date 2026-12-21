import { PRO } from "@/lib/site";

export type ProBlock = { slug: string; name: string; blurb: string; category: string };

const FRESH = 60 * 60_000;
const RETRY = 60_000;

let blocks: ProBlock[] = [];
let until = 0;
let pending: Promise<ProBlock[]> | null = null;

function parse(text: string) {
  const out: ProBlock[] = [];
  let category = "";
  for (const line of text.split("\n")) {
    if (line.startsWith("## ")) category = line.slice(3).trim();
    const row = /^- `([a-z0-9-]+)` \(([^)]+)\): (.+)$/.exec(line);
    if (row) out.push({ slug: row[1], name: row[2], blurb: row[3], category });
  }
  return out;
}

async function load() {
  try {
    const response = await fetch(`${PRO}/llms.txt`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    const next = response.ok ? parse(await response.text()) : [];
    if (next.length) blocks = next;
    until = Date.now() + (next.length ? FRESH : RETRY);
  } catch {
    until = Date.now() + RETRY;
  }
  return blocks;
}

export async function proBlocks() {
  if (until > Date.now()) return blocks;
  pending ??= load().finally(() => {
    pending = null;
  });
  return pending;
}
