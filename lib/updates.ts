import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { SITE } from "@/lib/site";

const API = "https://api.resend.com";
const LIFE = 1000 * 60 * 60 * 48;
const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
const DEV = process.env.NODE_ENV !== "production";
const note = (line: string) => process.stderr.write(`${line}\n`);

type Sent = "ok" | "failed" | "off";

const apiKey = () => process.env.RESEND_API_KEY ?? "";
const segment = () => process.env.RESEND_SEGMENT_ID ?? "";
const from = () => process.env.UPDATES_FROM ?? "";
const configured = () => Boolean(apiKey() && segment() && from());
const secret = () => createHash("sha256").update(`interior-updates:${apiKey() || "local"}`).digest();

export function readEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && EMAIL.test(email) ? email : null;
}

export function sameSite(request: Request) {
  const origin = request.headers.get("origin");
  return Boolean(origin) && origin === new URL(request.url).origin;
}

function seal(email: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", secret(), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify([email, Date.now() + LIFE]), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

export function unseal(token: unknown): string | null {
  if (typeof token !== "string" || token.length > 1000) return null;
  try {
    const raw = Buffer.from(token, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", secret(), raw.subarray(0, 12), { authTagLength: 16 });
    decipher.setAuthTag(raw.subarray(12, 28));
    const text = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
    const [email, until] = JSON.parse(text) as [string, number];
    return until > Date.now() ? readEmail(email) : null;
  } catch {
    return null;
  }
}

function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  return fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${apiKey()}`, "Content-Type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
}

export async function sendConfirm(email: string, origin: string): Promise<Sent> {
  const token = seal(email);
  if (!configured()) {
    if (!DEV) return "off";
    process.stdout.write(`[updates] no mail service here, confirm link: ${origin}/updates#${token}\n`);
    return "ok";
  }
  const link = `${SITE}/updates#${token}`;
  const day = new Date().toISOString().slice(0, 10);
  const who = createHash("sha256").update(email).digest("hex");
  try {
    const answer = await call(
      "POST",
      "/emails",
      {
        from: from(),
        to: [email],
        subject: "Confirm your email for interior.dev",
        text: `Open this link to get new components by email:\n\n${link}\n\nIt works for 48 hours. If this wasn't you, ignore it and nothing happens.`,
        html: `<div style="font:15px/1.6 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#171717;max-width:440px"><p>Open this link to get new components by email:</p><p><a href="${link}" style="color:#0f6fff">Confirm my email</a></p><p style="color:#6b6b6b">It works for 48 hours. If this wasn't you, ignore it and nothing happens.</p></div>`,
      },
      { "Idempotency-Key": `updates/${day}/${who}` },
    );
    if (answer.ok || answer.status === 409) return "ok";
    note(`[updates] confirm mail failed: ${answer.status}`);
  } catch {
    note("[updates] confirm mail failed: no answer");
  }
  return "failed";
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
