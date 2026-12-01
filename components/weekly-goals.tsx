
"use client";

import { useState } from "react";
import {
  createGoal,
  updateGoal,
  toggleGoalCompletion,
  deleteGoal as deleteGoalAction,
} from "@/app/actions/goals";

type SocialGoal = {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  week_start: string;
  created_at: string;
};

type Props = {
  goals: SocialGoal[];
};

const suggestedGoals = [
  {
    title: "Start a conversation with someone new",
    description: "Try starting a short conversation with someone you haven't spoken to before.",
  },
  {
    title: "Speak up during a group discussion",
    description: "Share at least one thought or opinion during a group conversation.",
  },
  {
    title: "Attend a social gathering",
    description: "Spend some time at a social event and practice interacting with others.",
  },
  {
    title: "Introduce yourself to someone",
    description: "Practice introducing yourself to someone in a new setting.",
  },
  {
    title: "Ask someone a follow-up question",
    description: "Keep a conversation going by asking someone a question about what they shared.",
  },
  {
    title: "Make a phone call",
    description: "Make a short phone call instead of relying on text messages.",
  },
];

export default function WeeklyGoals({ goals }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const completedCount = goals.filter((goal) => goal.completed).length;

  const progress =
    goals.length > 0
      ? Math.round((completedCount / goals.length) * 100)
      : 0;

  async function handleCreate(formData: FormData) {
    await createGoal(formData);
    setTitle("");
    setDescription("");
  }

  async function handleUpdate(formData: FormData) {
    await updateGoal(formData);
    setEditingId(null);
  }

  return (
    <div className="space-y-8">

      {/* Weekly progress */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-zinc-400">Weekly progress</p>
            <h2 className="mt-2 text-3xl font-bold text-zinc-50">
              {completedCount} of {goals.length}
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Goals completed this week
            </p>
          </div>

          <div className="text-3xl font-bold text-[#a29cff]">
            {progress}%
          </div>
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-[#a29cff] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-3 text-xs text-zinc-500">
          Every small step counts. Focus on your progress, not perfection.
        </p>
      </section>

      {/* Create a new goal */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-[0.3em] text-[#a29cff]">
            Personal goals
          </p>

          <h2 className="mt-2 text-2xl font-semibold text-zinc-50">
            Create a weekly goal
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            Choose something small and achievable that helps you
            practice social interactions.
          </p>
        </div>

        <form action={handleCreate} className="space-y-4">
          <div>
            <label
              htmlFor="goal-title"
              className="mb-2 block text-sm font-medium text-zinc-300"
            >
              Goal title
            </label>

            <input
              id="goal-title"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
              placeholder="What would you like to achieve?"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#a29cff] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="goal-description"
              className="mb-2 block text-sm font-medium text-zinc-300"
            >
              Description (optional)
            </label>

            <textarea
              id="goal-description"
              name="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Add a little more detail about your goal..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#a29cff] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!title.trim()}
            className="rounded-lg bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            + Add Goal
          </button>
        </form>
      </section>

      {/* Suggested goals */}
      <section>
        <h2 className="text-xl font-semibold text-zinc-50">
          Suggested Goals
        </h2>

        <p className="mt-2 text-sm text-zinc-400">
          Need some inspiration? Start with one of these suggestions.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {suggestedGoals.map((suggestion) => (
            <button
              key={suggestion.title}
              type="button"
              onClick={() => {
                setTitle(suggestion.title);
                setDescription(suggestion.description);
              }}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-left transition hover:border-[#a29cff]"
            >
              <p className="font-medium text-zinc-100">
                {suggestion.title}
              </p>

              <p className="mt-2 text-sm leading-6 text-zinc-400">
                {suggestion.description}
              </p>

              <p className="mt-3 text-xs font-medium text-[#a29cff]">
                Use this goal →
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Current goals */}
      <section>
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold text-zinc-50">
            Your Weekly Goals
          </h2>

          <span className="text-xs text-zinc-500">
            {goals.length} goals
          </span>
        </div>

        {goals.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900 p-10 text-center">
            <h3 className="text-lg font-semibold text-zinc-100">
              No goals yet
            </h3>

            <p className="mt-2 text-sm text-zinc-400">
              Create your first weekly goal and start making small progress.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {goals.map((goal) => (
              <div
                key={goal.id}
                className={`rounded-xl border bg-zinc-900 p-5 transition ${
                  goal.completed
                    ? "border-[#3a3670]"
                    : "border-zinc-800"
                }`}
              >
                {editingId === goal.id ? (
                  <form action={handleUpdate} className="space-y-4">
                    <input type="hidden" name="id" value={goal.id} />

                    <input
                      name="title"
                      value={editTitle}
                      onChange={(event) => setEditTitle(event.target.value)}
                      maxLength={120}
                      required
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 focus:border-[#a29cff] focus:outline-none"
                    />

                    <textarea
                      name="description"
                      value={editDescription}
                      onChange={(event) =>
                        setEditDescription(event.target.value)
                      }
                      maxLength={500}
                      rows={3}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 focus:border-[#a29cff] focus:outline-none"
                    />

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={!editTitle.trim()}
                        className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-40"
                      >
                        Save Changes
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      <form action={toggleGoalCompletion} className="pt-1">
                        <input
                          type="hidden"
                          name="id"
                          value={goal.id}
                        />

                        <input
                          type="hidden"
                          name="completed"
                          value={String(!goal.completed)}
                        />

                        <button
                          type="submit"
                          aria-label={
                            goal.completed
                              ? "Mark goal incomplete"
                              : "Mark goal complete"
                          }
                          className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
                            goal.completed
                              ? "border-[#a29cff] bg-[#a29cff] text-zinc-950"
                              : "border-zinc-600 hover:border-[#a29cff]"
                          }`}
                        >
                          {goal.completed ? "✓" : ""}
                        </button>
                      </form>

                      <div className="min-w-0 flex-1">
                        <h3
                          className={`font-semibold ${
                            goal.completed
                              ? "text-zinc-500 line-through"
                              : "text-zinc-100"
                          }`}
                        >
                          {goal.title}
                        </h3>

                        {goal.description && (
                          <p className="mt-2 text-sm leading-6 text-zinc-400">
                            {goal.description}
                          </p>
                        )}

                        <p className="mt-3 text-xs text-zinc-500">
                          {goal.completed
                            ? "Completed"
                            : "In progress"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-zinc-800 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(goal.id);
                          setEditTitle(goal.title);
                          setEditDescription(goal.description ?? "");
                          setConfirmDeleteId(null);
                        }}
                        className="text-sm text-[#a29cff] transition hover:text-zinc-100"
                      >
                        Edit
                      </button>

                      {confirmDeleteId === goal.id ? (
                        <>
                          <form action={deleteGoalAction}>
                            <input
                              type="hidden"
                              name="id"
                              value={goal.id}
                            />

                            <button
                              type="submit"
                              className="text-sm text-red-400 hover:text-red-300"
                            >
                              Confirm Delete
                            </button>
                          </form>

                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-sm text-zinc-400 hover:text-zinc-200"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(goal.id)}
                          className="text-sm text-red-400 transition hover:text-red-300"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
