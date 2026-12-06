"use client";

import { useState } from "react";

export default function PremiumActionButton({
  mode,
  label,
  className,
}: {
  mode: "checkout" | "portal";
  label: string;
  className: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      // Stripe is web-only: inside the native app, purchases go through the
      // App Store / Google Play (PremiumPurchasePanel never renders this
      // button there). This is a last-resort guard, and deliberately doesn't
      // point users anywhere else to buy — Apple forbids that (3.1.1(a)).
      const { Capacitor } = await import("@capacitor/core");
      if (Capacitor.isNativePlatform()) {
        setError("This option isn't available in the app.");
        setLoading(false);
        return;
      }

      const res = await fetch(`/api/stripe/${mode}`, { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error ?? "Something went wrong");
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={handleClick} disabled={loading} className={className}>
        {loading ? "Redirecting..." : label}
      </button>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
}
