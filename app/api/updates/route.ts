import { readEmail, sameSite, sendConfirm } from "@/lib/updates";

export async function POST(request: Request) {
  if (!sameSite(request)) return Response.json({ error: "origin" }, { status: 403 });
  const body = (await request.json().catch(() => null)) as { email?: unknown; company?: unknown } | null;
  if (body?.company) return Response.json({ ok: true });
  const email = readEmail(body?.email);
  if (!email) return Response.json({ error: "email" }, { status: 400 });
  const sent = await sendConfirm(email, new URL(request.url).origin);
  return sent === "ok" ? Response.json({ ok: true }) : Response.json({ error: sent }, { status: 503 });
}
