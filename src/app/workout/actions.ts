"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { cleanText } from "@/lib/contentFilter";
import { computeBestEverMap, workoutBestSetPerExercise, type WorkoutLite } from "@/lib/stats";

export type SetInput = {
  weight: number | null;
  reps: number | null;
  distanceKm: number | null;
  durationSeconds: number | null;
  isWarmup: boolean;
  completed: boolean;
};

export type ExerciseInput = {
  exerciseId: string;
  notes?: string | null;
  sets: SetInput[];
};

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

// Shared by saveTemplate (the standalone "build a plan" flow) and saveWorkout's
// "also save as a plan" option — inserts the template + its exercises without
// redirecting, so callers can decide what happens next.
async function createTemplateRows(
  supabase: SupabaseServerClient,
  userId: string,
  input: { name: string; exercises: { exerciseId: string; targetSets: number; targetReps: number | null }[] }
) {
  const usable = input.exercises.filter((e) => e.targetSets > 0);
  if (usable.length === 0) return;

  const { data: template, error: templateError } = await supabase
    .from("workout_templates")
    .insert({ user_id: userId, name: cleanText(input.name) || "Plan" })
    .select("id")
    .single();

  if (templateError || !template) {
    throw new Error(templateError?.message ?? "Failed to save plan");
  }

  const payload = usable.map((e, i) => ({
    template_id: template.id,
    exercise_id: e.exerciseId,
    order_index: i,
    target_sets: e.targetSets,
    target_reps: e.targetReps,
  }));

  const { error: exercisesError } = await supabase.from("workout_template_exercises").insert(payload);
  if (exercisesError) throw new Error(exercisesError.message);
}

export async function saveWorkout(input: {
  title: string;
  notes?: string | null;
  exercises: ExerciseInput[];
  isPublic?: boolean;
  photoUrl?: string | null;
  startedAt: string;
  gym?: { name: string; address: string | null; placeId: string | null } | null;
  alsoSaveAsPlan?: { name: string } | null;
  planSwaps?: { templateExerciseId: string; newExerciseId: string }[];
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const usableExercises = input.exercises
    .filter((e) => e.sets.length > 0)
    .map((e) => ({ ...e, notes: cleanText(e.notes) }));
  if (usableExercises.length === 0) {
    throw new Error("Add at least one set before finishing the workout.");
  }
  // Filter objectionable words out of anything others can see.
  input = {
    ...input,
    title: cleanText(input.title),
    notes: cleanText(input.notes),
    alsoSaveAsPlan: input.alsoSaveAsPlan ? { name: cleanText(input.alsoSaveAsPlan.name) } : input.alsoSaveAsPlan,
  };
  const basePayload = {
    user_id: user.id,
    title: input.title || "Workout",
    notes: input.notes || null,
    photo_url: input.photoUrl || null,
    is_public: input.isPublic ?? true,
    started_at: input.startedAt,
    finished_at: new Date().toISOString(),
  };

  let { data: workout, error: workoutError } = await supabase
    .from("workouts")
    .insert({
      ...basePayload,
      gym_name: input.gym?.name || null,
      gym_address: input.gym?.address || null,
      gym_place_id: input.gym?.placeId || null,
    })
    .select("id")
    .single();

  // The gym_* columns need a migration that may not have been run yet — an
  // optional tag shouldn't be able to take down the core save, so drop it
  // and retry rather than failing the whole workout.
  if (workoutError && /gym_(name|address|place_id)/.test(workoutError.message)) {
    ({ data: workout, error: workoutError } = await supabase
      .from("workouts")
      .insert(basePayload)
      .select("id")
      .single());
  }

  if (workoutError || !workout) {
    throw new Error(workoutError?.message ?? "Failed to create workout");
  }

  for (let i = 0; i < usableExercises.length; i++) {
    const ex = usableExercises[i];

    const { data: workoutExercise, error: weError } = await supabase
      .from("workout_exercises")
      .insert({
        workout_id: workout.id,
        exercise_id: ex.exerciseId,
        order_index: i,
        notes: ex.notes || null,
      })
      .select("id")
      .single();

    if (weError || !workoutExercise) {
      throw new Error(weError?.message ?? "Failed to save exercise");
    }

    const setsPayload = ex.sets.map((s, idx) => ({
      workout_exercise_id: workoutExercise.id,
      set_index: idx,
      weight: s.weight,
      reps: s.reps,
      distance_km: s.distanceKm,
      duration_seconds: s.durationSeconds,
      is_warmup: s.isWarmup,
      completed: s.completed,
    }));

    const { error: setsError } = await supabase.from("workout_sets").insert(setsPayload);
    if (setsError) throw new Error(setsError.message);
  }

  // Computed once here and stored, instead of recomputed from this user's
  // entire workout history on every future read (the Feed used to do this
  // per unique author, per page view). Prior history is fetched fresh
  // (excluding the workout we just inserted) rather than reusing anything
  // above, since it must reflect every workout that came before this one.
  {
    const { data: priorWorkoutsRaw } = await supabase
      .from("workouts")
      .select("id, title, started_at, finished_at, workout_exercises(exercise_id, workout_sets(weight, reps, is_warmup))")
      .eq("user_id", user.id)
      .not("finished_at", "is", null)
      .neq("id", workout.id);

    const bestEver = computeBestEverMap((priorWorkoutsRaw ?? []) as unknown as WorkoutLite[]);
    const currentBest = workoutBestSetPerExercise({
      id: workout.id,
      title: basePayload.title,
      started_at: basePayload.started_at,
      finished_at: basePayload.finished_at,
      workout_exercises: usableExercises.map((e) => ({
        exercise_id: e.exerciseId,
        workout_sets: e.sets.map((s) => ({ weight: s.weight, reps: s.reps, is_warmup: s.isWarmup })),
      })),
    });

    let prCount = 0;
    for (const [exerciseId, best] of currentBest) {
      if (best.est1RM > (bestEver[exerciseId] ?? 0)) prCount++;
    }

    await supabase.from("workouts").update({ pr_count: prCount }).eq("id", workout.id);
  }

  if (input.alsoSaveAsPlan) {
    await createTemplateRows(supabase, user.id, {
      name: input.alsoSaveAsPlan.name,
      exercises: usableExercises.map((e) => ({
        exerciseId: e.exerciseId,
        targetSets: e.sets.length,
        targetReps: e.sets.find((s) => s.reps)?.reps ?? null,
      })),
    });
    revalidatePath("/workouts");
  }

  for (const swap of input.planSwaps ?? []) {
    const { error: swapError } = await supabase
      .from("workout_template_exercises")
      .update({ exercise_id: swap.newExerciseId })
      .eq("id", swap.templateExerciseId);
    if (swapError) throw new Error(swapError.message);
  }
  if (input.planSwaps && input.planSwaps.length > 0) {
    revalidatePath("/workouts");
  }

  revalidatePath("/");
  revalidatePath("/feed");
  revalidatePath("/history");
  revalidatePath("/profile/[username]", "page");
  redirect(`/workout/${workout.id}`);
}

export async function saveTemplate(input: {
  name: string;
  exercises: { exerciseId: string; targetSets: number; targetReps: number | null }[];
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if (input.exercises.filter((e) => e.targetSets > 0).length === 0) {
    throw new Error("Add at least one exercise before saving the plan.");
  }

  await createTemplateRows(supabase, user.id, input);

  revalidatePath("/workouts");
  redirect("/workouts");
}

export async function renameTemplate(templateId: string, name: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const trimmed = cleanText(name.trim());
  if (!trimmed) throw new Error("Plan name can't be empty.");

  const { error } = await supabase
    .from("workout_templates")
    .update({ name: trimmed })
    .eq("id", templateId)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);

  revalidatePath("/workouts");
}

export async function setTemplateVisibility(templateId: string, isPublic: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("workout_templates")
    .update({ is_public: isPublic })
    .eq("id", templateId)
    .eq("user_id", user.id);

  revalidatePath("/workouts");
}

// Copies someone else's public plan (or your own) into a brand-new template
// you own — reuses the same insert helper saveTemplate/saveWorkout use, so
// the copy behaves identically to one built by hand.
export async function copyTemplate(templateId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // RLS already restricts this select to the caller's own templates or
  // public ones, but the ownership check is added explicitly here too
  // (defense in depth, matching renameTemplate/setTemplateVisibility below)
  // rather than relying solely on RLS for something this consequential.
  const { data: template } = await supabase
    .from("workout_templates")
    .select("name, user_id, is_public")
    .eq("id", templateId)
    .single();

  if (!template || (template.user_id !== user.id && !template.is_public)) {
    throw new Error("Plan not found.");
  }

  const { data: templateExercises } = await supabase
    .from("workout_template_exercises")
    .select("exercise_id, target_sets, target_reps")
    .eq("template_id", templateId)
    .order("order_index");

  await createTemplateRows(supabase, user.id, {
    name: template.name,
    exercises: (templateExercises ?? []).map((te) => ({
      exerciseId: te.exercise_id,
      targetSets: te.target_sets,
      targetReps: te.target_reps,
    })),
  });

  revalidatePath("/workouts");
  redirect("/workouts");
}
