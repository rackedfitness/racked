import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { syncRevenueCatSubscriber } from "@/lib/revenuecat";

// Called by the mobile app right after a store purchase or restore, so
// Premium unlocks immediately instead of waiting for the RevenueCat webhook.
// Only ever syncs the signed-in user's own record.
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  try {
    const status = await syncRevenueCatSubscriber(user.id);
    return NextResponse.json({ status });
  } catch (err) {
    console.error("IAP sync failed:", err);
    return NextResponse.json({ error: "Couldn't confirm your purchase. Try Restore Purchases." }, { status: 502 });
  }
}
