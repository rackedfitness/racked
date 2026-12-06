import { createServiceRoleClient } from "@/lib/supabase/serviceRole";
import { isPremiumStatus, type SubscriptionStatus } from "@/lib/subscription";

// Server-side source of truth for App Store / Google Play subscriptions.
// Rather than trusting anything the app or a webhook body claims, we always
// re-read the subscriber from RevenueCat's REST API with our secret key and
// write the result into the same `subscriptions` row Stripe uses.

const ENTITLEMENT = process.env.REVENUECAT_ENTITLEMENT_ID || "premium";

type RcSubscription = {
  expires_date: string | null;
  period_type?: "normal" | "trial" | "intro" | "prepaid";
  store?: string;
};

type RcSubscriber = {
  entitlements?: Record<string, { expires_date: string | null; product_identifier: string }>;
  subscriptions?: Record<string, RcSubscription>;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isAppUserId(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

async function fetchSubscriber(appUserId: string): Promise<RcSubscriber> {
  const secret = process.env.REVENUECAT_SECRET_KEY;
  if (!secret) throw new Error("In-app purchases aren't configured on the server.");

  const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`, {
    headers: { Authorization: `Bearer ${secret}`, Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`RevenueCat lookup failed (${res.status})`);
  const data = (await res.json()) as { subscriber?: RcSubscriber };
  return data.subscriber ?? {};
}

function platformForStore(store: string | undefined): "ios" | "android" | null {
  if (store === "app_store" || store === "mac_app_store") return "ios";
  if (store === "play_store") return "android";
  return null;
}

export async function syncRevenueCatSubscriber(userId: string): Promise<SubscriptionStatus> {
  const subscriber = await fetchSubscriber(userId);
  const entitlement = subscriber.entitlements?.[ENTITLEMENT];
  const supabase = createServiceRoleClient();

  const { data: existing } = await supabase
    .from("subscriptions")
    .select("status, platform")
    .eq("user_id", userId)
    .maybeSingle();

  // No store purchase on record: only touch the row if it was a store
  // subscription to begin with — never downgrade someone paying via Stripe.
  if (!entitlement) {
    if (existing && existing.platform !== "web" && isPremiumStatus(existing.status)) {
      await supabase
        .from("subscriptions")
        .update({ status: "canceled", updated_at: new Date().toISOString() })
        .eq("user_id", userId);
      return "canceled";
    }
    return (existing?.status as SubscriptionStatus | undefined) ?? "none";
  }

  const sub = subscriber.subscriptions?.[entitlement.product_identifier];
  const expires = entitlement.expires_date ? new Date(entitlement.expires_date) : null;
  const active = expires === null || expires.getTime() > Date.now();
  const status: SubscriptionStatus = !active ? "canceled" : sub?.period_type === "trial" ? "trialing" : "active";

  // An active web subscription wins over an expired store one.
  if (!active && existing?.platform === "web" && isPremiumStatus(existing.status)) {
    return existing.status as SubscriptionStatus;
  }

  await supabase.from("subscriptions").upsert({
    user_id: userId,
    status,
    platform: platformForStore(sub?.store) ?? "ios",
    current_period_end: expires ? expires.toISOString() : null,
    updated_at: new Date().toISOString(),
  });
  return status;
}
