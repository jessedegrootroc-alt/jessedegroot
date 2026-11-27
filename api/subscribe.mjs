// Vercel: served at /api/subscribe
import { handleSubscribe } from "../server/subscribe.mjs";

export async function POST(request) {
  return handleSubscribe(request, process.env);
}
export async function GET(request) {
  return handleSubscribe(request, process.env); // answers 405
}
