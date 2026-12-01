import Link from "next/link";

export default function Home() {
  const highlights = [
    "A simple way to get started and move through the app without confusion.",
    "Tools for tracking relationships, reflecting on patterns, and practicing next steps.",
    "A privacy-aware experience with consent and onboarding built into the flow.",
  ];

  return (
    <main className="relative overflow-hidden bg-zinc-950 text-zinc-100">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(circle_at_top,rgba(162,156,255,0.18),transparent_58%)]" />
      <div className="pointer-events-none absolute right-[-8rem] top-24 h-72 w-72 rounded-full bg-[#a29cff]/10 blur-3xl" />
      <div className="pointer-events-none absolute left-[-6rem] top-1/2 h-64 w-64 rounded-full bg-fuchsia-400/5 blur-3xl" />

      <section className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-8 lg:px-10">
        <header className="flex items-center justify-between border border-zinc-800/90 bg-zinc-950/80 px-5 py-4 backdrop-blur">
          <p className="text-sm uppercase tracking-[0.3em] text-[#a29cff]">
            Social Anxiety App
          </p>
          <div className="flex items-center gap-3 text-sm">
            <Link
              href="/login"
              className="border border-zinc-700 px-4 py-2 text-zinc-200 transition-colors hover:border-[#a29cff] hover:text-[#a29cff]"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="border border-[#a29cff] bg-[#a29cff] px-4 py-2 font-medium text-zinc-950 transition-colors hover:bg-zinc-100"
            >
              Get Started
            </Link>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="space-y-8">
            <p className="max-w-fit border border-zinc-800 bg-zinc-950/70 px-4 py-2 text-xs uppercase tracking-[0.35em] text-zinc-400 backdrop-blur">
              Welcome to your new calm space
            </p>
            <div className="space-y-5">
              <h1 className="max-w-3xl text-5xl font-semibold leading-tight tracking-tight text-balance lg:text-7xl">
                A calmer way to understand your relationships and take the next step.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-zinc-300 lg:text-xl">
                Social Anxiety App helps users start with confidence. It brings together a guided
                onboarding flow, relationship tracking, and practical exercises in one private place.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/register"
                className="border border-[#a29cff] bg-[#a29cff] px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
              >
                Get Started
              </Link>
              <Link
                href="/login"
                className="border border-zinc-700 px-6 py-3 text-sm font-semibold text-zinc-100 transition-colors hover:border-[#a29cff] hover:text-[#a29cff]"
              >
                Sign In
              </Link>
            </div>

            <p className="max-w-2xl text-sm leading-6 text-zinc-400">
              Start by creating an account, then move through consent, onboarding, and the rest of
              the app at your own pace.
            </p>
          </div>

          <div className="grid gap-4">
            <div className="border border-zinc-800 bg-zinc-900/85 p-6 shadow-2xl shadow-black/20">
              <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
                What you can do
              </p>
              <p className="mt-4 text-2xl font-semibold text-zinc-100">
                Track relationships, reflect on patterns, and follow exercises that help you move
                forward.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-1">
              {highlights.map((item) => (
                <div key={item} className="border border-zinc-800 bg-zinc-900/80 p-5 text-sm leading-6 text-zinc-300">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-800 px-6 py-10 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-sm text-zinc-500 md:flex-row md:items-center md:justify-between">
          <p>Social Anxiety App is a class project focused on consent and relationship support.</p>
          <p>This app does not replace therapy, crisis care, or professional mental health treatment.</p>
        </div>
      </footer>
    </main>
  );
}