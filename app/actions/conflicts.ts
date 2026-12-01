
"use server";

import { createClient } from "@/lib/supabase/server";
import { generateText } from "@/lib/ai/gemini";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

type ConflictAnswers = {
  what_happened: string;
  feelings: string;
  perceived_cause: string;
  desired_outcome: string;
};

type Reflection = {
  reflection_summary: string;
  suggested_next_steps: string[];
};

// Generate and validate the AI reflection.
async function generateReflection(
  answers: ConflictAnswers
): Promise<Reflection> {
  const prompt = `
You are a supportive reflection assistant.

Help the user reflect on a disagreement.
Do not diagnose, assign blame, or assume another person's intentions.
Remain neutral, respectful, and non-judgmental.
Do not pressure the user to contact or confront anyone.
If the situation suggests danger or abuse, prioritize personal safety.

User's responses:

What happened:
${answers.what_happened}

How they felt:
${answers.feelings}

What they think caused it:
${answers.perceived_cause}

What outcome they want:
${answers.desired_outcome}

Generate:
1. A short reflection summary (2-4 sentences).
2. Exactly three practical and realistic next steps.

Return ONLY valid JSON in this format:

{
  "reflection_summary": "Your reflection here",
  "suggested_next_steps": [
    "First suggestion",
    "Second suggestion",
    "Third suggestion"
  ]
}
`;

  const text = await generateText(prompt);

  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  const reflection = JSON.parse(cleaned) as Reflection;

  if (
    typeof reflection.reflection_summary !== "string" ||
    !reflection.reflection_summary.trim() ||
    !Array.isArray(reflection.suggested_next_steps) ||
    reflection.suggested_next_steps.length !== 3 ||
    !reflection.suggested_next_steps.every(
      (step) => typeof step === "string" && step.trim().length > 0
    )
  ) {
    throw new Error("Invalid reflection response from Gemini.");
  }

  return reflection;
}

// Create a new conflict reflection.
export async function createConflict(formData: FormData) {
  const answers: ConflictAnswers = {
    what_happened: String(formData.get("what_happened") ?? "").trim(),
    feelings: String(formData.get("feelings") ?? "").trim(),
    perceived_cause: String(formData.get("perceived_cause") ?? "").trim(),
    desired_outcome: String(formData.get("desired_outcome") ?? "").trim(),
  };

  const values = Object.values(answers);

  if (values.some((value) => !value)) {
    redirect("/conflicts?error=missing-fields");
  }

  if (values.some((value) => value.length > 3000)) {
    redirect("/conflicts?error=too-long");
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Save the answers before calling Gemini.
  const { data: conflict, error: insertError } = await supabase
    .from("conflicts")
    .insert({
      user_id: user.id,
      ...answers,
      ai_status: "pending",
    })
    .select("id")
    .single();

  if (insertError || !conflict) {
    console.error("Conflict save failed:", insertError);
    redirect("/conflicts?error=save-failed");
  }

  let failed = false;

  try {
    const reflection = await generateReflection(answers);

    const { error: updateError } = await supabase
      .from("conflicts")
      .update({
        reflection_summary: reflection.reflection_summary,
        suggested_next_steps: reflection.suggested_next_steps,
        ai_status: "completed",
      })
      .eq("id", conflict.id)
      .eq("user_id", user.id);

    if (updateError) {
      throw new Error(updateError.message);
    }
  } catch (error) {
    console.error("Conflict reflection generation failed:", error);

    failed = true;

    const { error: statusError } = await supabase
      .from("conflicts")
      .update({ ai_status: "failed" })
      .eq("id", conflict.id)
      .eq("user_id", user.id);

    if (statusError) {
      console.error("Unable to update conflict status:", statusError);
    }
  }

  revalidatePath("/conflicts");
  revalidatePath("/dashboard");

  redirect(
    `/conflicts?id=${conflict.id}${failed ? "&ai=failed" : ""}`
  );
}

// Retry AI generation for an existing conflict entry.
export async function retryConflictReflection(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    redirect("/conflicts?error=missing-fields");
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Retrieve the existing entry belonging to this user.
  const { data: conflict, error } = await supabase
    .from("conflicts")
    .select(
      "id, what_happened, feelings, perceived_cause, desired_outcome"
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !conflict) {
    redirect("/conflicts");
  }

  const answers: ConflictAnswers = {
    what_happened: conflict.what_happened,
    feelings: conflict.feelings,
    perceived_cause: conflict.perceived_cause,
    desired_outcome: conflict.desired_outcome,
  };

  await supabase
    .from("conflicts")
    .update({ ai_status: "pending" })
    .eq("id", id)
    .eq("user_id", user.id);

  let failed = false;

  try {
    const reflection = await generateReflection(answers);

    const { error: updateError } = await supabase
      .from("conflicts")
      .update({
        reflection_summary: reflection.reflection_summary,
        suggested_next_steps: reflection.suggested_next_steps,
        ai_status: "completed",
      })
      .eq("id", id)
      .eq("user_id", user.id);

    if (updateError) {
      throw new Error(updateError.message);
    }
  } catch (error) {
    console.error("Conflict retry failed:", error);

    failed = true;

    await supabase
      .from("conflicts")
      .update({ ai_status: "failed" })
      .eq("id", id)
      .eq("user_id", user.id);
  }

  revalidatePath("/conflicts");
  revalidatePath("/dashboard");

  redirect(
    `/conflicts?id=${id}${failed ? "&ai=failed" : ""}`
  );
}
