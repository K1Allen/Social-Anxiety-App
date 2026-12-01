
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

function readCheckbox(formData: FormData, fieldName: string) {
  return formData.get(fieldName) === "on";
}

function readTextArray(formData: FormData, fieldName: string) {
  return formData.getAll(fieldName);
}

async function upsertConsentSettings(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  storeResponses: boolean,
  useForPersonalization: boolean,
  allowMoodTracking: boolean
) {
  const { data: existingRow, error: lookupError } = await supabase
    .from("consent_settings")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (lookupError) {
    throw new Error(lookupError.message);
  }

  const payload = {
    user_id: userId,
    store_responses: storeResponses,
    use_for_personalization: useForPersonalization,
    allow_mood_tracking: allowMoodTracking,
  };

  if (existingRow) {
    const { error } = await supabase
      .from("consent_settings")
      .update(payload)
      .eq("id", existingRow.id);

    if (error) {
      throw new Error(error.message);
    }

    return;
  }

  const { error } = await supabase
    .from("consent_settings")
    .insert(payload);

  if (error) {
    throw new Error(error.message);
  }
}

async function upsertQuestionnaireResponses(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  payload: Record<string, unknown>
) {
  const { data: existingRow, error: lookupError } = await supabase
    .from("questionnaire_responses")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (lookupError) {
    throw new Error(lookupError.message);
  }

  const row = { user_id: userId, ...payload };

  if (existingRow) {
    const { error } = await supabase
      .from("questionnaire_responses")
      .update(row)
      .eq("id", existingRow.id);

    if (error) {
      throw new Error(error.message);
    }

    return;
  }

  const { error } = await supabase
    .from("questionnaire_responses")
    .insert(row);

  if (error) {
    throw new Error(error.message);
  }
}

export async function submitConsent(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  await upsertConsentSettings(
    supabase,
    user.id,
    readCheckbox(formData, "store_responses"),
    readCheckbox(formData, "use_for_personalization"),
    readCheckbox(formData, "allow_mood_tracking")
  );

  redirect("/questionnaire");
}

export async function submitQuestionnaire(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  await upsertQuestionnaireResponses(supabase, user.id, {
    anxiety_level: Number(formData.get("anxiety_level")),
    anxiety_triggers: readTextArray(formData, "anxiety_triggers"),
    social_situations_avoided: readTextArray(
      formData,
      "social_situations_avoided"
    ),
    relationship_health: formData.get("relationship_health"),
    goals: readTextArray(formData, "goals"),
  });

  redirect("/dashboard");
}
