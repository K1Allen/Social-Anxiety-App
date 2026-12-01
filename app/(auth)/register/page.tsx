
"use client";

import Link from "next/link";
import { useState } from "react";
import { signUp } from "@/app/actions/auth";

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [successEmail, setSuccessEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setSuccessEmail(null);
    setLoading(true);

    const email = String(formData.get("email") ?? "").trim();

    try {
      const result = await signUp(formData);

      if (
        result &&
        "error" in result &&
        typeof result.error === "string"
      ) {
        setError(result.error);
        return;
      }

      if (
        result &&
        "success" in result &&
        result.success === true
      ) {
        setSuccessEmail(email);
      }
    } catch {
      setError("Unable to create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-12 text-zinc-100">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] w-full max-w-md items-center">
        <div className="w-full border border-zinc-800 bg-zinc-900 p-8">
          <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#a29cff]">
            Social Anxiety App
          </p>

          <h1 className="text-3xl font-semibold text-zinc-50">
            Create your account
          </h1>

          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Start with a consent-first onboarding flow.
          </p>

          {successEmail && (
            <div
              role="status"
              className="mt-6 border border-emerald-800 bg-emerald-950/40 p-4"
            >
              <p className="font-semibold text-emerald-300">
                Check your email!
              </p>

              <p className="mt-2 text-sm leading-6 text-zinc-300">
                We've sent a verification email to {successEmail}.
                Please check your inbox and click the verification link
                to activate your account.
              </p>

              <p className="mt-2 text-sm text-zinc-400">
                If you don't see it, please check your Spam or Junk folder.
              </p>
            </div>
          )}

          <form action={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="displayName"
                className="mb-2 block text-sm font-medium text-zinc-300"
              >
                Display Name
              </label>
              <input
                id="displayName"
                name="displayName"
                type="text"
                required
                placeholder="Your name"
                className="w-full border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-[#a29cff] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-zinc-300"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                className="w-full border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-[#a29cff] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-zinc-300"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                placeholder="Minimum 6 characters"
                minLength={6}
                className="w-full border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-[#a29cff] focus:outline-none"
              />
            </div>

            {error && (
              <p className="border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full border border-[#a29cff] bg-[#a29cff] px-4 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Already have an account?{" "}
            <Link href="/login" className="text-[#a29cff] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
