// Local test mode: nothing is sent. Signups are appended to .data/subscribers.jsonl so you can try every form on your own computer.
// Only used while developing (never in production, where a missing provider is reported as an error instead of a fake success).
import fs from "node:fs";
import path from "node:path";

export async function subscribe({ email, source, page }, env = {}) {
  const dir = env.LOCAL_DATA_DIR || path.join(process.cwd(), ".data");
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, "subscribers.jsonl"), JSON.stringify({ email, source, page, at: new Date().toISOString() }) + "\n");
  return { needsConfirmation: true };
}
