import { createClient, getMyPrivateProfile } from "@/lib/supabase/server";
import { updateProfile } from "@/app/settings/actions";
import AvatarUpload from "@/components/AvatarUpload";
import AccentPicker from "@/components/AccentPicker";
import PinSettings from "@/components/PinSettings";
import ExportDataButton from "@/components/ExportDataButton";
import DeleteDataButton from "@/components/DeleteDataButton";
import DeleteAccountButton from "@/components/DeleteAccountButton";
import { workoutVolume, formatVolume, type WorkoutLite } from "@/lib/stats";
import Link from "next/link";
import { logout } from "@/app/auth/actions";
import { ArrowLeftIcon } from "@/components/UIIcons";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error: formError } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, privateProfile] = await Promise.all([
    supabase.from("profiles").select("display_name, username, avatar_url, weight_unit, is_private").eq("id", user!.id).single(),
    getMyPrivateProfile(),
  ]);

  const { data: rawWorkouts } = await supabase
    .from("workouts")
    .select("id, started_at, finished_at, workout_exercises(exercise_id, workout_sets(weight, reps, is_warmup))")
    .eq("user_id", user!.id)
    .not("finished_at", "is", null);

  const workouts = (rawWorkouts ?? []) as unknown as WorkoutLite[];
  const totalVolume = workouts.reduce((sum, w) => sum + workoutVolume(w), 0);

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 px-4 py-6">
      <div className="flex items-center gap-3">
        <Link href={`/profile/${profile?.username}`} className="text-muted">
          <ArrowLeftIcon size={20} />
        </Link>
        <h1 className="text-xl font-bold">Settings</h1>
      </div>

      <Link
        href="/premium"
        className="glow-accent flex items-center justify-between rounded-lg border border-accent bg-accent/10 p-4"
      >
        <span className="font-semibold text-accent">✦ Racked Premium</span>
        <span className="text-sm text-muted">Manage →</span>
      </Link>

      <AvatarUpload
        userId={user!.id}
        avatarUrl={profile?.avatar_url ?? null}
        name={profile?.display_name ?? profile?.username ?? "?"}
      />

      {formError && (
        <p className="rounded-md border border-red-900 bg-red-950/40 p-3 text-sm text-red-400">{formError}</p>
      )}

      <form action={updateProfile} className="flex flex-col gap-3 rounded-lg border border-card-border bg-card p-4">
        <label className="text-sm">
          <span className="mb-1 block text-muted">Display name</span>
          <input
            name="displayName"
            maxLength={50}
            defaultValue={profile?.display_name ?? ""}
            className="w-full rounded-md border border-card-border bg-background px-3 py-2 text-sm text-foreground"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-muted">Email</span>
          <input
            name="email"
            type="email"
            defaultValue={user?.email ?? ""}
            className="w-full rounded-md border border-card-border bg-background px-3 py-2 text-sm text-foreground"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">
            <span className="mb-1 block text-muted">Sex</span>
            <select
              name="sex"
              defaultValue={privateProfile.sex ?? ""}
              className="w-full rounded-md border border-card-border bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="">—</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-muted">Age</span>
            <input
              name="age"
              type="number"
              min={1}
              max={119}
              defaultValue={privateProfile.age ?? ""}
              className="tnum w-full rounded-md border border-card-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </label>
        </div>
        <p className="text-xs text-muted">
          Sex and age are used to calculate your strength rank for major lifts.
        </p>
        <label className="text-sm">
          <span className="mb-1 block text-muted">Weight unit</span>
          <select
            name="weightUnit"
            defaultValue={profile?.weight_unit ?? "kg"}
            className="w-full rounded-md border border-card-border bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="kg">Kilograms (kg)</option>
            <option value="lbs">Pounds (lbs)</option>
          </select>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="isPrivate"
            defaultChecked={profile?.is_private ?? false}
            className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
          />
          <span>
            <span className="block font-medium">Private account</span>
            <span className="block text-xs text-muted">
              People have to request to follow you, and only approved followers see your workouts, plans, and
              who you follow. Switching back to public approves any pending requests.
            </span>
          </span>
        </label>
        <button
          type="submit"
          className="self-start rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-ink"
        >
          Save changes
        </button>
      </form>

      <div>
        <h2 className="mb-2 flex items-center gap-1 text-sm font-semibold uppercase tracking-wide text-muted">
          🛠 Tools
        </h2>
        <Link
          href="/tools/plate-calculator"
          className="flex items-center justify-between rounded-lg border border-card-border bg-card p-4 text-sm"
        >
          <span>Plate calculator</span>
          <span className="text-muted">→</span>
        </Link>
      </div>

      <div>
        <h2 className="mb-2 flex items-center gap-1 text-sm font-semibold uppercase tracking-wide text-muted">
          🔒 Security
        </h2>
        <PinSettings />
      </div>

      <div>
        <h2 className="mb-2 flex items-center gap-1 text-sm font-semibold uppercase tracking-wide text-muted">
          🎨 Appearance
        </h2>
        <div className="rounded-lg border border-card-border bg-card p-4">
          <p className="mb-2 text-sm text-muted">Accent color</p>
          <AccentPicker />
        </div>
      </div>

      <div>
        <h2 className="mb-2 flex items-center gap-1 text-sm font-semibold uppercase tracking-wide text-muted">
          🗄 Your data
        </h2>
        <div className="flex flex-col gap-3 rounded-lg border border-card-border bg-card p-4">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="tnum text-xl">{workouts.length}</p>
              <p className="text-xs text-muted">Workouts logged</p>
            </div>
            <div>
              <p className="tnum text-xl">{formatVolume(totalVolume, (profile?.weight_unit as "kg" | "lbs" | undefined) ?? "kg")}</p>
              <p className="text-xs text-muted">Total volume</p>
            </div>
          </div>
          <ExportDataButton />
          <Link href="/settings/import" className="text-center text-sm text-accent underline">
            Import from Strong / Hevy (CSV)
          </Link>
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-red-400">
          ⚠ Danger zone
        </h2>
        <div className="flex flex-col gap-3 rounded-lg border border-red-950 bg-card p-4">
          <div>
            <p className="mb-2 text-sm text-muted">Clear your workout history but keep your account and login.</p>
            <DeleteDataButton />
          </div>
          <div className="border-t border-red-950 pt-3">
            <p className="mb-2 text-sm text-muted">Permanently delete your account — this cancels any active subscription too.</p>
            <DeleteAccountButton />
          </div>
        </div>
      </div>

      {privateProfile.isAdmin && (
        <Link
          href="/admin"
          className="flex items-center justify-between rounded-lg border border-card-border bg-card p-4 text-sm"
        >
          <span>🛡 Admin — report review</span>
          <span className="text-muted">→</span>
        </Link>
      )}

      <form action={logout}>
        <button type="submit" className="text-sm text-muted underline">
          Log out
        </button>
      </form>

      <div className="flex justify-center gap-4 text-xs text-muted">
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        <Link href="/terms" className="underline">
          Terms of Service
        </Link>
        <Link href="/cookies" className="underline">
          Cookie Policy
        </Link>
        <Link href="/support" className="underline">
          Contact support
        </Link>
      </div>
    </div>
  );
}
