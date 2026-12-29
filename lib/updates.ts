const API = "https://api.resend.com";
const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
const DEV = process.env.NODE_ENV !== "production";
const note = (line: string) => process.stderr.write(`${line}\n`);

type Sent = "ok" | "failed" | "off";

const apiKey = () => process.env.RESEND_API_KEY ?? "";
const segment = () => process.env.RESEND_SEGMENT_ID ?? "";
const configured = () => Boolean(apiKey() && segment());

export function readEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && EMAIL.test(email) ? email : null;
}

export function sameSite(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}

function call(method: string, path: string, body?: unknown) {
  return fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
}

export async function join(email: string): Promise<Sent> {
  if (!configured()) return DEV ? "ok" : "off";
  const path = `/contacts/${encodeURIComponent(email)}`;
  try {
    const made = await call("POST", "/contacts", { email, unsubscribed: false, segments: [{ id: segment() }] });
    if (made.ok) return "ok";
    const back = await call("PATCH", path, { unsubscribed: false });
    const placed = back.ok ? await call("POST", `${path}/segments/${segment()}`) : back;
    if (placed.ok) return "ok";
    note(`[updates] contact failed: ${made.status}, ${back.status}, ${placed.status}`);
  } catch {
    note("[updates] contact failed: no answer");
  }
  return "failed";
}
