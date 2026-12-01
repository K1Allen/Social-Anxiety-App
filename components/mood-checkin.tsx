
"use client";

import { useState } from "react";
import { saveMoodCheckin } from "@/app/actions/mood";

type ExistingCheckin = {
  mood_rating: number;
  anxiety_level: number;
  note: string | null;
};

type Props = {
  todayDate: string;
  existingCheckin: ExistingCheckin | null;
};

const moods = [
  { value: 1, emoji: "😞", label: "Very low" },
  { value: 2, emoji: "😕", label: "Low" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 4, emoji: "🙂", label: "Good" },
  { value: 5, emoji: "😄", label: "Great" },
];

export default function MoodCheckin({
  todayDate,
  existingCheckin,
}: Props) {
  const [moodRating, setMoodRating] = useState<number | null>(
    existingCheckin?.mood_rating ?? null
  );

  const [anxietyLevel, setAnxietyLevel] = useState<number | null>(
    existingCheckin?.anxiety_level ?? null
  );

  const [note, setNote] = useState(existingCheckin?.note ?? "");

  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-2xl shadow-black/20 lg:p-8">

      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">
          Daily wellness
        </p>

        <h2 className="mt-3 text-3xl font-bold text-zinc-50">
          How are you feeling today?
        </h2>

        <p className="mt-2 text-sm text-zinc-400">
          Take a moment to check in with yourself.
          There are no right or wrong answers.
        </p>

        <p className="mt-3 text-xs text-zinc-500">
          {todayDate}
        </p>
      </div>

      <form action={saveMoodCheckin} className="space-y-8">

        <input
          type="hidden"
          name="checkin_date"
          value={todayDate}
        />

        <input
          type="hidden"
          name="mood_rating"
          value={moodRating ?? ""}
        />

        <input
          type="hidden"
          name="anxiety_level"
          value={anxietyLevel ?? ""}
        />

        {/* Mood selection */}
        <div>
          <h3 className="text-lg font-semibold text-zinc-100">
            How would you describe your mood?
          </h3>

          <p className="mt-1 text-sm text-zinc-400">
            Select the option that best describes how you feel.
          </p>

          <div className="mt-5 grid grid-cols-5 gap-2">
            {moods.map((mood) => (
              <button
                key={mood.value}
                type="button"
                aria-pressed={moodRating === mood.value}
                onClick={() => setMoodRating(mood.value)}
                className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition ${
                  moodRating === mood.value
                    ? "border-[#a29cff] bg-[#29234a]"
                    : "border-zinc-800 bg-zinc-950 hover:border-zinc-600"
                }`}
              >
                <span className="text-3xl">{mood.emoji}</span>

                <span className="text-center text-xs text-zinc-300">
                  {mood.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Anxiety level */}
        <div>
          <h3 className="text-lg font-semibold text-zinc-100">
            How anxious did you feel today?
          </h3>

          <p className="mt-1 text-sm text-zinc-400">
            1 = Not anxious · 5 = Very anxious
          </p>

          <div className="mt-5 grid grid-cols-5 gap-3">
            {[1, 2, 3, 4, 5].map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={anxietyLevel === level}
                onClick={() => setAnxietyLevel(level)}
                className={`rounded-xl border py-4 text-lg font-semibold transition ${
                  anxietyLevel === level
                    ? "border-[#a29cff] bg-[#29234a] text-[#c4baff]"
                    : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-600"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Optional notes */}
        <div>
          <h3 className="text-lg font-semibold text-zinc-100">
            Anything you'd like to remember about today?
          </h3>

          <p className="mt-1 text-sm text-zinc-400">
            Write about an experience, interaction, or something
            that affected your mood. This is optional.
          </p>

          <textarea
            name="note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={1000}
            rows={5}
            placeholder="Write a little about your day..."
            className="mt-4 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#a29cff] focus:outline-none"
          />

          <p className="mt-2 text-right text-xs text-zinc-500">
            {note.length}/1000 characters
          </p>
        </div>

        {/* Submit */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-6">

          <p className="text-xs text-zinc-500">
            {existingCheckin
              ? "You can update today's check-in."
              : "Your check-in will be saved privately."}
          </p>

          <button
            type="submit"
            disabled={moodRating === null || anxietyLevel === null}
            className="rounded-lg bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {existingCheckin ? "Update Check-in" : "Save Check-in"}
          </button>

        </div>
      </form>
    </section>
  );
}
