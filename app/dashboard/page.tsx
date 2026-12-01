
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ratingStatus, type Relationship } from "@/lib/relationships";

type SocialGoal = {
  id: string;
  title: string;
  completed: boolean;
};

function getWeekStart() {
  const today = new Date();
  const day = today.getUTCDay();
  const difference = (day + 6) % 7;

  today.setUTCDate(today.getUTCDate() - difference);

  return today.toISOString().slice(0, 10);
}

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Retrieve relationships.
  const { data: relationshipData, error: relationshipError } =
    await supabase
      .from("relationships")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

  const relationships = (relationshipData ?? []) as Relationship[];

  const total = relationships.length;

  const healthy = relationships.filter(
    (relationship) => relationship.rating >= 6
  ).length;

  const needsAttention = relationships.filter(
    (relationship) => relationship.rating < 4
  ).length;

  const recent = relationships.slice(0, 5);

  // Retrieve this week's social goals.
  const weekStart = getWeekStart();

  const { data: goalData, error: goalsError } = await supabase
    .from("social_goals")
    .select("id, title, completed")
    .eq("user_id", user.id)
    .eq("week_start", weekStart)
    .order("created_at", { ascending: false });

  const goals = (goalData ?? []) as SocialGoal[];

  const completedGoals = goals.filter((goal) => goal.completed).length;

  const pendingGoals = goals.length - completedGoals;

  const goalProgress =
    goals.length > 0
      ? Math.round((completedGoals / goals.length) * 100)
      : 0;

  const stats = [
    { label: "Relationships", value: total },
    { label: "Healthy", value: healthy },
    { label: "Needs attention", value: needsAttention },
  ];

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 lg:px-10">

      {/* Dashboard heading */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">
            Overview
          </p>

          <h1 className="mt-2 text-4xl font-semibold text-zinc-50">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            Keep track of your progress and personal goals.
          </p>
        </div>

        <Link
          href="/relationships/new"
          className="border border-[#a29cff] bg-[#a29cff] px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
        >
          + Add relationship
        </Link>
      </div>

      {/* Relationship statistics */}
      <section>
        <h2 className="mb-4 text-xl font-semibold text-zinc-50">
          Relationship Overview
        </h2>

        {relationshipError && (
          <p className="mb-4 border border-red-900 bg-red-950 p-3 text-sm text-red-300">
            Couldn't load relationship statistics.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="border border-zinc-800 bg-zinc-900 p-6"
            >
              <h3 className="text-sm font-medium text-zinc-400">
                {stat.label}
              </h3>

              <p className="mt-2 text-3xl font-semibold text-zinc-50">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Weekly goals overview */}
      <section className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 lg:p-8">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#a29cff]">
              Personal development
            </p>

            <h2 className="mt-2 text-2xl font-semibold text-zinc-50">
              Weekly Goals
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              Small steps toward building social confidence.
            </p>
          </div>

          <Link
            href="/goals"
            className="border border-[#a29cff] px-4 py-2 text-sm font-medium text-[#a29cff] transition hover:bg-[#a29cff] hover:text-zinc-950"
          >
            View all goals →
          </Link>
        </div>

        {goalsError ? (
          <p className="mt-6 border border-red-900 bg-red-950 p-4 text-sm text-red-300">
            Couldn't load your weekly goals.
          </p>
        ) : goals.length === 0 ? (
          <div className="mt-6 border border-dashed border-zinc-700 bg-zinc-950/50 p-8 text-center">
            <h3 className="text-lg font-semibold text-zinc-100">
              No goals set for this week
            </h3>

            <p className="mt-2 text-sm text-zinc-400">
              Start with a small, achievable social goal.
            </p>

            <Link
              href="/goals"
              className="mt-5 inline-block rounded-lg bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
            >
              Create Weekly Goals
            </Link>
          </div>
        ) : (
          <>
            {/* Goal statistics */}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="border border-zinc-800 bg-zinc-950 p-4">
                <p className="text-sm text-zinc-400">Total Goals</p>
                <p className="mt-2 text-2xl font-semibold text-zinc-50">
                  {goals.length}
                </p>
              </div>

              <div className="border border-zinc-800 bg-zinc-950 p-4">
                <p className="text-sm text-zinc-400">Completed</p>
                <p className="mt-2 text-2xl font-semibold text-green-400">
                  {completedGoals}
                </p>
              </div>

              <div className="border border-zinc-800 bg-zinc-950 p-4">
                <p className="text-sm text-zinc-400">Remaining</p>
                <p className="mt-2 text-2xl font-semibold text-zinc-50">
                  {pendingGoals}
                </p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-medium text-zinc-300">
                  Weekly progress
                </p>

                <p className="text-sm font-semibold text-[#a29cff]">
                  {goalProgress}%
                </p>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full rounded-full bg-[#a29cff] transition-all"
                  style={{ width: `${goalProgress}%` }}
                />
              </div>
            </div>

            {/* Goal list */}
            <div className="mt-8">
              <h3 className="mb-4 text-lg font-semibold text-zinc-100">
                Your Goals
              </h3>

              <div className="space-y-3">
                {goals.slice(0, 4).map((goal) => (
                  <div
                    key={goal.id}
                    className="flex items-center gap-3 border border-zinc-800 bg-zinc-950 p-4"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${
                        goal.completed
                          ? "border-[#a29cff] bg-[#a29cff] text-zinc-950"
                          : "border-zinc-600 text-transparent"
                      }`}
                    >
                      ✓
                    </span>

                    <p
                      className={`text-sm ${
                        goal.completed
                          ? "text-zinc-500 line-through"
                          : "text-zinc-200"
                      }`}
                    >
                      {goal.title}
                    </p>

                    <span className="ml-auto text-xs text-zinc-500">
                      {goal.completed ? "Completed" : "Pending"}
                    </span>
                  </div>
                ))}
              </div>

              {goals.length > 4 && (
                <Link
                  href="/goals"
                  className="mt-4 inline-block text-sm text-[#a29cff] hover:text-zinc-100"
                >
                  View {goals.length - 4} more goals →
                </Link>
              )}
            </div>
          </>
        )}
      </section>

      {/* Recent relationships */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-zinc-50">
            Recent Relationships
          </h2>

          <Link
            href="/relationships"
            className="text-sm text-[#a29cff] transition-colors hover:text-zinc-100"
          >
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="mt-4 border border-dashed border-zinc-800 bg-zinc-900 p-8 text-center text-sm text-zinc-400">
            No relationships yet.{" "}
            <Link
              href="/relationships/new"
              className="text-[#a29cff] hover:text-zinc-100"
            >
              Add your first one.
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-3">
            {recent.map((relationship) => {
              const status = ratingStatus(relationship.rating);

              return (
                <Link
                  key={relationship.id}
                  href={`/relationships/${relationship.id}`}
                  className="flex items-center justify-between border border-zinc-800 bg-zinc-900 p-4 transition-colors hover:border-[#a29cff]"
                >
                  <div>
                    <p className="font-medium text-zinc-100">
                      {relationship.name}
                    </p>

                    <p className="text-sm text-zinc-500">
                      {relationship.type}
                    </p>
                  </div>

                  <span
                    className={`border px-3 py-1 text-xs font-medium ${status.badge}`}
                  >
                    {status.label} · {relationship.rating}/10
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

    </main>
  );
}
