const API = "https://api.resend.com";
const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
const DEV = process.env.NODE_ENV !== "production";
const note = (line: string) => process.stderr.write(`${line}\n`);

type Sent = "ok" | "failed" | "off";

const apiKey = () => process.env.RESEND_API_KEY ?? "";
const BLOG = new Set(["https://www.ozzyx.xyz", "https://ozzyx.xyz"]);

export type List = "updates" | "blog";

const segmentOf = (list: List) =>
  (list === "blog" ? process.env.RESEND_BLOG_SEGMENT_ID : process.env.RESEND_SEGMENT_ID) ?? "";

export function readEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && EMAIL.test(email) ? email : null;
}

export function listFor(request: Request): List | null {
  const origin = request.headers.get("origin");
  if (origin === null || !URL.canParse(origin)) return null;
  if (BLOG.has(origin)) return "blog";
  return new URL(origin).host === request.headers.get("host") ? "updates" : null;
}

function call(method: string, path: string, body?: unknown) {
  return fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
}

export async function join(email: string, list: List = "updates"): Promise<Sent> {
  const segment = segmentOf(list);
  if (!apiKey() || !segment) return DEV ? "ok" : "off";
  const path = `/contacts/${encodeURIComponent(email)}`;
  try {
    const made = await call("POST", "/contacts", { email, unsubscribed: false, segments: [{ id: segment }] });
    if (made.ok) return "ok";
    const back = await call("PATCH", path, { unsubscribed: false });
    const placed = back.ok ? await call("POST", `${path}/segments/${segment}`) : back;
    if (placed.ok) return "ok";
    note(`[updates] contact failed: ${made.status}, ${back.status}, ${placed.status}`);
  } catch {
    note("[updates] contact failed: no answer");
  }
  return "failed";
}
