import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAppUserId, syncRevenueCatSubscriber } from "@/lib/revenuecat";

// RevenueCat calls this on every store subscription event (purchase,
// renewal, cancellation, expiry, billing issue). The body only tells us
// *who* changed; the actual status is re-read from RevenueCat's API, so a
// forged body can't grant Premium. The shared Authorization header (set in
// the RevenueCat dashboard) keeps strangers from triggering syncs at all.

function authorized(header: string | null): boolean {
  const expected = process.env.REVENUECAT_WEBHOOK_AUTH;
  if (!expected || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  if (!authorized(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    event?: { app_user_id?: unknown; original_app_user_id?: unknown; aliases?: unknown };
  } | null;
  const event = body?.event;

  // Anonymous RevenueCat ids ($RCAnonymousID:...) aren't our users — the app
  // always configures RevenueCat with the Supabase user id.
  const candidates = [event?.app_user_id, event?.original_app_user_id, ...(Array.isArray(event?.aliases) ? event.aliases : [])];
  const userId = candidates.find(isAppUserId);
  if (!userId) return NextResponse.json({ received: true, ignored: true });

  try {
    await syncRevenueCatSubscriber(userId);
  } catch (err) {
    console.error("RevenueCat webhook sync failed:", err);
    // A non-2xx makes RevenueCat retry later.
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
