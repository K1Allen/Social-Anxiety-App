"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";

type ExerciseId = "box-breathing" | "grounding" | "pmr" | "journaling";

type ExerciseMeta = {
  id: ExerciseId;
  title: string;
  tagline: string;
  description: string;
  duration: string;
  emoji: string;
};

const EXERCISES: ExerciseMeta[] = [
  {
    id: "box-breathing",
    title: "Guided Box Breathing",
    tagline: "Slow, steady, square",
    description:
      "Follow the expanding circle through equal counts of breathing in, holding, breathing out, and holding again to settle your nervous system.",
    duration: "2–5 min",
    emoji: "🫧",
  },
  {
    id: "grounding",
    title: "5-4-3-2-1 Grounding",
    tagline: "Come back to the present",
    description:
      "Move through your five senses one at a time to gently pull your attention out of anxious thoughts and into the here and now.",
    duration: "3–5 min",
    emoji: "🌿",
  },
  {
    id: "pmr",
    title: "Progressive Muscle Relaxation",
    tagline: "Tense, then let go",
    description:
      "Work through your body one muscle group at a time, tensing briefly and then releasing, to notice and unwind physical tension.",
    duration: "5–10 min",
    emoji: "💪",
  },
  {
    id: "journaling",
    title: "Cognitive Journaling",
    tagline: "Reframe an anxious thought",
    description:
      "Use a guided thought record to examine an anxious thought, weigh the evidence, and land on a more balanced perspective.",
    duration: "5–15 min",
    emoji: "📓",
  },
];

const ACCENT = "#a29cff";

export default function ClassicExercisesPanel() {
  const [active, setActive] = useState<ExerciseId | null>(null);

  const activeMeta = EXERCISES.find((exercise) => exercise.id === active) ?? null;

  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-8 shadow-2xl shadow-black/20 lg:p-10">
      {activeMeta ? (
        <>
          <button
            type="button"
            onClick={() => setActive(null)}
            className="mb-10 inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-[#a29cff]"
          >
            ← All exercises
          </button>

          <div className="mb-10">
            <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">
              {activeMeta.tagline}
            </p>
            <h3 className="mt-2 text-3xl font-semibold text-zinc-50">
              {activeMeta.title}
            </h3>
            <p className="mt-4 max-w-2xl text-zinc-400">{activeMeta.description}</p>
          </div>

          {active === "box-breathing" && <BoxBreathing />}
          {active === "grounding" && <Grounding />}
          {active === "pmr" && <ProgressiveMuscleRelaxation />}
          {active === "journaling" && <CognitiveJournaling />}
        </>
      ) : (
        <>
          <div className="mb-12">
            <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">
              Anytime toolkit
            </p>
            <h3 className="mt-2 text-3xl font-semibold text-zinc-50">
              Classic Exercises
            </h3>
            <p className="mt-4 max-w-2xl text-zinc-400">
              Time-tested techniques you can reach for whenever anxiety rises.
              Pick one to begin - there is nothing to set up and nothing to get
              right. Just follow along at your own pace.
            </p>
          </div>

          <div className="grid gap-5">
            {EXERCISES.map((exercise) => (
              <button
                key={exercise.id}
                type="button"
                onClick={() => setActive(exercise.id)}
                className="group flex h-full flex-col border border-zinc-800 bg-zinc-950/50 p-6 text-left transition-colors hover:border-[#a29cff]"
              >
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 text-2xl" aria-hidden>
                    {exercise.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xl font-semibold text-zinc-50">
                      {exercise.title}
                    </h4>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-zinc-500">
                      {exercise.duration}
                    </p>
                  </div>
                </div>
                <p className="mt-5 flex-1 text-sm leading-6 text-zinc-400">
                  {exercise.description}
                </p>
                <span className="mt-6 text-sm font-semibold text-[#a29cff] transition-colors group-hover:text-zinc-100">
                  Begin →
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

type BreathPhase = {
  label: string;
  seconds: number;
  scale: number;
};

function BoxBreathing() {
  const PHASES: BreathPhase[] = [
    { label: "Breathe in", seconds: 4, scale: 1 },
    { label: "Hold", seconds: 4, scale: 1 },
    { label: "Breathe out", seconds: 4, scale: 0.45 },
    { label: "Hold", seconds: 4, scale: 0.45 },
  ];

  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PHASES[0].seconds);
  const [cycles, setCycles] = useState(0);

  const phase = PHASES[phaseIndex];

  useEffect(() => {
    if (!running) return;

    const timeout = setTimeout(() => {
      if (secondsLeft > 1) {
        setSecondsLeft(secondsLeft - 1);
        return;
      }

      const next = (phaseIndex + 1) % PHASES.length;
      if (next === 0) setCycles((c) => c + 1);
      setPhaseIndex(next);
      setSecondsLeft(PHASES[next].seconds);
    }, 1000);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phaseIndex, secondsLeft]);

  const reset = useCallback(() => {
    setRunning(false);
    setPhaseIndex(0);
    setSecondsLeft(PHASES[0].seconds);
    setCycles(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const transitionSeconds = running ? phase.seconds : 0.4;
  const displayScale = running ? phase.scale : 0.7;

  return (
    <div className="border border-zinc-800 bg-zinc-950/40 p-8">
      <div className="flex flex-col items-center">
        <div className="relative flex h-72 w-72 items-center justify-center">
          <div
            className="absolute h-72 w-72 border border-zinc-800"
            style={{ borderRadius: "9999px" }}
            aria-hidden
          />
          <div
            className="flex h-72 w-72 items-center justify-center"
            style={{
              borderRadius: "9999px",
              background:
                "radial-gradient(circle at center, rgba(162,156,255,0.35), rgba(162,156,255,0.05))",
              border: `2px solid ${ACCENT}`,
              transform: `scale(${displayScale})`,
              transition: `transform ${transitionSeconds}s ease-in-out`,
            }}
          >
            <div className="text-center" style={{ transform: `scale(${1 / displayScale})` }}>
              <p className="text-lg font-semibold text-zinc-50">{phase.label}</p>
              <p className="mt-1 text-4xl font-bold text-[#a29cff]">{secondsLeft}</p>
            </div>
          </div>
        </div>

        <p className="mt-8 text-sm text-zinc-500">
          Completed cycles: <span className="text-zinc-300">{cycles}</span>
        </p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => setRunning((prev) => !prev)}
            className="bg-[#a29cff] px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
          >
            {running ? "Pause" : cycles > 0 || phaseIndex > 0 ? "Resume" : "Start"}
          </button>
          <button
            type="button"
            onClick={reset}
            className="border border-zinc-700 px-6 py-3 text-sm font-semibold text-zinc-200 transition-colors hover:border-[#a29cff] hover:text-[#a29cff]"
          >
            Reset
          </button>
        </div>

        <p className="mt-6 max-w-md text-center text-xs text-zinc-500">
          Breathe in as the circle grows, hold, breathe out as it shrinks, and then hold again.
        </p>
      </div>
    </div>
  );
}

function Grounding() {
  type GroundingStep = {
    count: number;
    sense: string;
    prompt: string;
  };

  const STEPS: GroundingStep[] = [
    { count: 5, sense: "see", prompt: "Name five things you can see right now." },
    { count: 4, sense: "feel", prompt: "Notice four things you can physically feel." },
    { count: 3, sense: "hear", prompt: "Listen for three things you can hear." },
    { count: 2, sense: "smell", prompt: "Find two things you can smell." },
    { count: 1, sense: "taste", prompt: "Focus on one thing you can taste." },
  ];

  const [stepIndex, setStepIndex] = useState(0);
  const [entries, setEntries] = useState<Record<number, string[]>>({});
  const [finished, setFinished] = useState(false);

  const step = STEPS[stepIndex];

  const setEntry = (item: number, value: string) => {
    setEntries((prev) => {
      const forStep = prev[stepIndex] ? [...prev[stepIndex]] : [];
      forStep[item] = value;
      return { ...prev, [stepIndex]: forStep };
    });
  };

  const restart = () => {
    setStepIndex(0);
    setEntries({});
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="border border-zinc-800 bg-zinc-950/40 p-8 text-center">
        <p className="text-4xl" aria-hidden>
          🌿
        </p>
        <h3 className="mt-4 text-xl font-semibold text-zinc-50">Nicely done.</h3>
        <p className="mt-2 text-zinc-400">
          You moved through all five senses and back into the present moment.
          Notice how your body feels now compared to when you started.
        </p>
        <button
          type="button"
          onClick={restart}
          className="mt-6 bg-[#a29cff] px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
        >
          Start again
        </button>
      </div>
    );
  }

  return (
    <div className="border border-zinc-800 bg-zinc-950/40 p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <span className="text-sm text-zinc-500">
          Step {stepIndex + 1} of {STEPS.length}
        </span>
        <div className="flex gap-1.5" aria-hidden>
          {STEPS.map((_, i) => (
            <span
              key={i}
              className="h-1.5 w-8"
              style={{
                background: i <= stepIndex ? ACCENT : "#3f3f46",
              }}
            />
          ))}
        </div>
      </div>

      <p className="text-5xl font-bold text-[#a29cff]">{step.count}</p>
      <h3 className="mt-2 text-xl font-semibold text-zinc-50">
        things you can {step.sense}
      </h3>
      <p className="mt-2 text-zinc-400">{step.prompt}</p>

      <div className="mt-6 grid gap-3">
        {Array.from({ length: step.count }).map((_, i) => (
          <input
            key={i}
            type="text"
            value={entries[stepIndex]?.[i] ?? ""}
            onChange={(event) => setEntry(i, event.target.value)}
            placeholder={`Something you can ${step.sense}...`}
            className="border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus:border-[#a29cff]"
          />
        ))}
      </div>

      <div className="mt-8 flex justify-between">
        <button
          type="button"
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          disabled={stepIndex === 0}
          className="border border-zinc-700 px-6 py-3 text-sm font-semibold text-zinc-200 transition-colors hover:border-[#a29cff] hover:text-[#a29cff] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => {
            if (stepIndex === STEPS.length - 1) {
              setFinished(true);
            } else {
              setStepIndex((i) => i + 1);
            }
          }}
          className="bg-[#a29cff] px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
        >
          {stepIndex === STEPS.length - 1 ? "Finish" : "Next"}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Progressive Muscle Relaxation                                       */
/* ------------------------------------------------------------------ */

const MUSCLE_GROUPS = [
  "Hands and forearms",
  "Upper arms",
  "Shoulders and neck",
  "Face and jaw",
  "Chest and back",
  "Stomach",
  "Buttocks and thighs",
  "Calves and feet",
];

const TENSE_SECONDS = 5;
const RELEASE_SECONDS = 10;

function ProgressiveMuscleRelaxation() {
  const [running, setRunning] = useState(false);
  const [groupIndex, setGroupIndex] = useState(0);
  const [action, setAction] = useState<"tense" | "release">("tense");
  const [secondsLeft, setSecondsLeft] = useState(TENSE_SECONDS);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!running) return;

    const timeout = setTimeout(() => {
      if (secondsLeft > 1) {
        setSecondsLeft(secondsLeft - 1);
        return;
      }

      if (action === "tense") {
        setAction("release");
        setSecondsLeft(RELEASE_SECONDS);
        return;
      }

      if (groupIndex === MUSCLE_GROUPS.length - 1) {
        setRunning(false);
        setDone(true);
        return;
      }

      setGroupIndex(groupIndex + 1);
      setAction("tense");
      setSecondsLeft(TENSE_SECONDS);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [running, action, groupIndex, secondsLeft]);

  const reset = () => {
    setRunning(false);
    setGroupIndex(0);
    setAction("tense");
    setSecondsLeft(TENSE_SECONDS);
    setDone(false);
  };

  if (done) {
    return (
      <div className="border border-zinc-800 bg-zinc-950/40 p-8 text-center">
        <p className="text-4xl" aria-hidden>
          💪
        </p>
        <h3 className="mt-4 text-xl font-semibold text-zinc-50">
          Every muscle group released.
        </h3>
        <p className="mt-2 text-zinc-400">
          Take a slow breath and notice the difference between tension and release across your whole body.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 bg-[#a29cff] px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
        >
          Start again
        </button>
      </div>
    );
  }

  const totalSeconds = action === "tense" ? TENSE_SECONDS : RELEASE_SECONDS;
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100;

  return (
    <div className="border border-zinc-800 bg-zinc-950/40 p-8">
      <div className="mb-6 flex items-center justify-between text-sm text-zinc-500">
        <span>
          Group {groupIndex + 1} of {MUSCLE_GROUPS.length}
        </span>
        <span>{running ? "In progress" : "Paused"}</span>
      </div>

      <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Now focus on</p>
      <h3 className="mt-1 text-2xl font-semibold text-zinc-50">{MUSCLE_GROUPS[groupIndex]}</h3>

      <div className="mt-8 text-center">
        <p className="text-lg font-semibold" style={{ color: action === "tense" ? "#f4b8b8" : ACCENT }}>
          {action === "tense" ? "Tense - squeeze gently" : "Release - let it go"}
        </p>
        <p className="mt-2 text-6xl font-bold text-zinc-50">{secondsLeft}</p>
      </div>

      <div className="mt-6 h-2 w-full bg-zinc-800" aria-hidden>
        <div
          className="h-2"
          style={{
            width: `${progress}%`,
            background: action === "tense" ? "#f4b8b8" : ACCENT,
            transition: "width 1s linear",
          }}
        />
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <button
          type="button"
          onClick={() => setRunning((prev) => !prev)}
          className="bg-[#a29cff] px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
        >
          {running ? "Pause" : groupIndex > 0 || action === "release" ? "Resume" : "Start"}
        </button>
        <button
          type="button"
          onClick={reset}
          className="border border-zinc-700 px-6 py-3 text-sm font-semibold text-zinc-200 transition-colors hover:border-[#a29cff] hover:text-[#a29cff]"
        >
          Reset
        </button>
      </div>

      <p className="mt-6 text-center text-xs text-zinc-500">
        Tense the muscle group for {TENSE_SECONDS} seconds, then let go and rest for {RELEASE_SECONDS}. Never strain - a gentle squeeze is enough.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cognitive Journaling                                                */
/* ------------------------------------------------------------------ */

const JOURNAL_STORAGE_KEY = "classic-exercises:journal";

type JournalEntry = {
  id: string;
  createdAt: string;
  situation: string;
  thought: string;
  emotion: string;
  intensityBefore: number;
  evidenceFor: string;
  evidenceAgainst: string;
  balancedThought: string;
  intensityAfter: number;
};

const EMPTY_FORM = {
  situation: "",
  thought: "",
  emotion: "",
  intensityBefore: 50,
  evidenceFor: "",
  evidenceAgainst: "",
  balancedThought: "",
  intensityAfter: 50,
};

function CognitiveJournaling() {
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(JOURNAL_STORAGE_KEY);
      if (raw) setEntries(JSON.parse(raw) as JournalEntry[]);
    } catch {
      // Ignore malformed or unavailable storage.
    }
  }, []);

  const persist = (next: JournalEntry[]) => {
    setEntries(next);
    try {
      window.localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage may be full or unavailable; keep the in-memory copy.
    }
  };

  const update = <K extends keyof typeof EMPTY_FORM>(
    key: K,
    value: (typeof EMPTY_FORM)[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const canSave = form.situation.trim() !== "" || form.thought.trim() !== "";

  const save = () => {
    if (!canSave) return;
    const entry: JournalEntry = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : String(Date.now()),
      createdAt: new Date().toISOString(),
      ...form,
    };
    persist([entry, ...entries]);
    setForm({ ...EMPTY_FORM });
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2500);
  };

  const remove = (id: string) => {
    persist(entries.filter((entry) => entry.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="border border-zinc-800 bg-zinc-950/40 p-8">
        <div className="space-y-6">
          <Field
            label="The situation"
            hint="What happened, or what are you anticipating? Stick to the facts."
          >
            <textarea
              value={form.situation}
              onChange={(e) => update("situation", e.target.value)}
              rows={2}
              placeholder="e.g. I have to introduce myself in a meeting tomorrow."
              className={TEXTAREA_CLASS}
            />
          </Field>

          <Field
            label="The automatic thought"
            hint="What went through your mind? What are you afraid will happen?"
          >
            <textarea
              value={form.thought}
              onChange={(e) => update("thought", e.target.value)}
              rows={2}
              placeholder="e.g. Everyone will think I'm awkward and judge me."
              className={TEXTAREA_CLASS}
            />
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="The emotion" hint="Name the main feeling.">
              <input
                type="text"
                value={form.emotion}
                onChange={(e) => update("emotion", e.target.value)}
                placeholder="e.g. Anxious"
                className={INPUT_CLASS}
              />
            </Field>
            <IntensityField
              label="Intensity before"
              value={form.intensityBefore}
              onChange={(v) => update("intensityBefore", v)}
            />
          </div>

          <Field
            label="Evidence for the thought"
            hint="What genuinely supports this thought?"
          >
            <textarea
              value={form.evidenceFor}
              onChange={(e) => update("evidenceFor", e.target.value)}
              rows={2}
              placeholder="Facts that back it up..."
              className={TEXTAREA_CLASS}
            />
          </Field>

          <Field
            label="Evidence against the thought"
            hint="What doesn't fit? Have things gone better before?"
          >
            <textarea
              value={form.evidenceAgainst}
              onChange={(e) => update("evidenceAgainst", e.target.value)}
              rows={2}
              placeholder="Facts that don't fit..."
              className={TEXTAREA_CLASS}
            />
          </Field>

          <Field
            label="A more balanced thought"
            hint="Given both sides, what's a fairer, kinder way to see this?"
          >
            <textarea
              value={form.balancedThought}
              onChange={(e) => update("balancedThought", e.target.value)}
              rows={2}
              placeholder="e.g. I might feel nervous, but people are usually focused on themselves, and I've gotten through this before."
              className={TEXTAREA_CLASS}
            />
          </Field>

          <IntensityField
            label="Intensity now"
            value={form.intensityAfter}
            onChange={(v) => update("intensityAfter", v)}
          />

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={save}
              disabled={!canSave}
              className="bg-[#a29cff] px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save entry
            </button>
            {justSaved && (
              <span className="text-sm text-[#a29cff]">Saved to this device.</span>
            )}
          </div>
          <p className="text-xs text-zinc-500">
            Entries are stored only in this browser, never uploaded.
          </p>
        </div>
      </div>

      {entries.length > 0 && (
        <div>
          <h3 className="mb-4 text-lg font-semibold text-zinc-50">Past entries</h3>
          <div className="space-y-4">
            {entries.map((entry) => (
              <div key={entry.id} className="border border-zinc-800 bg-zinc-950/40 p-5">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm font-medium text-zinc-100">
                    {entry.situation || "(no situation noted)"}
                  </p>
                  <button
                    type="button"
                    onClick={() => remove(entry.id)}
                    className="shrink-0 text-xs text-zinc-500 transition-colors hover:text-red-400"
                  >
                    Delete
                  </button>
                </div>
                {entry.balancedThought && (
                  <p className="mt-2 text-sm text-zinc-400">
                    <span className="text-[#a29cff]">Balanced thought: </span>
                    {entry.balancedThought}
                  </p>
                )}
                <p className="mt-3 text-xs text-zinc-500">
                  {new Date(entry.createdAt).toLocaleString()} · intensity {entry.intensityBefore} → {entry.intensityAfter}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const INPUT_CLASS =
  "w-full border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus:border-[#a29cff]";
const TEXTAREA_CLASS = `${INPUT_CLASS} resize-y`;

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-zinc-200">{label}</span>
      {hint && <span className="mt-1 block text-xs text-zinc-500">{hint}</span>}
      <div className="mt-2">{children}</div>
    </label>
  );
}

function IntensityField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-zinc-200">{label}</span>
      <div className="mt-3 flex items-center gap-3">
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-1 w-full accent-[#a29cff]"
        />
        <span className="w-10 shrink-0 text-right text-sm font-semibold text-[#a29cff]">
          {value}
        </span>
      </div>
    </label>
  );
}