import { NextResponse } from "next/server";

/** Public route for future Clerk webhooks (e.g. user sync). */
export async function POST() {
  return NextResponse.json({ ok: true, message: "Webhook endpoint ready" });
}
