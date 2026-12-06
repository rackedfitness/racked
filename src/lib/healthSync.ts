import { Capacitor } from "@capacitor/core";
import { Health } from "@flomentumsolutions/capacitor-health-extended";

const MAX_HEALTH_WORKOUT_MS = 4 * 60 * 60 * 1000;

// Syncs a finished workout to Apple Health (iOS) / Health Connect (Android)
// when running inside the native Capacitor app. No-op on the web — this same
// code serves the Vercel-hosted site directly, where there's no health store
// to write to. Never throws: a sync failure shouldn't block or error out an
// otherwise-successful workout save.
export async function syncWorkoutToHealth({
  startedAt,
  finishedAt,
  caloriesBurned,
}: {
  startedAt: string;
  finishedAt: string;
  caloriesBurned: number;
}) {
  if (!Capacitor.isNativePlatform()) return;

  // A draft resumed hours or days later would otherwise be written to Health
  // as one enormous strength session. Apple forbids writing inaccurate data
  // to HealthKit (guideline 5.1.3(ii)), so skip anything implausibly long.
  const durationMs = new Date(finishedAt).getTime() - new Date(startedAt).getTime();
  if (!(durationMs > 0) || durationMs > MAX_HEALTH_WORKOUT_MS) return;

  try {
    await Health.requestHealthPermissions({
      permissions: ["WRITE_WORKOUTS", "WRITE_ACTIVE_CALORIES"],
    });
    await Health.saveWorkout({
      activityType: "strength-training",
      startDate: startedAt,
      endDate: finishedAt,
      calories: caloriesBurned > 0 ? caloriesBurned : undefined,
    });
  } catch (err) {
    console.warn("Health sync failed:", err);
  }
}
