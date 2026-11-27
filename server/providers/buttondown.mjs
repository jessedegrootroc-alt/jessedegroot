// Buttondown (https://docs.buttondown.com/api-subscribers-create)
// POST https://api.buttondown.com/v1/subscribers  — new subscribers are subject to double opt-in by default (state "unactivated").
// An address that already exists is rejected with 400; we treat that as success so the form never reveals who is subscribed.
//
// Env: BUTTONDOWN_API_KEY (required)
export async function subscribe({ email, source, page, ip }, env, fetchImpl = fetch) {
  const res = await fetchImpl("https://api.buttondown.com/v1/subscribers", {
    method: "POST",
    headers: { Authorization: `Token ${env.BUTTONDOWN_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email_address: email,
      tags: ["webjoy", `source-${source}`],
      metadata: { source, signup_page: page },
      ...(ip ? { ip_address: ip } : {}),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 400) {
    const text = (await res.text()).slice(0, 300);
    if (/exist|already|duplicate|collision/i.test(text)) return { needsConfirmation: true, existing: true };
    throw Object.assign(new Error("buttondown 400"), { status: 400, detail: text });
  }
  if (!res.ok) throw Object.assign(new Error(`buttondown ${res.status}`), { status: res.status, detail: (await res.text()).slice(0, 300) });
  const json = await res.json().catch(() => ({}));
  return { needsConfirmation: !json?.type || json.type === "unactivated" };
}
