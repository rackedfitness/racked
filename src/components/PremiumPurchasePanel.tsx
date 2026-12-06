"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PurchasesPackage } from "@revenuecat/purchases-capacitor";
import PremiumActionButton from "@/components/PremiumActionButton";
import {
  getNativePlatform,
  getPremiumPackage,
  openStoreSubscriptions,
  purchasePremium,
  restorePremium,
  type NativePlatform,
} from "@/lib/iap";

const WEB_PRICE = "$4.99";

const primaryClass =
  "glow-accent w-full rounded-md bg-accent px-3 py-2.5 text-sm font-bold uppercase tracking-wide text-accent-ink disabled:opacity-60";
const secondaryClass =
  "w-full rounded-md border border-card-border px-3 py-2.5 text-sm font-bold uppercase tracking-wide text-foreground disabled:opacity-60";

type Props = {
  userId: string;
  isPremium: boolean;
  status: string | null;
  // Where the existing subscription was bought: "web" (Stripe), "ios", "android".
  subscriptionPlatform: string | null;
  currentPeriodEnd: string | null;
};

// "P1W" / "P7D" style ISO periods from the store, or the plain unit fields.
function trialLabel(pkg: PurchasesPackage | null): string | null {
  const intro = pkg?.product.introPrice;
  if (!intro || intro.price !== 0) return null;
  const unit = intro.periodUnit.toLowerCase().replace(/s$/, "");
  const n = intro.periodNumberOfUnits;
  return `${n}-${unit} free trial`;
}

function periodLabel(pkg: PurchasesPackage | null): string {
  const p = pkg?.product.subscriptionPeriod;
  if (p === "P1Y") return "year";
  if (p === "P1W") return "week";
  return "month";
}

export default function PremiumPurchasePanel({ userId, isPremium, status, subscriptionPlatform, currentPeriodEnd }: Props) {
  // undefined = still detecting, null = plain website.
  const [native, setNative] = useState<NativePlatform | null | undefined>(undefined);
  const [pkg, setPkg] = useState<PurchasesPackage | null>(null);
  const [storeError, setStoreError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"buy" | "restore" | "manage" | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getNativePlatform().then(async (platform) => {
      if (cancelled) return;
      setNative(platform);
      if (!platform || isPremium) return;
      try {
        const found = await getPremiumPackage(userId);
        if (cancelled) return;
        if (found) setPkg(found);
        else setStoreError("Premium isn't available in this version of the app yet.");
      } catch (err) {
        if (!cancelled) setStoreError(err instanceof Error ? err.message : "Couldn't reach the store.");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [userId, isPremium]);

  async function run(kind: "buy" | "restore" | "manage", action: () => Promise<string | null>) {
    setBusy(kind);
    setMessage(null);
    try {
      const done = await action();
      if (done) setMessage(done);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(null);
    }
  }

  const storeName = native === "android" ? "Google Play" : "App Store";
  const accountName = native === "android" ? "Google Play account" : "Apple Account";

  const statusBox = isPremium ? (
    <div className="rounded-lg border border-accent bg-accent/10 p-4">
      <p className="font-semibold text-accent">You&rsquo;re on Premium{status === "trialing" ? " (free trial)" : ""}</p>
      {currentPeriodEnd && (
        <p className="mt-1 text-sm text-muted">
          {status === "trialing" ? "Trial ends" : "Renews"} {new Date(currentPeriodEnd).toLocaleDateString()}
        </p>
      )}
    </div>
  ) : null;

  const legalLinks = (
    <p className="text-center text-xs text-muted">
      <Link href="/terms" className="underline">
        Terms of Use
      </Link>{" "}
      ·{" "}
      <Link href="/privacy" className="underline">
        Privacy Policy
      </Link>
    </p>
  );

  if (native === undefined) {
    return statusBox ?? <div className="h-24 rounded-lg border border-card-border bg-card" aria-busy="true" />;
  }

  /* ---------- plain website: Stripe ---------- */
  if (native === null) {
    return (
      <div className="flex flex-col gap-3">
        {statusBox ?? (
          <div className="rounded-lg border border-accent bg-accent/10 p-4">
            <p className="font-semibold">{WEB_PRICE}/month — 7-day free trial</p>
          </div>
        )}
        {isPremium ? (
          subscriptionPlatform === "web" ? (
            <PremiumActionButton mode="portal" label="Manage subscription" className={secondaryClass} />
          ) : (
            <p className="text-center text-sm text-muted">
              Your subscription is billed by the app store you bought it from. Manage or cancel it in that store&rsquo;s
              subscription settings.
            </p>
          )
        ) : (
          <>
            <PremiumActionButton mode="checkout" label="Start free trial" className={primaryClass} />
            <p className="text-xs leading-relaxed text-muted">
              Free for 7 days, then {WEB_PRICE}/month. Your subscription renews automatically every month until you
              cancel. Cancel any time in Settings → Manage subscription; cancel before the trial ends and you won&rsquo;t
              be charged.
            </p>
          </>
        )}
        {legalLinks}
      </div>
    );
  }

  /* ---------- mobile app: App Store / Google Play ---------- */
  const trial = trialLabel(pkg);
  const period = periodLabel(pkg);
  const price = pkg?.product.priceString;

  return (
    <div className="flex flex-col gap-3">
      {statusBox ?? (
        <div className="rounded-lg border border-accent bg-accent/10 p-4">
          <p className="font-semibold">
            {price ? `${price}/${period}` : "Racked Premium"}
            {trial ? ` — ${trial}` : ""}
          </p>
        </div>
      )}

      {isPremium ? (
        subscriptionPlatform === "web" ? (
          <p className="text-center text-sm text-muted">
            Your subscription was started outside the app. Manage or cancel it from the account you subscribed with.
          </p>
        ) : (
          <button
            type="button"
            disabled={busy !== null}
            className={secondaryClass}
            onClick={() =>
              run("manage", async () => {
                await openStoreSubscriptions(userId);
                return null;
              })
            }
          >
            {busy === "manage" ? "Opening..." : "Manage subscription"}
          </button>
        )
      ) : (
        <>
          <button
            type="button"
            disabled={busy !== null || !pkg}
            className={primaryClass}
            onClick={() =>
              run("buy", async () => {
                if (!pkg) return null;
                const bought = await purchasePremium(userId, pkg);
                if (!bought) return null;
                window.location.reload();
                return null;
              })
            }
          >
            {busy === "buy" ? "Processing..." : trial ? "Start free trial" : "Subscribe"}
          </button>
          {storeError && <p className="text-sm text-red-400">{storeError}</p>}
          {price && (
            <p className="text-xs leading-relaxed text-muted">
              {trial ? `${trial[0].toUpperCase()}${trial.slice(1)}, then ${price}/${period}. ` : `${price}/${period}. `}
              Payment is charged to your {accountName} when you confirm the purchase
              {trial ? " (after the trial ends)" : ""}. The subscription renews automatically unless you cancel at least
              24 hours before the end of the current period. Manage or cancel any time in your {storeName} subscription
              settings.
            </p>
          )}
        </>
      )}

      <button
        type="button"
        disabled={busy !== null}
        className="text-sm text-muted underline disabled:opacity-60"
        onClick={() =>
          run("restore", async () => {
            await restorePremium(userId);
            window.location.reload();
            return "Purchases restored.";
          })
        }
      >
        {busy === "restore" ? "Restoring..." : "Restore purchases"}
      </button>
      {message && <p className="text-center text-sm text-muted">{message}</p>}
      {legalLinks}
    </div>
  );
}
