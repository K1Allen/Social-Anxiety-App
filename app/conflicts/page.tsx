
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ConflictResolution from "@/components/conflict-resolution";
import { retryConflictReflection } from "@/app/actions/conflicts";

type ConflictEntry = {
  id: string;
  what_happened: string;
  feelings: string;
  perceived_cause: string;
  desired_outcome: string;
  reflection_summary: string | null;
  suggested_next_steps: string[] | null;
  ai_status: "pending" | "completed" | "failed";
  created_at: string;
};

type Props = {
  searchParams: Promise<{
    id?: string;
    ai?: string;
    error?: string;
  }>;
};

export default async function ConflictsPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Retrieve previous reflections.
  const { data: history, error: historyError } = await supabase
    .from("conflicts")
    .select("id, what_happened, ai_status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5);

  if (historyError) {
    console.error("Unable to load conflict history:", historyError);
  }

  // Retrieve the selected reflection.
  let selectedConflict: ConflictEntry | null = null;

  if (params.id) {
    const { data, error } = await supabase
      .from("conflicts")
      .select("*")
      .eq("id", params.id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Unable to load conflict:", error);
    }

    selectedConflict = data as ConflictEntry | null;
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-zinc-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">

        <section className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-2xl shadow-black/20 lg:p-8">

          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">
              Relationship support
            </p>

            <h1 className="mt-2 text-4xl font-bold text-zinc-50">
              Guided Conflict Resolution
            </h1>

            <p className="mt-3 max-w-2xl text-zinc-400">
              Take a moment to reflect on a difficult interaction,
              understand your feelings, and explore ways to move forward.
            </p>
          </div>

          {params.error && (
            <div className="mb-6 rounded-lg border border-red-900 bg-red-950/50 p-4 text-sm text-red-300">
              {params.error === "missing-fields"
                ? "Please answer all questions before submitting."
                : params.error === "too-long"
                  ? "One or more answers exceed the character limit."
                  : params.error === "save-failed"
                    ? "Your reflection could not be saved. Please try again."
                    : "Something went wrong. Please try again."}
            </div>
          )}

          {selectedConflict ? (
            <div className="space-y-6">

              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-6">

                <p className="text-xs uppercase tracking-wider text-[#a29cff]">
                  Your reflection
                </p>

                <h2 className="mt-3 text-2xl font-semibold">
                  Reflection Summary
                </h2>

                {selectedConflict.ai_status === "completed" ? (
                  <>
                    <p className="mt-4 leading-7 text-zinc-300">
                      {selectedConflict.reflection_summary}
                    </p>

                    <h3 className="mt-8 text-lg font-semibold">
                      Suggested Next Steps
                    </h3>

                    <ul className="mt-4 space-y-3">
                      {(selectedConflict.suggested_next_steps ?? []).map(
                        (item, index) => (
                          <li
                            key={index}
                            className="rounded-lg border border-zinc-800 bg-zinc-900 p-4 text-zinc-300"
                          >
                            <span className="mr-2 text-[#a29cff]">
                              {index + 1}.
                            </span>
                            {item}
                          </li>
                        )
                      )}
                    </ul>
                  </>
                ) : (
                  <div className="mt-4">
                    <p className="text-zinc-400">
                      {selectedConflict.ai_status === "pending"
                        ? "Your answers are saved. The AI reflection is still pending."
                        : "Your journal responses were saved, but the AI reflection could not be generated. Your answers are still available."}
                    </p>

                    <form
                      action={retryConflictReflection}
                      className="mt-5"
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={selectedConflict.id}
                      />

                      <button
                        type="submit"
                        className="rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-700"
                      >
                        Retry AI Reflection
                      </button>
                    </form>
                  </div>
                )}
              </div>

              <Link
                href="/conflicts"
                className="inline-block rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-700"
              >
                Start New Reflection
              </Link>

            </div>
          ) : (
            <>
              {params.id && (
                <p className="mb-6 text-sm text-amber-400">
                  This reflection could not be found.
                </p>
              )}

              <ConflictResolution />
            </>
          )}

        </section>

        <section>
          <h2 className="mb-5 text-2xl font-semibold text-zinc-50">
            Previous Reflections
          </h2>

          {!history || history.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
              <p className="text-zinc-400">
                Your saved reflections will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {history.map((entry) => (
                <Link
                  key={entry.id}
                  href={`/conflicts?id=${entry.id}`}
                  className="block rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-[#a29cff]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-medium text-zinc-100">
                      {entry.what_happened.slice(0, 100)}
                      {entry.what_happened.length > 100 ? "..." : ""}
                    </p>

                    <span className="text-xs text-[#a29cff]">
                      {entry.ai_status}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-zinc-500">
                    {new Date(entry.created_at).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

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
