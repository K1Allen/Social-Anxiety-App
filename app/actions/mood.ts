
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function saveMoodCheckin(formData: FormData) {
  const moodRating = Number(formData.get("mood_rating"));
  const anxietyLevel = Number(formData.get("anxiety_level"));
  const note = String(formData.get("note") ?? "").trim();
  const checkinDate = String(formData.get("checkin_date") ?? "");

  // Validate the submitted values.
  if (
    !Number.isInteger(moodRating) ||
    moodRating < 1 ||
    moodRating > 5 ||
    !Number.isInteger(anxietyLevel) ||
    anxietyLevel < 1 ||
    anxietyLevel > 5
  ) {
    redirect("/mood?error=invalid-input");
  }

  if (note.length > 1000) {
    redirect("/mood?error=note-too-long");
  }

  // Validate the local check-in date.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkinDate)) {
    redirect("/mood?error=invalid-date");
  }

  const parsedDate = new Date(`${checkinDate}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== checkinDate ||
    checkinDate > new Date().toISOString().slice(0, 10)
  ) {
    redirect("/mood?error=invalid-date");
  }

  const supabase = await createClient();

  // Check authentication.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Check whether the user has agreed to mood tracking.
  const { data: consent, error: consentError } = await supabase
    .from("consent_settings")
    .select("allow_mood_tracking")
    .eq("user_id", user.id)
    .maybeSingle();

  if (consentError) {
    console.error("Mood consent lookup failed:", consentError);
    redirect("/mood?error=consent-check-failed");
  }

  if (!consent?.allow_mood_tracking) {
    redirect("/mood?error=consent-required");
  }

  // Save or update today's check-in.
  const { error: saveError } = await supabase
    .from("mood_checkins")
    .upsert(
      {
        user_id: user.id,
        checkin_date: checkinDate,
        mood_rating: moodRating,
        anxiety_level: anxietyLevel,
        note: note || null,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id,checkin_date",
      }
    );

  if (saveError) {
    console.error("Mood check-in save failed:", saveError);
    redirect("/mood?error=save-failed");
  }

  revalidatePath("/mood");
  revalidatePath("/dashboard");

  redirect("/mood?saved=1");
}
