import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ratingStatus, type Relationship } from "@/lib/relationships";
import DeleteRelationshipButton from "@/components/delete-relationship-button";

export default async function RelationshipPage({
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
  const status = ratingStatus(relationship.rating);
  const updated = new Date(relationship.updated_at).toLocaleDateString();

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 lg:px-10">
      <Link
        href="/relationships"
        className="text-sm text-zinc-400 transition-colors hover:text-[#a29cff]"
      >
        ← Back to relationships
      </Link>

      <div className="mt-6 border border-zinc-800 bg-zinc-900 p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-semibold text-zinc-50">{relationship.name}</h1>
            <p className="mt-1 text-sm text-zinc-400">{relationship.type}</p>
          </div>
          <span className={`border px-3 py-1 text-xs font-medium ${status.badge}`}>
            {status.label} · {relationship.rating}/10
          </span>
        </div>

        <div className="mt-8">
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">How it&apos;s going</p>
          <div className="mt-3 flex gap-1">
            {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => (
              <span
                key={value}
                className={`h-8 flex-1 border ${
                  value <= relationship.rating
                    ? "border-[#a29cff] bg-[#a29cff]"
                    : "border-zinc-800 bg-zinc-950"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="mt-8">
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Tags</p>
          {relationship.tags.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {relationship.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-[#3a3670] bg-[#1a1830] px-2 py-1 text-xs text-[#a29cff]"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-zinc-500">No tags yet.</p>
          )}
        </div>

        <div className="mt-8">
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Notes</p>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-zinc-300">
            {relationship.notes?.trim() || "No notes yet."}
          </p>
        </div>

        <p className="mt-8 text-xs text-zinc-600">Last updated {updated}</p>

        <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-zinc-800 pt-6">
          <Link
            href={`/relationships/${relationship.id}/edit`}
            className="border border-[#a29cff] bg-[#a29cff] px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
          >
            Edit
          </Link>
          <DeleteRelationshipButton id={relationship.id} name={relationship.name} />
        </div>
      </div>
    </main>
  );
}
