import Link from "next/link";
import { ArrowLeftIcon } from "@/components/UIIcons";
import { SupportEmail } from "@/components/SupportEmail";

export const metadata = { title: "Support — Racked" };

export default function SupportPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-4 py-6">
      <div className="flex items-center gap-3">
        <Link href="/" className="text-muted">
          <ArrowLeftIcon size={20} />
        </Link>
        <h1 className="text-xl font-bold">Support</h1>
      </div>

      <div className="flex flex-col gap-4 text-sm leading-relaxed">
        <section className="rounded-xl border border-card-border bg-card p-4">
          <h2 className="mb-1 font-semibold text-foreground">Contact us</h2>
          <p className="text-muted">
            Email <SupportEmail className="text-accent underline" /> with any question, bug or billing problem.
            We aim to reply within 2 business days. Reports of abusive content are reviewed within 24 hours.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Common questions</h2>
          <ul className="flex flex-col gap-3 text-muted">
            <li>
              <span className="text-foreground">How do I cancel Racked Premium?</span> If you subscribed in the app,
              cancel in your app store&rsquo;s subscription settings (on iPhone: Settings → your name →
              Subscriptions). If you subscribed on the web, use Settings → Manage subscription.
            </li>
            <li>
              <span className="text-foreground">I paid but Premium isn&rsquo;t active.</span> Open the Premium
              screen and tap Restore purchases. If that doesn&rsquo;t fix it, email us.
            </li>
            <li>
              <span className="text-foreground">How do I report or block someone?</span> Use the Report button on
              the post, comment, review or profile, or Block on their profile.
            </li>
            <li>
              <span className="text-foreground">How do I delete my account?</span> Settings → Delete my account.
              This permanently deletes your account and all of its data.
            </li>
          </ul>
        </section>

        <div className="flex gap-4 text-xs text-muted">
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
          <Link href="/terms" className="underline">
            Terms of Service
          </Link>
        </div>
      </div>
    </div>
  );
}
