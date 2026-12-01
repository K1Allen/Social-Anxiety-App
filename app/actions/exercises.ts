"use server";

import { createClient } from "@/lib/supabase/server";
import { generateText } from "@/lib/ai/gemini";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

type Exercise = {
  title: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
};

export async function generateExercises() {
  try {
    const supabase = await createClient();

    // Get the logged in user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      throw new Error("User is not authenticated.");
    }

    // Retrieve questionnaire responses
    const { data: questionnaire, error } = await supabase
      .from("questionnaire_responses")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error || !questionnaire) {
      throw new Error("Unable to retrieve questionnaire.");
    }

    // Build prompt for Gemini
    const prompt = `
You are an AI assistant that specializes in helping people with social anxiety.

Based on the user's questionnaire, generate exactly FIVE gradual exposure exercises.

The exercises should progress from easiest to hardest.

The exercises should be encouraging, realistic, and achievable.

Each description should be 2-3 sentences long and include:
- the concrete action to take
- why the step matters
- a simple success marker so the user knows when they are done

User Profile

Anxiety Level:
${questionnaire.anxiety_level}

Primary Anxiety Triggers:
${questionnaire.anxiety_triggers.join(", ")}

Situations They Avoid:
${questionnaire.social_situations_avoided.join(", ")}

Relationship Health:
${questionnaire.relationship_health}

Goals:
${questionnaire.goals.join(", ")}

Return ONLY valid JSON.

Example:

[
  {
    "title": "Say Hello",
    "description": "Say hello to one cashier today and keep the interaction short. The goal is to practice starting a low-stakes social moment. Success looks like completing the greeting, not sounding perfect.",
    "difficulty": "Beginner"
  },
  {
    "title": "Ask One Question",
    "description": "Ask one follow-up question during a conversation and stay with the answer for one extra sentence. This helps you practice staying present instead of rushing to escape. Count it as a win if you ask the question and listen to the response.",
    "difficulty": "Beginner"
  }
]
`;

    // Call Gemini
    const text = await generateText(prompt);

    let generatedExercises: Exercise[];

    try {
      generatedExercises = JSON.parse(text);
    } catch {
      console.error("Invalid JSON from Gemini:", text);
      throw new Error("Gemini returned invalid JSON.");
    }

    // Optional: remove any previously generated exercises
    const { error: deleteError } = await supabase
      .from("exercises")
      .delete()
      .eq("user_id", user.id);

    if (deleteError) {
      throw new Error(deleteError.message);
    }

    // Insert newly generated exercises
    const rows = generatedExercises.map((exercise) => ({
      user_id: user.id,
      title: exercise.title,
      description: exercise.description,
      difficulty: exercise.difficulty,
      completed: false,
    }));

    const { error: insertError } = await supabase.from("exercises").insert(rows);

    if (insertError) {
      throw new Error(insertError.message);
    }

    revalidatePath("/exercises");
    revalidatePath("/dashboard");

    redirect("/exercises");
  } catch (err) {
    // If Next's `redirect()` threw its special control-flow exception, rethrow
    // it so the framework can handle the redirect instead of treating it as
    // an application error.
    try {
      const maybeDigest = (err as any)?.digest ?? (err as any)?.message;
      if (typeof maybeDigest === "string" && maybeDigest.includes("NEXT_REDIRECT")) {
        throw err;
      }
    } catch (rethrowErr) {
      throw rethrowErr;
    }

    // Log the real error for debugging and redirect the user back to the
    // exercises page to keep the UX smooth.
    console.error("generateExercises failed:", err);

    try {
      revalidatePath("/exercises");
      revalidatePath("/dashboard");
    } catch {}

    redirect("/exercises");
  }
}

export async function markExerciseComplete(formData: FormData) {
  const supabase = await createClient();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    throw new Error("Missing exercise id.");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User is not authenticated.");
  }

  const { error } = await supabase
    .from("exercises")
    .update({ completed: true })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/exercises");
  revalidatePath("/dashboard");

  // Server actions used as form `action` must return `void`/`Promise<void>`.
  return;
}