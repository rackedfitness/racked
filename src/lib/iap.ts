"use client";

// Native in-app purchases (Apple App Store / Google Play) via RevenueCat.
// Apple and Google require digital subscriptions bought inside the native
// app to go through their own billing — Stripe is web-only. RevenueCat wraps
// StoreKit / Play Billing and tells our server (see /api/iap/sync and
// /api/revenuecat/webhook) who is subscribed, keyed by our Supabase user id.
//
// Everything here is a no-op on the plain website, and every import of the
// native plugin is dynamic so the web bundle never loads it.

import type { PurchasesPackage } from "@revenuecat/purchases-capacitor";

export type NativePlatform = "ios" | "android";

async function capacitor() {
  const { Capacitor } = await import("@capacitor/core");
  return Capacitor;
}

export async function getNativePlatform(): Promise<NativePlatform | null> {
  const Capacitor = await capacitor();
  if (!Capacitor.isNativePlatform()) return null;
  const platform = Capacitor.getPlatform();
  return platform === "ios" || platform === "android" ? platform : null;
}

function apiKeyFor(platform: NativePlatform): string | undefined {
  return platform === "ios"
    ? process.env.NEXT_PUBLIC_REVENUECAT_IOS_KEY
    : process.env.NEXT_PUBLIC_REVENUECAT_ANDROID_KEY;
}

let configuredFor: string | null = null;

// Configures RevenueCat once per signed-in user. Purchases are tied to the
// Supabase user id so the server can match them to the right account.
async function purchases(userId: string) {
  const platform = await getNativePlatform();
  if (!platform) throw new Error("In-app purchases are only available in the mobile app.");
  const apiKey = apiKeyFor(platform);
  if (!apiKey) throw new Error("Purchases aren't available in this version of the app yet.");

  const { Purchases } = await import("@revenuecat/purchases-capacitor");
  if (configuredFor === null) {
    await Purchases.configure({ apiKey, appUserID: userId });
    configuredFor = userId;
  } else if (configuredFor !== userId) {
    await Purchases.logIn({ appUserID: userId });
    configuredFor = userId;
  }
  return Purchases;
}

export async function getPremiumPackage(userId: string): Promise<PurchasesPackage | null> {
  const Purchases = await purchases(userId);
  const offerings = await Purchases.getOfferings();
  return offerings.current?.availablePackages[0] ?? null;
}

function isUserCancelled(err: unknown): boolean {
  const e = err as { code?: string | number; userCancelled?: boolean | null } | null;
  return e?.userCancelled === true || String(e?.code) === "1";
}

// Tells our server to re-read the subscriber from RevenueCat right away, so
// Premium unlocks without waiting for the webhook to arrive.
async function syncWithServer() {
  const res = await fetch("/api/iap/sync", { method: "POST" });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "Couldn't confirm your purchase. Try Restore Purchases.");
  }
}

// Returns false if the user backed out of the store sheet.
export async function purchasePremium(userId: string, aPackage: PurchasesPackage): Promise<boolean> {
  const Purchases = await purchases(userId);
  try {
    await Purchases.purchasePackage({ aPackage });
  } catch (err) {
    if (isUserCancelled(err)) return false;
    throw err;
  }
  await syncWithServer();
  return true;
}

export async function restorePremium(userId: string) {
  const Purchases = await purchases(userId);
  await Purchases.restorePurchases();
  await syncWithServer();
}

// Opens the store's own subscription management (where users cancel).
export async function openStoreSubscriptions(userId: string) {
  const platform = await getNativePlatform();
  let url: string | null = null;
  try {
    const Purchases = await purchases(userId);
    const { customerInfo } = await Purchases.getCustomerInfo();
    url = customerInfo.managementURL;
  } catch {
    // Fall back to the store's generic page below.
  }
  window.location.href =
    url ??
    (platform === "android"
      ? "https://play.google.com/store/account/subscriptions"
      : "https://apps.apple.com/account/subscriptions");
}
