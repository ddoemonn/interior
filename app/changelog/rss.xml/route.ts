import { updates } from "@/lib/changelog";
import { SITE, TITLE } from "@/lib/site";

export const dynamic = "force-static";

const safe = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function GET() {
  const page = `${SITE}/changelog`;
  const items = updates.map((update) => {
    const link = `${page}#${update.date}`;
    const text = [update.summary, ...(update.notes ?? [])].join(" ");
    return `<item><title>${safe(update.title)}</title><link>${link}</link><guid>${link}</guid><pubDate>${new Date(update.date).toUTCString()}</pubDate><description>${safe(text)}</description></item>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${TITLE} changelog</title><link>${page}</link><description>New components, changes and fixes.</description><language>en</language><atom:link href="${page}/rss.xml" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel></rss>`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
