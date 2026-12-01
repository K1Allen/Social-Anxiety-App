
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WeeklyGoals from "@/components/weekly-goals";

type SocialGoal = {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  week_start: string;
  created_at: string;
};

function getWeekStart() {
  const today = new Date();
  const day = today.getUTCDay();
  const difference = (day + 6) % 7;

  today.setUTCDate(today.getUTCDate() - difference);

  return today.toISOString().slice(0, 10);
}

export default async function GoalsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const weekStart = getWeekStart();

  // Retrieve this week's goals for the logged-in user.
  const { data, error } = await supabase
    .from("social_goals")
    .select("*")
    .eq("user_id", user.id)
    .eq("week_start", weekStart)
    .order("created_at", { ascending: false });

  const goals = (data ?? []) as SocialGoal[];

  const formattedWeek = new Date(
    `${weekStart}T12:00:00Z`
  ).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-zinc-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">

        {/* Page heading */}
        <section>
          <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">
            Personal development
          </p>

          <h1 className="mt-2 text-4xl font-bold text-zinc-50">
            Weekly Social Goals
          </h1>

          <p className="mt-3 max-w-2xl text-zinc-400">
            Set small, achievable goals to practice social
            interactions and build confidence at your own pace.
          </p>

          <p className="mt-3 text-sm text-zinc-500">
            Week starting {formattedWeek}
          </p>
        </section>

        {/* Database error */}
        {error && (
          <div className="border border-red-900 bg-red-950/40 p-4 text-sm text-red-300">
            Couldn't load your goals: {error.message}
          </div>
        )}

        {/* Interactive goals component */}
        <WeeklyGoals goals={goals} />

        {/* Navigation */}
        <div className="border-t border-zinc-800 pt-6">
          <Link
            href="/dashboard"
            className="text-sm text-zinc-400 transition hover:text-[#a29cff]"
          >
            ← Back to Dashboard
          </Link>
        </div>

      </div>
    </main>
  );
}
