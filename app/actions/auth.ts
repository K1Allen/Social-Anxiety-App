
"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

async function hasSubmittedConsent(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
) {
  const { data, error } = await supabase
    .from("consent_settings")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return Boolean(data);
}

async function hasSubmittedQuestionnaire(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
) {
  const { data, error } = await supabase
    .from("questionnaire_responses")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return Boolean(data);
}

export async function signUp(formData: FormData) {
  const supabase = await createClient();

  const email = (formData.get("email") as string).trim();
  const password = formData.get("password") as string;
  const displayName = formData.get("displayName") as string;

  const { data: signUpData, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // Email verification is pending.
  // Show a message on the registration page instead of redirecting.
  if (!signUpData.session) {
    return {
      success: true,
      email,
    };
  }

  const user = signUpData.user;

  if (!user?.id) {
    return { error: "Unable to load your account. Please try signing in." };
  }

  const consentCompleted = await hasSubmittedConsent(supabase, user.id);
  const questionnaireCompleted = await hasSubmittedQuestionnaire(
    supabase,
    user.id
  );

  if (!consentCompleted) {
    redirect("/consent");
  }

  if (!questionnaireCompleted) {
    redirect("/questionnaire");
  }

  redirect("/dashboard");
}

export async function signIn(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  const userId = data.user?.id;

  if (!userId) {
    redirect("/login");
  }

  const consentCompleted = await hasSubmittedConsent(supabase, userId);
  const questionnaireCompleted = await hasSubmittedQuestionnaire(
    supabase,
    userId
  );

  if (!consentCompleted) {
    redirect("/consent");
  }

  if (!questionnaireCompleted) {
    redirect("/questionnaire");
  }

  redirect("/dashboard");
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const displayName = (formData.get("displayName") as string | null)?.trim();

  if (!displayName) {
    return { error: "Display name is required." };
  }

  const { error } = await supabase.auth.updateUser({
    data: { display_name: displayName },
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/profile");
  redirect("/profile");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
export async function requestPasswordReset(formData: FormData) {
  const supabase = await createClient();

  const email = String(formData.get("email") ?? "").trim();

  if (!email) {
    return { error: "Please enter your email address." };
  }

  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");

  if (!origin) {
    return { error: "Unable to determine the application URL." };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}