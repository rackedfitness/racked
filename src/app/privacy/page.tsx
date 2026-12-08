import Link from "next/link";
import { ArrowLeftIcon } from "@/components/UIIcons";
import { SupportEmail } from "@/components/SupportEmail";

export const metadata = { title: "Privacy Policy — Racked" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-4 py-6">
      <div className="flex items-center gap-3">
        <Link href="/" className="text-muted">
          <ArrowLeftIcon size={20} />
        </Link>
        <h1 className="text-xl font-bold">Privacy Policy</h1>
      </div>

      <p className="text-sm text-muted">Effective date: September 10, 2026</p>

      <div className="flex flex-col gap-4 text-sm leading-relaxed">
        <p>
          Racked (&ldquo;we,&rdquo; &ldquo;us&rdquo;) provides a fitness-tracking app with optional social features.
          This policy explains what we collect, why, and what choices you have.
        </p>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Who we are</h2>
          <p className="text-muted">
            Racked is operated by [add your business/legal name here], [add your business address here]. You can
            reach us at <SupportEmail />.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Information we collect</h2>
          <ul className="list-disc pl-5 text-muted">
            <li>Account info: email, username, display name, avatar, and optionally sex/age (used only to calculate strength ranks)</li>
            <li>Workout data: exercises, sets, reps, weights, notes, and any photos you upload</li>
            <li>Body measurements you choose to log (e.g. bodyweight)</li>
            <li>Gym locations you tag on a workout (searched via a third-party places API)</li>
            <li>
              Your device&rsquo;s location, only when you tap &ldquo;Use my location&rdquo; on the gym search: it&rsquo;s sent to
              our places-search provider to rank nearby gyms and is not stored. You can always search by area name instead
            </li>
            <li>
              If you use the mobile app and turn on health sync, we write your workout duration and calories to your
              device&rsquo;s health app. The system permission prompt may also ask for read access to workouts and active
              energy; Racked never reads or uploads that data
            </li>
            <li>
              If you use the AI workout generator (Premium), the photo or equipment list you submit is sent to Anthropic
              (the Claude API) to generate the workout. Avoid including other people in photos
            </li>
            <li>Payment information if you subscribe to Premium — this is handled entirely by our payment processor; we never see or store your card details</li>
            <li>
              Basic technical/usage data (e.g. login session cookies) needed to operate the app — see our{" "}
              <Link href="/cookies" className="underline">
                Cookie Policy
              </Link>{" "}
              for the full list
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">How we use it</h2>
          <ul className="list-disc pl-5 text-muted">
            <li>To provide the core service — tracking workouts and computing your stats, ranks, and streaks</li>
            <li>To power social features (feed, likes, comments, follows) — anything you mark public is visible to other users</li>
            <li>To process payments and manage your subscription</li>
            <li>To generate AI workouts when you request one</li>
            <li>To notify you of activity on your account (likes, comments, follows)</li>
            <li>To maintain, secure, and improve the app</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Third parties we share data with</h2>
          <p className="text-muted">
            We use a small number of service providers to run Racked, and share only what each one needs:
          </p>
          <ul className="mt-1 list-disc pl-5 text-muted">
            <li>Supabase: database, sign-in and photo storage</li>
            <li>Vercel: app hosting</li>
            <li>Stripe: subscription payments</li>
            <li>Anthropic: the AI workout generator, only when you use it</li>
            <li>Foursquare and LocationIQ: gym and area search, only when you search</li>
            <li>OpenStreetMap: map tiles on the gym map (receives your IP address and the map area viewed)</li>
            <li>Your device&rsquo;s health app, only if you turn on health sync in the mobile app</li>
          </ul>
          <p className="mt-1 text-muted">
            We require these providers to protect your data to the same or an equal standard as this policy, and to use
            it only to provide their service to us. We do not sell your data.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Your choices</h2>
          <ul className="list-disc pl-5 text-muted">
            <li>Export your data at any time from Settings</li>
            <li>Clear your workout history while keeping your account, or permanently delete your account entirely (which also cancels any active subscription) — both from Settings</li>
            <li>Block or report other users</li>
            <li>
              Withdraw a permission at any time: location, camera, photos, notifications and health access can be turned
              off in your device&rsquo;s Settings app, and you can simply stop using the AI generator or gym location
              search
            </li>
            <li>Choose whether each workout is public or private</li>
            <li>
              Make your account private (new accounts start private), so people must request to follow you and only
              approved followers see your workouts, plans and connections
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Data retention</h2>
          <p className="text-muted">
            We keep your data for as long as your account is active. When you delete your account, your data is
            removed promptly, though it may briefly persist in routine backups before those cycle out.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Children&rsquo;s privacy</h2>
          <p className="text-muted">
            Racked is not intended for children under 13, and we do not knowingly collect data from children.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Security</h2>
          <p className="text-muted">
            We use industry-standard measures (encrypted connections, access-controlled databases) to protect your
            data, but no online service can guarantee absolute security.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Changes to this policy</h2>
          <p className="text-muted">
            If we make changes, we&rsquo;ll update the effective date above. Continuing to use Racked after a change
            means you accept the update.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-semibold text-foreground">Contact</h2>
          <p className="text-muted">Questions about this policy? Contact <SupportEmail />.</p>
        </section>
      </div>
    </div>
  );
}
