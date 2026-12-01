"use client";

import { useMemo, useState } from "react";
import { markExerciseComplete } from "@/app/actions/exercises";
import ClassicExercisesPanel from "@/components/classic-exercises-panel";

type Exercise = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  difficulty: string;
};

type WorkspaceTab = "generated" | "classic";

function getExercisePlan(exercise: Exercise) {
  const difficultyMeta = {
    Beginner: {
      tone: "Start small",
      duration: "3-5 min",
      cue: "Pick one tiny action and finish it once.",
    },
    Intermediate: {
      tone: "Hold the line",
      duration: "5-8 min",
      cue: "Stay with the discomfort a little longer than feels natural.",
    },
    Advanced: {
      tone: "Lean in",
      duration: "8-12 min",
      cue: "Practice the full step without skipping the uncomfortable part.",
    },
  } as const;

  const fallback = difficultyMeta.Beginner;
  const selected = difficultyMeta[exercise.difficulty as keyof typeof difficultyMeta] ?? fallback;

  return {
    ...selected,
    steps: [
      "Read the prompt once and decide exactly when you will do it.",
      "Do the action once, even if it feels awkward or imperfect.",
      "Write down one thing you learned after finishing.",
    ],
    reflection:
      "The point is repetition with control, not forcing confidence on the first try.",
  };
}

export default function ExercisesWorkspace({ exercises }: { exercises: Exercise[] }) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("generated");

  const generatedLabel = useMemo(() => {
    return exercises.length > 0 ? `Generated exercises (${exercises.length})` : "Generated exercises";
  }, [exercises.length]);

  const tabs = [
    { id: "generated" as const, label: generatedLabel },
    { id: "classic" as const, label: "Classic exercises" },
  ];

  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-5 shadow-2xl shadow-black/20 lg:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">
            Exercise workspace
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-zinc-50">
            Generated and classic tools
          </h2>
        </div>

        <div className="flex rounded-full border border-zinc-800 bg-zinc-950/70 p-1 lg:hidden">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-[#a29cff] text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] lg:items-start">
        <div className={activeTab === "classic" ? "hidden lg:block" : "block"}>
          <GeneratedExercisesPanel exercises={exercises} />
        </div>

        <div className={activeTab === "generated" ? "hidden lg:block" : "block"}>
          <ClassicExercisesPanel />
        </div>
      </div>
    </section>
  );
}

function GeneratedExercisesPanel({ exercises }: { exercises: Exercise[] }) {
  if (exercises.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
              No generated exercises yet
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-zinc-50">
              Create your first exposure set
            </h3>
          </div>

          <span className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs uppercase tracking-[0.2em] text-zinc-400">
            Empty
          </span>
        </div>

        <p className="mt-4 max-w-2xl text-zinc-400">
          Generated exercises will appear here after you click the button above.
          They are built from your questionnaire and ordered from easier to harder.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { title: "Small", text: "An approachable first step." },
            { title: "Specific", text: "A concrete action you can actually do." },
            { title: "Trackable", text: "Clear enough to know when you're done." },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-sm font-semibold text-zinc-50">{item.title}</p>
              <p className="mt-1 text-sm text-zinc-400">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">
              Personalized track
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-zinc-50">
              Your generated exercises
            </h3>
            <p className="mt-2 max-w-2xl text-zinc-400">
              Each exercise is a small exposure step. Use the guidance panel to decide the exact moment you will do it and what counts as success.
            </p>
          </div>

          <span className="rounded-full border border-[#a29cff]/30 bg-[#a29cff]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#d7d3ff]">
            {exercises.length} items
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-5">
        <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">
          Before you start once
        </p>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-300">
          Read the exercise, decide exactly when you will do it, and treat the action itself as the goal. The cards below keep the live prompt, the action, and the success marker, so you only see this setup once.
        </p>
      </div>

      <div className="grid gap-4">
        {exercises.map((exercise, index) => {
          const plan = getExercisePlan(exercise);

          return (
            <article
              key={exercise.id}
              className="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-950/95 to-zinc-900/70 p-5 shadow-lg shadow-black/10 transition-colors hover:border-[#a29cff]/60"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-[#a29cff]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#d7d3ff]">
                      Step {index + 1}
                    </span>
                    <span className="rounded-full border border-zinc-800 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
                      {exercise.difficulty}
                    </span>
                    <span className="text-xs uppercase tracking-[0.25em] text-zinc-500">
                      {plan.tone} · {plan.duration}
                    </span>
                  </div>

                  <h4 className="mt-3 text-2xl font-semibold text-zinc-50">
                    {exercise.title}
                  </h4>

                  <p className="mt-3 text-zinc-300">
                    {exercise.description}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-sm font-medium ${
                    exercise.completed
                      ? "bg-green-900 text-green-300"
                      : "bg-yellow-900 text-yellow-300"
                  }`}
                >
                  {exercise.completed ? "Completed" : "Ready"}
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-2">
                <InfoBox label="While you do it" value={plan.steps[1]} />
                <InfoBox label="Success marker" value={plan.steps[2]} />
              </div>

              <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-300">
                <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
                  Coach note
                </p>
                <p className="mt-2">{plan.reflection}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <span className="text-sm text-zinc-500">
                  Count this as done once you complete the action, even if it feels awkward.
                </span>

                <form action={markExerciseComplete}>
                  <input type="hidden" name="id" value={exercise.id} />
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
                  >
                    Mark Complete
                  </button>
                </form>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
      <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">{label}</p>
      <p className="mt-2 text-sm text-zinc-200">{value}</p>
    </div>
  );
}