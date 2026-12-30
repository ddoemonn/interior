import { join, listFor, readEmail } from "@/lib/updates";

function answer(request: Request, body: unknown, status = 200) {
  const headers = new Headers({ Vary: "Origin" });
  if (listFor(request) === "blog") headers.set("Access-Control-Allow-Origin", request.headers.get("origin") ?? "");
  return Response.json(body, { status, headers });
}

export function OPTIONS(request: Request) {
  if (listFor(request) !== "blog") return new Response(null, { status: 403 });
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": request.headers.get("origin") ?? "",
      "Access-Control-Allow-Methods": "POST",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    },
  });
}

export async function POST(request: Request) {
  const list = listFor(request);
  if (!list) return answer(request, { error: "origin" }, 403);
  const body = (await request.json().catch(() => null)) as { email?: unknown; company?: unknown } | null;
  if (body?.company) return answer(request, { ok: true });
  const email = readEmail(body?.email);
  if (!email) return answer(request, { error: "email" }, 400);
  const joined = await join(email, list);
  return joined === "ok" ? answer(request, { ok: true }) : answer(request, { error: joined }, 503);
}
