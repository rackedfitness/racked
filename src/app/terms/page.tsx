import Link from "next/link";
import { ArrowLeftIcon } from "@/components/UIIcons";
import { SupportEmail } from "@/components/SupportEmail";

export const metadata = { title: "Terms of Service — Racked" };

export default function TermsPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-4 py-6">
      <div className="flex items-center gap-3">
        <Link href="/" className="text-muted">
          <ArrowLeftIcon size={20} />
        </Link>
        <h1 className="text-xl font-bold">Terms of Service</h1>
      </div>

      <p className="text-sm text-muted">Effective date: September 10, 2026</p>

      <div className="flex flex-col gap-4 text-sm leading-relaxed">
        <section>
          <h2 className="mb-1 font-semibold text-foreground">1. Who we are</h2>
          <p className="text-muted">
            Racked is operated by [add your business/legal name here], [add your business address here]. You can
            reach us at <SupportEmail />.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">2. Acceptance</h2>
          <p className="text-muted">By creating an account or using Racked, you agree to these terms.</p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">3. The service</h2>
          <p className="text-muted">
            Racked lets you log workouts, track your progress, and optionally share activity with other users. Some
            features (AI-generated workouts, expanded rankings, and other Premium features) require a paid
            subscription.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">4. Accounts</h2>
          <p className="text-muted">
            You&rsquo;re responsible for your account and anything that happens under it. You agree to provide
            accurate information and to meet the minimum age requirement described in our Privacy Policy.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">5. User content &amp; conduct</h2>
          <p className="mb-1 text-muted">
            You keep ownership of what you post (workout notes, photos, comments). By posting public content, you
            grant us a license to display it within the app to other users. You agree not to:
          </p>
          <ul className="list-disc pl-5 text-muted">
            <li>Post illegal, abusive, harassing, or hateful content</li>
            <li>Impersonate another person</li>
            <li>Spam, harass, or abuse other users</li>
            <li>Attempt to scrape, abuse, or overload the service</li>
          </ul>
          <p className="mt-1 text-muted">
            Racked has zero tolerance for objectionable content or abusive users. Objectionable language is filtered
            automatically, and you can report any post, comment, review or profile and block any user. We review
            reports within 24 hours and remove content, or suspend or terminate accounts, that violate these terms.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">6. Premium subscription</h2>
          <ul className="list-disc pl-5 text-muted">
            <li>Racked Premium is a recurring subscription billed through our payment processor (or, where applicable, through the app store you downloaded Racked from)</li>
            <li>Subscriptions renew automatically until canceled</li>
            <li>
              You can cancel any time from Settings → Manage subscription, or, if you subscribed through an app store, in
              that store&rsquo;s subscription settings (at least 24 hours before the period ends to avoid the next charge);
              you&rsquo;ll keep access until the end of the current billing period
            </li>
            <li>
              Payments are non-refundable except where required by law. If you&rsquo;re charged in error (e.g. a
              billing glitch or a cancellation that didn&rsquo;t take effect), contact us at <SupportEmail /> and we&rsquo;ll review it. Purchases made through an app store are refunded by that
              store under its own policies, not by us directly.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">7. Disclaimers</h2>
          <p className="text-muted">
            Racked is a fitness-tracking tool, not a medical or professional coaching service. Workout suggestions —
            including AI-generated ones — are not a substitute for professional medical or fitness advice. Talk to a
            qualified professional before starting any new exercise program, especially if you have a health
            condition. Strength ranks and estimated one-rep maxes are statistical estimates, not certified
            assessments.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">8. Limitation of liability</h2>
          <p className="text-muted">
            To the extent permitted by law, Racked is provided &ldquo;as is&rdquo; without warranties of any kind. We
            are not liable for injuries, damages, or losses resulting from your use of the app or any workout you
            perform.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">9. Termination</h2>
          <p className="text-muted">
            You may delete your account at any time from Settings. We may suspend or terminate accounts that violate
            these terms.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">10. Changes</h2>
          <p className="text-muted">
            We may update these terms from time to time. Continuing to use Racked after a change means you accept
            the update.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">11. Governing law</h2>
          <p className="text-muted">[Add your governing jurisdiction here]</p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Contact</h2>
          <p className="text-muted">Questions about these terms? Contact <SupportEmail />.</p>
        </section>
      </div>
    </div>
  );
}
