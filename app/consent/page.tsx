
"use client";

import { submitConsent } from "@/app/actions/onboarding";
import Link from "next/link";
import { useState } from "react";

export default function ConsentPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setLoading(true);

    try {
      await submitConsent(formData);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to save consent."
      );
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-zinc-100 lg:px-10">
      <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">

        <aside className="border border-zinc-800 bg-zinc-900 p-8">
          <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">
            Consent first
          </p>

          <h1 className="mt-4 text-4xl font-semibold text-zinc-50">
            Before we personalize anything, we ask what you want to share.
          </h1>

          <p className="mt-4 text-sm leading-6 text-zinc-400">
            These choices help the app decide what to store in Supabase
            and what to keep private.
          </p>

          <p className="mt-6 border-l-2 border-[#a29cff] pl-4 text-sm leading-6 text-zinc-300">
            Social Anxiety App is not a replacement for therapy,
            crisis support, or professional mental health care.
          </p>

          <div className="mt-8 space-y-3 text-sm text-zinc-400">
            <p>• You decide which progress signals to save.</p>
            <p>• Your answers stay tied to your account.</p>
            <p>• You can revisit your settings later.</p>
            <p>• Mood tracking is optional.</p>
          </div>
        </aside>

        <section className="border border-zinc-800 bg-zinc-900 p-8">
          <h2 className="text-2xl font-semibold text-zinc-50">
            Consent settings
          </h2>

          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Choose the options you want enabled before moving
            to the onboarding questionnaire.
          </p>

          <form action={handleSubmit} className="mt-8 space-y-6">

            <label className="flex items-start gap-3 border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
              <input
                type="checkbox"
                name="store_responses"
                className="mt-1 h-4 w-4 border-zinc-600 bg-zinc-950 text-[#a29cff] focus:ring-[#a29cff]"
                defaultChecked
              />
              <span>
                Store my responses so the app can save my onboarding
                and return to them later.
              </span>
            </label>

            <label className="flex items-start gap-3 border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
              <input
                type="checkbox"
                name="use_for_personalization"
                className="mt-1 h-4 w-4 border-zinc-600 bg-zinc-950 text-[#a29cff] focus:ring-[#a29cff]"
                defaultChecked
              />
              <span>
                Use my answers to personalize exercises and support suggestions.
              </span>
            </label>

            <label className="flex items-start gap-3 border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
              <input
                type="checkbox"
                name="allow_mood_tracking"
                className="mt-1 h-4 w-4 border-zinc-600 bg-zinc-950 text-[#a29cff] focus:ring-[#a29cff]"
              />
              <span>
                I agree to use the Daily Mood Check-in feature and allow
                my mood ratings, anxiety levels, and optional notes to be
                saved in my account. This information is not sent to Gemini.
              </span>
            </label>

            <label className="flex items-start gap-3 border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
              <input
                type="checkbox"
                name="understand_support_limitations"
                className="mt-1 h-4 w-4 border-zinc-600 bg-zinc-950 text-[#a29cff] focus:ring-[#a29cff]"
                required
              />
              <span>
                I understand this app does not replace professional
                mental health care.
              </span>
            </label>

            {error && (
              <p className="border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-300">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={loading}
                className="border border-[#a29cff] bg-[#a29cff] px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Saving consent..." : "Continue to Questionnaire"}
              </button>

              <Link
                href="/login"
                className="text-sm text-zinc-400 transition-colors hover:text-[#a29cff]"
              >
                Back to Sign In
              </Link>
            </div>

          </form>
        </section>
      </div>
    </main>
  );
}
