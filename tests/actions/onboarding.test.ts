import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSupabaseMock, createRedirectError } from "../utils/mockSupabase";

const redirectMock = vi.fn((path: string) => {
  throw createRedirectError(path);
});

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

const createClientMock = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: createClientMock,
}));

describe("onboarding actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("saves consent choices and redirects to the questionnaire", async () => {
    const { submitConsent } = await import("../../app/actions/onboarding");
    const { supabase, consentQuery } = createSupabaseMock();

    createClientMock.mockResolvedValue(supabase);
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: "user-1" } } });
    consentQuery.maybeSingle.mockResolvedValue({ data: null, error: null });
    consentQuery.insert.mockResolvedValue({ error: null });

    const formData = new FormData();
    formData.set("store_responses", "on");

    await expect(submitConsent(formData)).rejects.toThrow(createRedirectError("/questionnaire"));

    expect(consentQuery.insert).toHaveBeenCalledWith({
      user_id: "user-1",
      store_responses: true,
      use_for_personalization: false,
    });
  });

  it("persists questionnaire responses and redirects to the dashboard", async () => {
    const { submitQuestionnaire } = await import("../../app/actions/onboarding");
    const { supabase, questionnaireQuery } = createSupabaseMock();

    createClientMock.mockResolvedValue(supabase);
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: "user-2" } } });
    questionnaireQuery.maybeSingle.mockResolvedValue({ data: null, error: null });
    questionnaireQuery.insert.mockResolvedValue({ error: null });

    const formData = new FormData();
    formData.set("anxiety_level", "4");
    formData.append("anxiety_triggers", "crowds");
    formData.append("anxiety_triggers", "public speaking");
    formData.append("social_situations_avoided", "parties");
    formData.set("relationship_health", "Fair");
    formData.append("goals", "start conversations");

    await expect(submitQuestionnaire(formData)).rejects.toThrow(createRedirectError("/dashboard"));

    expect(questionnaireQuery.insert).toHaveBeenCalledWith({
      user_id: "user-2",
      anxiety_level: 4,
      anxiety_triggers: ["crowds", "public speaking"],
      social_situations_avoided: ["parties"],
      relationship_health: "Fair",
      goals: ["start conversations"],
    });
  });
});
