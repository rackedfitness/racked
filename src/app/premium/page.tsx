import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSubscription, isPremiumStatus } from "@/lib/subscription";
import { ArrowLeftIcon } from "@/components/UIIcons";
import PremiumPurchasePanel from "@/components/PremiumPurchasePanel";

const FEATURES = [
  "Generate a custom workout from a photo of the equipment you have, or a typed list of machines",
  "AI-generated multi-week periodized training programs",
  "Full strength-standard rankings on every lift, not just the core few",
  "Monthly and all-time leaderboards",
  "Share recap cards without the Racked wordmark",
];

export default async function PremiumPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { checkout } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const subscription = await getSubscription(user!.id);
  const isPremium = isPremiumStatus(subscription?.status);

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-4 py-6">
      <div className="flex items-center gap-3">
        <Link href="/settings" className="text-muted">
          <ArrowLeftIcon size={20} />
        </Link>
        <h1 className="text-xl font-bold">Racked Premium</h1>
      </div>

      {checkout === "success" && (
        <div className="rounded-lg border border-accent/40 bg-accent/10 p-3 text-center text-sm text-accent">
          You&rsquo;re all set — welcome to Premium.
        </div>
      )}
      {checkout === "canceled" && (
        <div className="rounded-lg border border-card-border bg-card p-3 text-center text-sm text-muted">
          Checkout canceled — no charge was made.
        </div>
      )}

      <ul className="flex flex-col gap-2">
        {FEATURES.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm">
            <span className="mt-0.5 text-accent">✦</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>

      {/* Web checkout (Stripe) or the App Store / Google Play, picked on the device. */}
      <PremiumPurchasePanel
        userId={user!.id}
        isPremium={isPremium}
        status={subscription?.status ?? null}
        subscriptionPlatform={subscription?.platform ?? null}
        currentPeriodEnd={subscription?.current_period_end ?? null}
      />
    </div>
  );
}
