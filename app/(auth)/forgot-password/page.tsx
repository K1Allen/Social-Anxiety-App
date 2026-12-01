
"use client";

import Link from "next/link";
import { useState } from "react";
import { requestPasswordReset } from "@/app/actions/auth";

export default function ForgotPasswordPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setSuccess(false);
    setLoading(true);

    try {
      const result = await requestPasswordReset(formData);

      if (result && "error" in result && typeof result.error === "string") {
        setError(result.error);
        return;
      }

      if (result && "success" in result && result.success) {
        setSuccess(true);
      }
    } catch {
      setError("Something went wrong. Please try again.");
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
            Forgot Password?
          </h1>

          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Enter your registered email address and we'll send you a link to
            reset your password.
          </p>

          {success && (
            <div
              role="status"
              className="mt-6 border border-emerald-800 bg-emerald-950/40 p-4"
            >
              <p className="font-semibold text-emerald-300">
                Check your email!
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                If an account exists with that email, we've sent a password
                reset link. Please check your inbox and Spam or Junk folder.
              </p>
            </div>
          )}

          <form action={handleSubmit} className="mt-8 space-y-5">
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
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Remember your password?{" "}
            <Link
              href="/login"
              className="text-[#a29cff] hover:underline"
            >
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
