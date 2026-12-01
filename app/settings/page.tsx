"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type SettingsState = {
  reminders: boolean;
  weeklySummary: boolean;
  privateMode: boolean;
  compactCards: boolean;
  reminderCadence: "off" | "daily" | "weekly";
  focusArea: "connections" | "confidence" | "conflict";
};

type SettingsRow = {
  reminders: boolean;
  weekly_summary: boolean;
  private_mode: boolean;
  compact_cards: boolean;
  reminder_cadence: SettingsState["reminderCadence"];
  focus_area: SettingsState["focusArea"];
  updated_at: string;
};

const defaultSettings: SettingsState = {
  reminders: true,
  weeklySummary: true,
  privateMode: false,
  compactCards: false,
  reminderCadence: "weekly",
  focusArea: "connections",
};

function toRow(settings: SettingsState): SettingsRow {
  return {
    reminders: settings.reminders,
    weekly_summary: settings.weeklySummary,
    private_mode: settings.privateMode,
    compact_cards: settings.compactCards,
    reminder_cadence: settings.reminderCadence,
    focus_area: settings.focusArea,
    updated_at: new Date().toISOString(),
  };
}

function fromRow(row: Partial<SettingsRow> | null | undefined): SettingsState {
  return {
    reminders: row?.reminders ?? defaultSettings.reminders,
    weeklySummary: row?.weekly_summary ?? defaultSettings.weeklySummary,
    privateMode: row?.private_mode ?? defaultSettings.privateMode,
    compactCards: row?.compact_cards ?? defaultSettings.compactCards,
    reminderCadence: row?.reminder_cadence ?? defaultSettings.reminderCadence,
    focusArea: row?.focus_area ?? defaultSettings.focusArea,
  };
}

export default function SettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<SettingsState>(() => {
    return defaultSettings;
  });
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<"loading" | "saved" | "saving" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!active) {
        return;
      }

      if (userError) {
        setError(userError.message);
        setLoading(false);
        setSyncStatus("error");
        return;
      }

      if (!user) {
        router.replace("/login");
        return;
      }

      setUserId(user.id);

      const { data, error: settingsError } = await supabase
        .from("user_settings")
        .select("reminders, weekly_summary, private_mode, compact_cards, reminder_cadence, focus_area, updated_at")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) {
        return;
      }

      if (settingsError) {
        setError(settingsError.message);
        setLoading(false);
        setSyncStatus("error");
        return;
      }

      setSettings(fromRow(data as Partial<SettingsRow> | null));
      setLoading(false);
      setSyncStatus("saved");
    }

    loadSettings().catch((loadError) => {
      if (!active) {
        return;
      }

      setError(loadError instanceof Error ? loadError.message : "Unable to load settings.");
      setLoading(false);
      setSyncStatus("error");
    });

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (loading || !userId) {
      return;
    }

    const timeout = window.setTimeout(async () => {
      const supabase = createClient();
      setSyncStatus("saving");
      setError(null);

      const { error: saveError } = await supabase
        .from("user_settings")
        .upsert(
          {
            user_id: userId,
            ...toRow(settings),
          },
          { onConflict: "user_id" }
        );

      if (saveError) {
        setError(saveError.message);
        setSyncStatus("error");
        return;
      }

      setSyncStatus("saved");
    }, 250);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [loading, settings, userId]);

  function updateSetting(key: keyof SettingsState, value: boolean) {
    setSettings((current) => ({ ...current, [key]: value }));
    setError(null);
  }

  function updateSelectSetting(
    key: "reminderCadence" | "focusArea",
    value: SettingsState[typeof key]
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
    setError(null);
  }

  function resetSettings() {
    setSettings(defaultSettings);
    setError(null);
  }

  return (
    <main className="relative overflow-hidden px-6 py-12 text-zinc-100 lg:px-10">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[20rem] bg-[radial-gradient(circle_at_top,rgba(162,156,255,0.14),transparent_65%)]" />

      <div className="relative mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">Preferences</p>
            <h1 className="mt-2 text-4xl font-semibold text-zinc-50">Settings</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">
              Adjust how the app behaves, what it emphasizes, and how much it surfaces by default.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs uppercase tracking-[0.3em] text-zinc-400">
              {loading ? "Loading" : syncStatus === "saving" ? "Saving" : syncStatus === "error" ? "Needs attention" : "Saved to account"}
            </span>
            <Link
              href="/profile"
              className="border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-100 transition-colors hover:border-[#a29cff] hover:text-[#a29cff]"
            >
              Back to profile
            </Link>
          </div>
        </div>

        {error && (
          <p className="mb-6 border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="space-y-6">
            <div className="border border-zinc-800 bg-zinc-900/85 p-8 shadow-2xl shadow-black/20">
              <h2 className="text-2xl font-semibold text-zinc-50">Experience</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Shape how often the app reaches out and what kind of support it emphasizes.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <label className="space-y-3 border border-zinc-800 bg-zinc-950 p-4">
                  <span className="text-sm font-medium text-zinc-100">Reminder cadence</span>
                  <select
                    value={settings.reminderCadence}
                    disabled={loading}
                    onChange={(event) =>
                      updateSelectSetting(
                        "reminderCadence",
                        event.target.value as SettingsState["reminderCadence"]
                      )
                    }
                    className="w-full border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 focus:border-[#a29cff] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="off">Off</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </label>

                <label className="space-y-3 border border-zinc-800 bg-zinc-950 p-4">
                  <span className="text-sm font-medium text-zinc-100">Focus area</span>
                  <select
                    value={settings.focusArea}
                    disabled={loading}
                    onChange={(event) =>
                      updateSelectSetting(
                        "focusArea",
                        event.target.value as SettingsState["focusArea"]
                      )
                    }
                    className="w-full border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 focus:border-[#a29cff] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="connections">Connections</option>
                    <option value="confidence">Confidence building</option>
                    <option value="conflict">Conflict support</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="border border-zinc-800 bg-zinc-900/85 p-8">
              <h2 className="text-2xl font-semibold text-zinc-50">Support preferences</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Choose the settings that shape the day-to-day experience.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  {
                    key: "reminders" as const,
                    title: "Gentle reminders",
                    description:
                      "Get nudges to revisit exercises or check in on relationships when it matters.",
                  },
                  {
                    key: "weeklySummary" as const,
                    title: "Weekly summary",
                    description:
                      "See a short recap of what changed and where to focus next.",
                  },
                  {
                    key: "privateMode" as const,
                    title: "Private mode",
                    description:
                      "Reduce how much detail appears on screen when you want a quieter view.",
                  },
                  {
                    key: "compactCards" as const,
                    title: "Compact cards",
                    description:
                      "Use denser panels so lists and summaries take up less space.",
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start justify-between gap-4 border border-zinc-800 bg-zinc-950 p-4"
                  >
                    <div>
                      <p className="font-medium text-zinc-100">{item.title}</p>
                      <p className="mt-1 text-sm leading-6 text-zinc-400">{item.description}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings[item.key]}
                      disabled={loading}
                      onChange={(event) => updateSetting(item.key, event.target.checked)}
                      className="mt-1 h-5 w-5 border-zinc-600 bg-zinc-950 text-[#a29cff] focus:ring-[#a29cff] disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </label>
                ))}
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="border border-zinc-800 bg-zinc-900/85 p-6">
              <h3 className="text-lg font-semibold text-zinc-50">Current setup</h3>
              <div className="mt-5 space-y-3 text-sm text-zinc-400">
                <div className="flex items-center justify-between gap-4">
                  <span>Reminder cadence</span>
                  <span className="text-zinc-100 capitalize">{settings.reminderCadence}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Focus area</span>
                  <span className="text-zinc-100 capitalize">
                    {settings.focusArea === "connections"
                      ? "Connections"
                      : settings.focusArea === "confidence"
                        ? "Confidence building"
                        : "Conflict support"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Gentle reminders</span>
                  <span className="text-zinc-100">{settings.reminders ? "On" : "Off"}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Weekly summary</span>
                  <span className="text-zinc-100">{settings.weeklySummary ? "On" : "Off"}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Private mode</span>
                  <span className="text-zinc-100">{settings.privateMode ? "On" : "Off"}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Compact cards</span>
                  <span className="text-zinc-100">{settings.compactCards ? "On" : "Off"}</span>
                </div>
              </div>
            </div>

            <div className="border border-zinc-800 bg-zinc-900/85 p-6">
              <h3 className="text-lg font-semibold text-zinc-50">What these do</h3>
              <ul className="mt-5 space-y-3 text-sm text-zinc-400">
                <li>• Reminders help keep the app useful between visits.</li>
                <li>• Weekly summaries make progress easier to review at a glance.</li>
                <li>• Focus area adjusts the kind of support the app emphasizes first.</li>
                <li>• Compact cards reduce visual noise if you prefer denser screens.</li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={resetSettings}
                className="border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-100 transition-colors hover:border-[#a29cff] hover:text-[#a29cff]"
                disabled={loading}
              >
                Reset to defaults
              </button>
              <Link
                href="/dashboard"
                className="border border-[#a29cff] bg-[#a29cff] px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
              >
                Back to dashboard
              </Link>
            </div>
          </aside>
        </div>

        <p className="mt-6 text-sm leading-6 text-zinc-500">
          Changes are stored on your account in Supabase, so they follow you when you sign in on another device.
        </p>
      </div>
    </main>
  );
}