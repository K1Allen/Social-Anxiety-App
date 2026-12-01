import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateRelationship } from "@/app/actions/relationships";
import { type Relationship } from "@/lib/relationships";
import RelationshipForm from "@/components/relationship-form";

export default async function EditRelationshipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data } = await supabase
    .from("relationships")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  const relationship = data as Relationship;

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 lg:px-10">
      <Link
        href={`/relationships/${relationship.id}`}
        className="text-sm text-zinc-400 transition-colors hover:text-[#a29cff]"
      >
        ← Back to {relationship.name}
      </Link>

      <h1 className="mt-6 text-4xl font-semibold text-zinc-50">Edit relationship</h1>

      <div className="mt-8 border border-zinc-800 bg-zinc-900 p-8">
        <RelationshipForm
          action={updateRelationship}
          initial={relationship}
          submitLabel="Save changes"
          pendingLabel="Saving…"
          cancelHref={`/relationships/${relationship.id}`}
        />
      </div>
    </main>
  );
}
