"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}

function parseTags(formData: FormData): string[] {
  // Deduplicate while preserving order, drop blanks.
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const raw of formData.getAll("tags")) {
    const value = String(raw).trim();
    if (value && !seen.has(value.toLowerCase())) {
      seen.add(value.toLowerCase());
      tags.push(value);
    }
  }

  return tags;
}

function parseRating(formData: FormData): number {
  const rating = Number(formData.get("rating"));
  if (!Number.isFinite(rating)) {
    return 5;
  }
  return Math.min(10, Math.max(1, Math.round(rating)));
}

function parseFields(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) {
    throw new Error("Name is required.");
  }

  const type = String(formData.get("type") ?? "Friend").trim() || "Friend";
  const notes = String(formData.get("notes") ?? "").trim();

  return {
    name,
    type,
    rating: parseRating(formData),
    tags: parseTags(formData),
    notes: notes || null,
  };
}

export async function createRelationship(formData: FormData) {
  const { supabase, user } = await requireUser();
  const fields = parseFields(formData);

  const { error } = await supabase
    .from("relationships")
    .insert({ user_id: user.id, ...fields });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/relationships");
  revalidatePath("/dashboard");
  redirect("/relationships");
}

export async function updateRelationship(formData: FormData) {
  const { supabase, user } = await requireUser();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    throw new Error("Missing relationship id.");
  }

  const fields = parseFields(formData);

  const { error } = await supabase
    .from("relationships")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/relationships");
  revalidatePath(`/relationships/${id}`);
  revalidatePath("/dashboard");
  redirect(`/relationships/${id}`);
}

export async function deleteRelationship(formData: FormData) {
  const { supabase, user } = await requireUser();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) {
    throw new Error("Missing relationship id.");
  }

  const { error } = await supabase
    .from("relationships")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/relationships");
  revalidatePath("/dashboard");
  redirect("/relationships");
}
