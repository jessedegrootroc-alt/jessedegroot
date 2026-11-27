// The newsletter signup endpoint:  POST /api/subscribe  { email, source, page, hp, t }
//
// What it does (and why):
//  - validates the address on the server (never trust the browser)
//  - blocks bots without annoying people: hidden honeypot field, "too fast to be human" timer, same-site check, rate limit
//  - sends the address to your email service (MailerLite or Buttondown), which handles the confirmation email (double opt-in),
//    unsubscribe links and the legal record of consent
//  - answers the same way whether or not the address was already subscribed, so the form cannot be used to look up who is on your list
//  - never pretends: if no email service is configured in production, it says so (503) instead of a fake "You're in!"
//
// It is a plain function (Request -> Response), used by Netlify (netlify/functions), Vercel (api/) and the local dev server.
import * as mailerlite from "./providers/mailerlite.mjs";
import * as buttondown from "./providers/buttondown.mjs";

const PROVIDERS = { mailerlite, buttondown };
const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });

// Best-effort limit per server instance: 5 attempts per 10 minutes per address of the visitor.
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;
function limited(key, now = Date.now()) {
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  return recent.length > MAX_HITS;
}
export const _resetRateLimit = () => hits.clear();

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SOURCE_RE = /^[a-z0-9-]{1,32}$/;

const MESSAGES = {
  confirm: "Almost there! Check your inbox and confirm your email address.",
  done: "You’re in! The next letter is on its way.",
};

export async function handleSubscribe(request, env = process.env, deps = {}) {
  const fetchImpl = deps.fetch || fetch;
  const now = deps.now ? deps.now() : Date.now();

  if (request.method !== "POST") return reply(405, { ok: false, error: "method_not_allowed" });

  // Only our own pages may call this (blocks other websites from using your form)
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || new URL(request.url).host;
  if (origin) {
    let originHost = "";
    try { originHost = new URL(origin).host; } catch { /* invalid */ }
    if (originHost !== host) return reply(403, { ok: false, error: "forbidden" });
  }
  if (!(request.headers.get("content-type") || "").includes("application/json")) return reply(415, { ok: false, error: "unsupported" });

  let data;
  try {
    const text = await request.text();
    if (text.length > 2000) return reply(413, { ok: false, error: "too_large" });
    data = JSON.parse(text);
  } catch { return reply(400, { ok: false, error: "invalid_request" }); }

  const email = String(data.email || "").trim().toLowerCase();
  const source = SOURCE_RE.test(String(data.source || "")) ? String(data.source) : "other";
  const page = String(data.page || "").slice(0, 200);

  if (email.length > 254 || !EMAIL_RE.test(email)) return reply(400, { ok: false, error: "invalid_email" });

  // Bots: a filled honeypot or a form submitted within 1 s of loading. Answer "ok" and do nothing.
  const tooFast = Number(data.t) > 0 && Number(data.t) < 1000;
  if (String(data.hp || "").trim() || tooFast) return reply(200, { ok: true, message: MESSAGES.confirm });

  const ip = (deps.ip || request.headers.get("x-nf-client-connection-ip") || request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || undefined;
  if (limited(ip || "unknown", now)) return reply(429, { ok: false, error: "rate_limited" });

  // Which email service?
  // Local test mode exists only on your own computer (the dev server sets NODE_ENV=development). Anywhere else, including
  // hosts that leave NODE_ENV empty, a missing email service is an error, never a fake success.
  const production = env.NODE_ENV !== "development";
  let name = (env.EMAIL_PROVIDER || "").toLowerCase();
  if (!name) name = env.MAILERLITE_API_KEY ? "mailerlite" : env.BUTTONDOWN_API_KEY ? "buttondown" : production ? "" : "local";
  const configured = name === "local" ? !production : name === "mailerlite" ? !!env.MAILERLITE_API_KEY : name === "buttondown" ? !!env.BUTTONDOWN_API_KEY : false;
  if (!configured) {
    console.error("[subscribe] No email service configured. Set MAILERLITE_API_KEY or BUTTONDOWN_API_KEY (see docs/EMAIL-SETUP.md).");
    return reply(503, { ok: false, error: "not_configured" });
  }

  try {
    const provider = name === "local" ? await import("./providers/local.mjs") : PROVIDERS[name];
    const result = await provider.subscribe({ email, source, page, ip }, env, fetchImpl);
    const confirm = env.DOUBLE_OPT_IN === "false" ? false : result.needsConfirmation !== false;
    return reply(200, { ok: true, message: confirm ? MESSAGES.confirm : MESSAGES.done, confirm });
  } catch (err) {
    // The details stay in the server log; the visitor only sees a calm, generic message.
    console.error(`[subscribe] ${name} failed: ${err.message} ${err.detail || ""}`);
    return reply(502, { ok: false, error: "provider_error" });
  }
}
