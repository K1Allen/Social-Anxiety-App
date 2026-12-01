"use client";

import { submitQuestionnaire } from "@/app/actions/onboarding";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type QuestionnaireResponse = {
  anxiety_level: number | null;
  anxiety_triggers: string[] | null;
  social_situations_avoided: string[] | null;
  relationship_health: string | null;
  goals: string[] | null;
  updated_at: string | null;
};

export default function QuestionnairePage() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view") === "review" ? "review" : "edit";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(view === "review");
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [response, setResponse] = useState<QuestionnaireResponse | null>(null);

  useEffect(() => {
    if (view !== "review") {
      return;
    }

    let active = true;

    async function loadQuestionnaire() {
      const supabase = createClient();
      const { data: userResult, error: userError } = await supabase.auth.getUser();

      if (userError) {
        throw new Error(userError.message);
      }

      const user = userResult.user;
      if (!user) {
        throw new Error("You need to sign in again to view your questionnaire.");
      }

      const { data, error: questionnaireError } = await supabase
        .from("questionnaire_responses")
        .select("anxiety_level, anxiety_triggers, social_situations_avoided, relationship_health, goals, updated_at")
        .eq("user_id", user.id)
        .maybeSingle();

      if (questionnaireError) {
        throw new Error(questionnaireError.message);
      }

      if (active) {
        setResponse(data as QuestionnaireResponse | null);
      }
    }

    loadQuestionnaire()
      .catch((loadError) => {
        if (active) {
          setReviewError(loadError instanceof Error ? loadError.message : "Unable to load your questionnaire.");
        }
      })
      .finally(() => {
        if (active) {
          setReviewLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [view]);

  function formatAnswer(value: string | number | string[] | null | undefined) {
    if (Array.isArray(value)) {
      return value.length > 0 ? value.join(", ") : "Not answered";
    }

    if (value === null || value === undefined || value === "") {
      return "Not answered";
    }

    return String(value);
  }

  async function handleSubmit(formData: FormData) {
    setError(null);
    setLoading(true);

    try {
      await submitQuestionnaire(formData);
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Unable to save questionnaire."
      );
      setLoading(false);
    }
  }

  if (view === "review") {
    return (
      <main className="min-h-screen bg-zinc-950 px-6 py-12 text-zinc-100 lg:px-10">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
          <section className="border border-zinc-800 bg-zinc-900 p-8">
            <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">Questionnaire overview</p>
            <h1 className="mt-4 text-4xl font-semibold text-zinc-50">Your questionnaire answers</h1>
            <p className="mt-4 text-sm leading-6 text-zinc-400">
              Review the answers you gave during signup, then switch into edit mode if you want to update them.
            </p>

            {reviewLoading ? (
              <p className="mt-8 text-sm text-zinc-400">Loading your saved answers...</p>
            ) : reviewError ? (
              <p className="mt-8 border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-300">
                {reviewError}
              </p>
            ) : response ? (
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="border border-zinc-800 bg-zinc-950 p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Anxiety level</p>
                  <p className="mt-2 text-lg font-semibold text-zinc-50">{formatAnswer(response.anxiety_level)}</p>
                </div>
                <div className="border border-zinc-800 bg-zinc-950 p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Relationship health</p>
                  <p className="mt-2 text-lg font-semibold text-zinc-50">{formatAnswer(response.relationship_health)}</p>
                </div>
                <div className="border border-zinc-800 bg-zinc-950 p-4 sm:col-span-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Triggers</p>
                  <p className="mt-2 text-sm leading-6 text-zinc-100">{formatAnswer(response.anxiety_triggers)}</p>
                </div>
                <div className="border border-zinc-800 bg-zinc-950 p-4 sm:col-span-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Avoided situations</p>
                  <p className="mt-2 text-sm leading-6 text-zinc-100">{formatAnswer(response.social_situations_avoided)}</p>
                </div>
                <div className="border border-zinc-800 bg-zinc-950 p-4 sm:col-span-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Goals</p>
                  <p className="mt-2 text-sm leading-6 text-zinc-100">{formatAnswer(response.goals)}</p>
                </div>
              </div>
            ) : (
              <p className="mt-8 text-sm text-zinc-400">No saved questionnaire was found yet.</p>
            )}

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/questionnaire?view=edit"
                className="border border-[#a29cff] bg-[#a29cff] px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
              >
                Edit questionnaire
              </Link>
              <Link
                href="/dashboard"
                className="border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-100 transition-colors hover:border-[#a29cff] hover:text-[#a29cff]"
              >
                Go to dashboard
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-zinc-100 lg:px-10">
      <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="border border-zinc-800 bg-zinc-900 p-8">
          <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">Onboarding questionnaire</p>
          <h1 className="mt-4 text-4xl font-semibold text-zinc-50">
            Tell us enough to make the first experience more useful.
          </h1>
          <p className="mt-4 text-sm leading-6 text-zinc-400">
            These answers stay tied to your account so the app can shape its support without forcing you to repeat everything.
          </p>
          <div className="mt-8 space-y-3 text-sm text-zinc-400">
            <p>• You can leave any optional item blank.</p>
            <p>• The app uses this only to tailor onboarding and early exercises.</p>
            <p>• You can revisit your account settings later.</p>
          </div>
        </aside>

        <section className="border border-zinc-800 bg-zinc-900 p-8">
          <h2 className="text-2xl font-semibold text-zinc-50">Questionnaire</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Answer at your own pace. The choices below keep the flow simple and focused.
          </p>

          <form action={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label htmlFor="anxiety_level" className="mb-2 block text-sm font-medium text-zinc-300">
                How strong is your social anxiety right now?
              </label>
              <select
                id="anxiety_level"
                name="anxiety_level"
                className="w-full border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 focus:border-[#a29cff] focus:outline-none"
                defaultValue="3"
              >
                <option value="1">1 - Very low</option>
                <option value="2">2 - Low</option>
                <option value="3">3 - Moderate</option>
                <option value="4">4 - High</option>
                <option value="5">5 - Very high</option>
              </select>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-zinc-300">
                Which situations trigger your anxiety most often?
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  "Starting conversations",
                  "Maintaining friendships",
                  "Meeting new people",
                  "Public speaking",
                  "Dating",
                  "Conflict conversations",
                ].map((challenge) => (
                  <label key={challenge} className="flex items-start gap-3 border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
                    <input
                      type="checkbox"
                      name="anxiety_triggers"
                      value={challenge}
                      className="mt-1 h-4 w-4 border-zinc-600 bg-zinc-950 text-[#a29cff] focus:ring-[#a29cff]"
                    />
                    <span>{challenge}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-zinc-300">
                Which social situations do you usually avoid?
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  "Small talk",
                  "Group settings",
                  "Dating situations",
                  "Conflict conversations",
                  "Meeting new people",
                  "Asking for help",
                ].map((situation) => (
                  <label key={situation} className="flex items-start gap-3 border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
                    <input
                      type="checkbox"
                      name="social_situations_avoided"
                      value={situation}
                      className="mt-1 h-4 w-4 border-zinc-600 bg-zinc-950 text-[#a29cff] focus:ring-[#a29cff]"
                    />
                    <span>{situation}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="relationship_health" className="mb-2 block text-sm font-medium text-zinc-300">
                How would you describe your current relationship health?
              </label>
              <select
                id="relationship_health"
                name="relationship_health"
                className="w-full border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 focus:border-[#a29cff] focus:outline-none"
                defaultValue="fair"
              >
                <option value="poor">Poor</option>
                <option value="fair">Fair</option>
                <option value="good">Good</option>
                <option value="strong">Strong</option>
              </select>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-zinc-300">What do you want to improve first?</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  "Build confidence",
                  "Make new friends",
                  "Strengthen relationships",
                  "Reduce social anxiety",
                  "Improve communication",
                  "Handle conflict calmly",
                ].map((goal) => (
                  <label key={goal} className="flex items-start gap-3 border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
                    <input
                      type="checkbox"
                      name="goals"
                      value={goal}
                      className="mt-1 h-4 w-4 border-zinc-600 bg-zinc-950 text-[#a29cff] focus:ring-[#a29cff]"
                    />
                    <span>{goal}</span>
                  </label>
                ))}
              </div>
            </div>

            {error && (
              <p className="border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-300">{error}</p>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={loading}
                className="border border-[#a29cff] bg-[#a29cff] px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Saving questionnaire..." : "Complete Questionnaire"}
              </button>
              <Link href="/consent" className="text-sm text-zinc-400 transition-colors hover:text-[#a29cff]">
                Back to Consent
              </Link>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}