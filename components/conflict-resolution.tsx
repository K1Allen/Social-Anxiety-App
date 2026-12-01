
"use client";

import { useState } from "react";
import { createConflict } from "@/app/actions/conflicts";

const questions = [
  {
    key: "what_happened",
    title: "What happened?",
    description:
      "Describe the disagreement or situation you experienced.",
    placeholder:
      "Explain what happened in your own words...",
  },
  {
    key: "feelings",
    title: "How did you feel?",
    description:
      "Think about the emotions you experienced during or after the situation.",
    placeholder:
      "I felt frustrated, upset, ignored...",
  },
  {
    key: "perceived_cause",
    title: "What do you think caused the disagreement?",
    description:
      "What do you think led to the situation? Consider different perspectives.",
    placeholder:
      "I think the disagreement started because...",
  },
  {
    key: "desired_outcome",
    title: "What would you like to happen?",
    description:
      "Think about what would help you move forward.",
    placeholder:
      "I would like us to understand each other...",
  },
] as const;

type Answers = {
  what_happened: string;
  feelings: string;
  perceived_cause: string;
  desired_outcome: string;
};

const initialAnswers: Answers = {
  what_happened: "",
  feelings: "",
  perceived_cause: "",
  desired_outcome: "",
};

export default function ConflictResolution() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(initialAnswers);

  const currentQuestion = questions[step];
  const currentAnswer = answers[currentQuestion.key];

  function updateAnswer(value: string) {
    setAnswers((previous) => ({
      ...previous,
      [currentQuestion.key]: value,
    }));
  }

  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-2xl shadow-black/20 lg:p-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.3em] text-[#a29cff]">
          Guided reflection
        </p>

        <div className="mt-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-zinc-50">
            Step {step + 1} of {questions.length}
          </h2>

          <span className="text-sm text-zinc-400">
            {Math.round(((step + 1) / questions.length) * 100)}%
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-purple-500 transition-all duration-300"
            style={{
              width: `${((step + 1) / questions.length) * 100}%`,
            }}
          />
        </div>
      </div>

      <form action={createConflict}>
        {questions.map((question) => (
          <input
            key={question.key}
            type="hidden"
            name={question.key}
            value={answers[question.key]}
          />
        ))}

        <div className="min-h-64">
          <h3 className="text-2xl font-bold text-zinc-50">
            {currentQuestion.title}
          </h3>

          <p className="mt-3 text-sm leading-6 text-zinc-400">
            {currentQuestion.description}
          </p>

          <textarea
            value={currentAnswer}
            onChange={(event) => updateAnswer(event.target.value)}
            placeholder={currentQuestion.placeholder}
            rows={6}
            maxLength={3000}
            className="mt-6 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-4 text-zinc-100 placeholder:text-zinc-600 focus:border-[#a29cff] focus:outline-none"
          />

          <p className="mt-2 text-right text-xs text-zinc-500">
            {currentAnswer.length}/3000 characters
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-between gap-4">
          <button
            type="button"
            onClick={() => setStep((previous) => previous - 1)}
            disabled={step === 0}
            className="rounded-lg border border-zinc-700 px-5 py-3 text-sm text-zinc-300 transition hover:border-[#a29cff] disabled:cursor-not-allowed disabled:opacity-30"
          >
            Back
          </button>

          {step < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((previous) => previous + 1)}
              disabled={!currentAnswer.trim()}
              className="rounded-lg bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continue
            </button>
          ) : (
            <button
              type="submit"
              disabled={!currentAnswer.trim()}
              className="rounded-lg bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Submit Reflection
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
