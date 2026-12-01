
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MoodCheckin from "@/components/mood-checkin";

type MoodEntry = {
  id: string;
  mood_rating: number;
  anxiety_level: number;
  note: string | null;
  checkin_date: string;
  created_at: string;
};

type Props = {
  searchParams: Promise<{
    saved?: string;
    error?: string;
  }>;
};

const moodLabels: Record<number, string> = {
  1: "Very low",
  2: "Low",
  3: "Okay",
  4: "Good",
  5: "Great",
};

const moodEmojis: Record<number, string> = {
  1: "😞",
  2: "😕",
  3: "😐",
  4: "🙂",
  5: "😄",
};

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function MoodPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Check mood-tracking consent.
  const { data: consent, error: consentError } = await supabase
    .from("consent_settings")
    .select("allow_mood_tracking")
    .eq("user_id", user.id)
    .maybeSingle();

  if (consentError) {
    console.error("Mood consent lookup failed:", consentError);
  }

  const hasConsent = consent?.allow_mood_tracking === true;

  // Use the current server date for the daily check-in.
  const todayDate = new Date().toISOString().slice(0, 10);

  let todayCheckin: MoodEntry | null = null;
  let history: MoodEntry[] = [];

  if (hasConsent) {
    // Retrieve today's check-in.
    const { data: today, error: todayError } = await supabase
      .from("mood_checkins")
      .select("*")
      .eq("user_id", user.id)
      .eq("checkin_date", todayDate)
      .maybeSingle();

    if (todayError) {
      console.error("Today's mood check-in failed:", todayError);
    }

    todayCheckin = today as MoodEntry | null;

    // Retrieve the latest seven check-ins.
    const { data: previousEntries, error: historyError } = await supabase
      .from("mood_checkins")
      .select("*")
      .eq("user_id", user.id)
      .order("checkin_date", { ascending: false })
      .limit(7);

    if (historyError) {
      console.error("Mood history retrieval failed:", historyError);
    }

    history = (previousEntries ?? []) as MoodEntry[];
  }

  // Calculate averages using available check-ins.
  const averageMood =
    history.length > 0
      ? (
          history.reduce((sum, entry) => sum + entry.mood_rating, 0) /
          history.length
        ).toFixed(1)
      : "—";

  const averageAnxiety =
    history.length > 0
      ? (
          history.reduce((sum, entry) => sum + entry.anxiety_level, 0) /
          history.length
        ).toFixed(1)
      : "—";

  const errors: Record<string, string> = {
    "invalid-input": "Please select a valid mood and anxiety level.",
    "invalid-date": "The check-in date is invalid.",
    "note-too-long": "Your note must be 1,000 characters or less.",
    "consent-required": "Please enable mood tracking before saving entries.",
    "consent-check-failed": "Unable to verify your mood-tracking permission.",
    "save-failed": "Your check-in could not be saved. Please try again.",
  };

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-zinc-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">

        {/* Page heading */}
        <section>
          <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">
            Personal wellness
          </p>

          <h1 className="mt-2 text-4xl font-bold text-zinc-50">
            Daily Mood Check-in
          </h1>

          <p className="mt-3 max-w-2xl text-zinc-400">
            Take a moment to understand how you're feeling.
            Tracking your mood can help you recognize patterns
            in your daily experiences.
          </p>
        </section>

        {/* Consent notice */}
        {!hasConsent ? (
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
            <h2 className="text-xl font-semibold text-zinc-50">
              Mood tracking is not enabled
            </h2>

            <p className="mt-3 text-sm leading-6 text-zinc-400">
              You haven't given permission to save mood and anxiety
              check-ins. You can enable this optional feature through
              your consent settings.
            </p>

            <Link
              href="/consent"
              className="mt-6 inline-block rounded-lg bg-purple-600 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-700"
            >
              Review Consent Settings
            </Link>
          </section>
        ) : (
          <>
            {/* Success message */}
            {params.saved === "1" && (
              <div className="rounded-lg border border-green-900 bg-green-950/40 px-5 py-4 text-sm text-green-300">
                Your mood check-in has been saved successfully!
              </div>
            )}

            {/* Error message */}
            {params.error && (
              <div className="rounded-lg border border-red-900 bg-red-950/40 px-5 py-4 text-sm text-red-300">
                {errors[params.error] ?? "Something went wrong. Please try again."}
              </div>
            )}

            {/* Daily check-in form */}
            <MoodCheckin
              todayDate={todayDate}
              existingCheckin={todayCheckin}
            />

            {/* Statistics */}
            <section>
              <h2 className="mb-5 text-2xl font-semibold text-zinc-50">
                Your Mood Overview
              </h2>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                  <p className="text-sm text-zinc-400">
                    Total Check-ins
                  </p>

                  <p className="mt-2 text-3xl font-semibold text-zinc-50">
                    {history.length}
                  </p>

                  <p className="mt-2 text-xs text-zinc-500">
                    Recent entries
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                  <p className="text-sm text-zinc-400">
                    Average Mood
                  </p>

                  <p className="mt-2 text-3xl font-semibold text-zinc-50">
                    {averageMood}
                    <span className="ml-1 text-sm text-zinc-500">/ 5</span>
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                  <p className="text-sm text-zinc-400">
                    Average Anxiety
                  </p>

                  <p className="mt-2 text-3xl font-semibold text-zinc-50">
                    {averageAnxiety}
                    <span className="ml-1 text-sm text-zinc-500">/ 5</span>
                  </p>
                </div>
              </div>
            </section>

            {/* Previous check-ins */}
            <section>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-semibold text-zinc-50">
                  Previous Check-ins
                </h2>

                <span className="text-xs text-zinc-500">
                  Latest 7 entries
                </span>
              </div>

              {history.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900 p-8 text-center">
                  <p className="text-zinc-300">
                    No mood check-ins yet.
                  </p>

                  <p className="mt-2 text-sm text-zinc-500">
                    Your saved entries will appear here.
                  </p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {history.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-900 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <span className="text-3xl">
                            {moodEmojis[entry.mood_rating]}
                          </span>

                          <div>
                            <p className="font-semibold text-zinc-100">
                              {moodLabels[entry.mood_rating]}
                            </p>

                            <p className="text-xs text-zinc-500">
                              {formatDate(entry.checkin_date)}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-sm text-zinc-300">
                            Anxiety: {entry.anxiety_level}/5
                          </p>

                          <p className="text-xs text-zinc-500">
                            Mood: {entry.mood_rating}/5
                          </p>
                        </div>
                      </div>

                      {entry.note && (
                        <p className="mt-4 border-t border-zinc-800 pt-4 text-sm leading-6 text-zinc-400">
                          {entry.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <Link
          href="/dashboard"
          className="text-sm text-zinc-400 transition hover:text-[#a29cff]"
        >
          ← Back to Dashboard
        </Link>

      </div>
    </main>
  );
}
