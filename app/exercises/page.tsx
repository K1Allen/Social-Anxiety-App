import { createClient } from "@/lib/supabase/server";
import { generateExercises } from "@/app/actions/exercises";
import ExercisesWorkspace from "../../components/exercises-workspace";

type Exercise = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  difficulty: string;
};

export default async function ExercisesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let exercises: Exercise[] = [];

  if (user) {
    const { data } = await supabase
      .from("exercises")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    exercises = (data ?? []) as Exercise[];
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-zinc-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <section className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-2xl shadow-black/20 lg:p-8">
          <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">
                Personalized track
              </p>
              <h1 className="mt-2 text-4xl font-bold text-zinc-50">
                Your Exercises
              </h1>
              <p className="mt-2 max-w-2xl text-zinc-400">
                Personalized exercises generated from your questionnaire.
              </p>
            </div>

            <form
              action={async () => {
                "use server";

                await generateExercises();
              }}
            >
              <button
                type="submit"
                className="rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-700"
              >
                Generate Personalized Exercises
              </button>
            </form>
          </div>

          {exercises.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-8">
              <h2 className="text-xl font-semibold text-zinc-50">
                No Exercises Yet
              </h2>

              <p className="mt-3 text-zinc-400">
                Click &apos;Generate Personalized Exercises&apos; to create your first
                personalized exercise plan.
              </p>
            </div>
          ) : null}
        </section>

        <ExercisesWorkspace exercises={exercises} />
      </div>
    </main>
  );
}