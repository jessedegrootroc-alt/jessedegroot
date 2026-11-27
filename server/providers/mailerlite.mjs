// MailerLite (https://developers.mailerlite.com/api/subscribers)
// POST https://connect.mailerlite.com/api/subscribers  is an "upsert": a known address is updated, not rejected.
// Double opt-in: with it switched on in the account, new subscribers get status "unconfirmed" and MailerLite sends the confirmation email.
//
// Env: MAILERLITE_API_KEY (required) · MAILERLITE_GROUP_ID (optional, default group)
//      MAILERLITE_GROUP_IDS (optional JSON, e.g. {"starter-kit":"123","purpose":"456"}: extra group per signup source,
//      useful to start an automation such as "send the Starter Kit")
export async function subscribe({ email, source, page, ip }, env, fetchImpl = fetch) {
  const groups = [env.MAILERLITE_GROUP_ID];
  try { groups.push(JSON.parse(env.MAILERLITE_GROUP_IDS || "{}")[source]); } catch { /* ignore a malformed map */ }
  const body = {
    email,
    groups: [...new Set(groups.filter(Boolean).map(String))],
    fields: { source, signup_page: page },   // unknown field keys are ignored by MailerLite
    ...(ip ? { ip_address: ip } : {}),
  };
  const res = await fetchImpl("https://connect.mailerlite.com/api/subscribers", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.MAILERLITE_API_KEY}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw Object.assign(new Error(`mailerlite ${res.status}`), { status: res.status, detail: (await res.text()).slice(0, 300) });
  const json = await res.json().catch(() => ({}));
  const status = json?.data?.status;
  return { needsConfirmation: status === "unconfirmed" };
}
