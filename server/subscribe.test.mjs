// Run with:  npm test
// Tests the signup endpoint with a fake email service (no network, no API keys needed).
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import { handleSubscribe, _resetRateLimit } from "./subscribe.mjs";

const URL_ = "https://example.com/api/subscribe";
const post = (body, headers = {}) =>
  new Request(URL_, {
    method: "POST",
    headers: { "content-type": "application/json", origin: "https://example.com", "x-forwarded-for": "203.0.113.7", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const json = async (res) => res.json();

/** A fake fetch that records the calls and answers with what the test says. */
function fakeFetch(status = 200, payload = {}) {
  const calls = [];
  const fn = async (url, init) => { calls.push({ url, init, body: JSON.parse(init.body) }); return new Response(JSON.stringify(payload), { status }); };
  fn.calls = calls;
  return fn;
}

const ML = { NODE_ENV: "production", MAILERLITE_API_KEY: "ml-key", MAILERLITE_GROUP_ID: "111", MAILERLITE_GROUP_IDS: '{"starter-kit":"222"}' };
const BD = { NODE_ENV: "production", BUTTONDOWN_API_KEY: "bd-key" };

beforeEach(() => _resetRateLimit());

test("MailerLite: sends the right request and asks for confirmation when the account uses double opt-in", async () => {
  const f = fakeFetch(201, { data: { status: "unconfirmed" } });
  const res = await handleSubscribe(post({ email: " Jesse@Example.com ", source: "starter-kit", page: "/resources/", t: 5000 }), ML, { fetch: f });
  const body = await json(res);
  assert.equal(res.status, 200);
  assert.equal(body.ok, true);
  assert.equal(body.confirm, true);
  assert.match(body.message, /confirm/i);
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].url, "https://connect.mailerlite.com/api/subscribers");
  assert.equal(f.calls[0].init.headers.Authorization, "Bearer ml-key");
  assert.equal(f.calls[0].body.email, "jesse@example.com");
  assert.deepEqual(f.calls[0].body.groups, ["111", "222"]);
  assert.equal(f.calls[0].body.fields.source, "starter-kit");
  assert.equal(f.calls[0].body.ip_address, "203.0.113.7");
  assert.equal("status" in f.calls[0].body, false, "status must be left to the account's double opt-in setting");
});

test("MailerLite: an active subscriber (account without double opt-in) gets the 'you're in' message", async () => {
  const f = fakeFetch(200, { data: { status: "active" } });
  const body = await json(await handleSubscribe(post({ email: "a@example.com", t: 5000 }), ML, { fetch: f }));
  assert.equal(body.confirm, false);
  assert.match(body.message, /you’re in/i);
});

test("Buttondown: sends the right request", async () => {
  const f = fakeFetch(201, { type: "unactivated" });
  const res = await handleSubscribe(post({ email: "a@example.com", source: "footer", t: 5000 }), BD, { fetch: f });
  assert.equal(res.status, 200);
  assert.equal(f.calls[0].url, "https://api.buttondown.com/v1/subscribers");
  assert.equal(f.calls[0].init.headers.Authorization, "Token bd-key");
  assert.equal(f.calls[0].body.email_address, "a@example.com");
  assert.ok(f.calls[0].body.tags.includes("source-footer"));
});

test("Buttondown: an address that already exists looks exactly like a new signup (no list lookup possible)", async () => {
  const f = fakeFetch(400, { code: "email_already_exists", detail: "This email address already exists" });
  const res = await handleSubscribe(post({ email: "known@example.com", t: 5000 }), BD, { fetch: f });
  const body = await json(res);
  assert.equal(res.status, 200);
  assert.equal(body.ok, true);
  assert.match(body.message, /confirm/i);
});

test("an email service failure shows a calm error and never a fake success", async () => {
  const f = fakeFetch(500, { error: "boom" });
  const res = await handleSubscribe(post({ email: "a@example.com", t: 5000 }), ML, { fetch: f });
  assert.equal(res.status, 502);
  assert.deepEqual(await json(res), { ok: false, error: "provider_error" });
});

test("production without an email service configured says so (503) instead of pretending", async () => {
  const f = fakeFetch();
  const res = await handleSubscribe(post({ email: "a@example.com", t: 5000 }), { NODE_ENV: "production" }, { fetch: f });
  assert.equal(res.status, 503);
  assert.equal(f.calls.length, 0);
});

test("rejects invalid addresses", async () => {
  for (const email of ["", "nope", "a@b", "a b@example.com", "x".repeat(260) + "@example.com"]) {
    const res = await handleSubscribe(post({ email, t: 5000 }), ML, { fetch: fakeFetch() });
    assert.equal(res.status, 400, `"${email.slice(0, 20)}" should be rejected`);
  }
});

test("bots: filled honeypot and instant submissions get a silent 'ok' and reach nobody", async () => {
  const f = fakeFetch();
  const a = await handleSubscribe(post({ email: "bot@example.com", hp: "http://spam", t: 9000 }), ML, { fetch: f });
  const b = await handleSubscribe(post({ email: "bot@example.com", t: 100 }), ML, { fetch: f });
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(f.calls.length, 0);
});

test("other websites cannot use the endpoint", async () => {
  const res = await handleSubscribe(post({ email: "a@example.com", t: 5000 }, { origin: "https://evil.example" }), ML, { fetch: fakeFetch() });
  assert.equal(res.status, 403);
});

test("only POST with JSON is accepted", async () => {
  assert.equal((await handleSubscribe(new Request(URL_), ML)).status, 405);
  assert.equal((await handleSubscribe(post("x", { "content-type": "text/plain" }), ML)).status, 415);
  assert.equal((await handleSubscribe(post("{broken"), ML)).status, 400);
  assert.equal((await handleSubscribe(post("x".repeat(3000)), ML)).status, 413);
});

test("rate limit: the 6th attempt within 10 minutes from one visitor is refused", async () => {
  const f = fakeFetch(201, { data: { status: "unconfirmed" } });
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await handleSubscribe(post({ email: `p${i}@example.com`, t: 5000 }), ML, { fetch: f })).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
});

test("unknown source values are stored as 'other' (no injection through the tag)", async () => {
  const f = fakeFetch(201, { data: { status: "unconfirmed" } });
  await handleSubscribe(post({ email: "a@example.com", source: "<script>", t: 5000 }), ML, { fetch: f });
  assert.equal(f.calls[0].body.fields.source, "other");
});

test("a host that leaves NODE_ENV empty still never falls back to the local test mode", async () => {
  const res = await handleSubscribe(post({ email: "a@example.com", t: 5000 }), {}, { fetch: fakeFetch() });
  assert.equal(res.status, 503);
});

test("local test mode works only in development", async () => {
  const res = await handleSubscribe(post({ email: "dev@example.com", t: 5000 }), { NODE_ENV: "development", EMAIL_PROVIDER: "local", LOCAL_DATA_DIR: os.tmpdir() }, { fetch: fakeFetch() });
  assert.equal(res.status, 200);
});

test("a host-provided visitor address (Netlify context.ip) is used for the email service", async () => {
  const f = fakeFetch(201, { data: { status: "unconfirmed" } });
  await handleSubscribe(post({ email: "a@example.com", t: 5000 }, { "x-forwarded-for": "" }), ML, { fetch: f, ip: "198.51.100.9" });
  assert.equal(f.calls[0].body.ip_address, "198.51.100.9");
});
