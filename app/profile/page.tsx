import Link from "next/link";
import { redirect } from "next/navigation";
import { updateProfile } from "@/app/actions/auth";
import { createClient } from "@/lib/supabase/server";

function formatDate(value?: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [consentResult, questionnaireResult] = await Promise.all([
    supabase.from("consent_settings").select("id").eq("user_id", user.id).maybeSingle(),
    supabase.from("questionnaire_responses").select("id").eq("user_id", user.id).maybeSingle(),
  ]);

  const displayName =
    (user.user_metadata?.display_name as string | undefined)?.trim() ||
    user.email?.split("@")[0] ||
    "You";

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">Account</p>
          <h1 className="mt-2 text-4xl font-semibold text-zinc-50">Profile</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">
            Keep your account details grounded in the same calm, supportive experience you use throughout the app.
          </p>
        </div>
        <Link
          href="/settings"
          className="border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-100 transition-colors hover:border-[#a29cff] hover:text-[#a29cff]"
        >
          Manage settings
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="border border-zinc-800 bg-zinc-900 p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#a29cff]">Your details</p>
              <h2 className="mt-2 text-2xl font-semibold text-zinc-50">{displayName}</h2>
            </div>
            <span className="rounded-full border border-[#a29cff]/40 bg-[#a29cff]/10 px-3 py-1 text-sm font-medium text-[#a29cff]">
              Active
            </span>
          </div>

          <form
            action={async (formData) => {
              "use server";

              await updateProfile(formData);
            }}
            className="mt-8 space-y-5"
          >
            <div>
              <label htmlFor="displayName" className="mb-2 block text-sm font-medium text-zinc-300">
                Display name
              </label>
              <input
                id="displayName"
                name="displayName"
                defaultValue={displayName}
                required
                className="w-full border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-[#a29cff] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-zinc-300">
                Email address
              </label>
              <input
                id="email"
                value={user.email ?? ""}
                readOnly
                className="w-full cursor-not-allowed border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm text-zinc-400"
              />
            </div>

            <button
              type="submit"
              className="border border-[#a29cff] bg-[#a29cff] px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
            >
              Save changes
            </button>
          </form>
        </section>

        <aside className="space-y-6">
          <div className="border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-lg font-semibold text-zinc-50">Account snapshot</h3>
            <dl className="mt-5 space-y-3 text-sm text-zinc-400">
              <div className="flex items-center justify-between gap-4">
                <dt>Joined</dt>
                <dd className="text-zinc-100">{formatDate(user.created_at)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt>Last sign-in</dt>
                <dd className="text-zinc-100">{formatDate(user.last_sign_in_at)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt>Consent</dt>
                <dd className="text-zinc-100">{consentResult.data ? "Complete" : "Pending"}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt>Questionnaire</dt>
                <dd className="text-zinc-100">{questionnaireResult.data ? "Complete" : "Pending"}</dd>
              </div>
            </dl>
          </div>

          <div className="border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-lg font-semibold text-zinc-50">What you can do next</h3>
            <ul className="mt-5 space-y-3 text-sm text-zinc-400">
              <li>• Review your current support settings.</li>
              <li>• Revisit the onboarding questionnaire if you want to update your goals.</li>
              <li>• Track relationships and practise exercises from the dashboard.</li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/questionnaire" className="text-sm text-[#a29cff] transition-colors hover:text-zinc-100">
                Update questionnaire
              </Link>
              <Link href="/dashboard" className="text-sm text-[#a29cff] transition-colors hover:text-zinc-100">
                Open dashboard
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}