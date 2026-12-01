import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSupabaseMock, createRedirectError } from "../utils/mockSupabase";

const redirectMock = vi.fn((path: string) => {
  throw createRedirectError(path);
});

const revalidatePathMock = vi.fn();

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

const createClientMock = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: createClientMock,
}));

describe("auth actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("routes sign-in users without consent to the consent screen", async () => {
    const { signIn } = await import("../../app/actions/auth");
    const { supabase, consentQuery, questionnaireQuery } = createSupabaseMock();

    createClientMock.mockResolvedValue(supabase);
    supabase.auth.signInWithPassword.mockResolvedValue({ data: { user: { id: "user-3" } }, error: null });
    consentQuery.maybeSingle.mockResolvedValue({ data: null, error: null });
    questionnaireQuery.maybeSingle.mockResolvedValue({ data: { id: "questionnaire-1" }, error: null });

    const formData = new FormData();
    formData.set("email", "test@example.com");
    formData.set("password", "secret123");

    await expect(signIn(formData)).rejects.toThrow(createRedirectError("/consent"));
    expect(consentQuery.maybeSingle).toHaveBeenCalledTimes(1);
    expect(questionnaireQuery.maybeSingle).toHaveBeenCalledTimes(1);
  });

  it("updates the display name and returns to the profile page", async () => {
    const { updateProfile } = await import("../../app/actions/auth");
    const { supabase } = createSupabaseMock();

    createClientMock.mockResolvedValue(supabase);
    supabase.auth.updateUser.mockResolvedValue({ error: null });

    const formData = new FormData();
    formData.set("displayName", "  Taylor  ");

    await expect(updateProfile(formData)).rejects.toThrow(createRedirectError("/profile"));

    expect(supabase.auth.updateUser).toHaveBeenCalledWith({
      data: { display_name: "Taylor" },
    });
    expect(revalidatePathMock).toHaveBeenCalledWith("/profile");
  });

  it("signs out and sends the user back to login", async () => {
    const { signOut } = await import("../../app/actions/auth");
    const { supabase } = createSupabaseMock();

    createClientMock.mockResolvedValue(supabase);
    supabase.auth.signOut.mockResolvedValue(undefined);

    await expect(signOut()).rejects.toThrow(createRedirectError("/login"));
    expect(supabase.auth.signOut).toHaveBeenCalledTimes(1);
  });
});
