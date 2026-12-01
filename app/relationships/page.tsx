import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ratingStatus, type Relationship } from "@/lib/relationships";
import DeleteRelationshipButton from "@/components/delete-relationship-button";

export default async function RelationshipsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("relationships")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const relationships = (data ?? []) as Relationship[];

  return (
    <main className="mx-auto max-w-5xl px-6 py-12 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">Relationship tracking</p>
          <h1 className="mt-2 text-4xl font-semibold text-zinc-50">Relationships</h1>
        </div>

        <Link
          href="/relationships/new"
          className="border border-[#a29cff] bg-[#a29cff] px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
        >
          + Add relationship
        </Link>
      </div>

      {error && (
        <p className="mb-6 border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-300">
          Couldn&apos;t load relationships: {error.message}
        </p>
      )}

      {relationships.length === 0 ? (
        <div className="border border-dashed border-zinc-800 bg-zinc-900 p-12 text-center">
          <h2 className="text-xl font-semibold text-zinc-100">No relationships yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-400">
            Start tracking the people in your life. Rate how each relationship is going and add
            tags to keep them organized.
          </p>
          <Link
            href="/relationships/new"
            className="mt-6 inline-block border border-[#a29cff] bg-[#a29cff] px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
          >
            + Add your first relationship
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {relationships.map((relationship) => {
            const status = ratingStatus(relationship.rating);
            return (
              <div
                key={relationship.id}
                className="border border-zinc-800 bg-zinc-900 p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-zinc-50">
                      {relationship.name}
                    </h2>
                    <p className="text-sm text-zinc-400">{relationship.type}</p>
                  </div>

                  <span
                    className={`border px-3 py-1 text-xs font-medium ${status.badge}`}
                  >
                    {status.label} · {relationship.rating}/10
                  </span>
                </div>

                {relationship.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {relationship.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-[#3a3670] bg-[#1a1830] px-2 py-1 text-xs text-[#a29cff]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <Link
                    href={`/relationships/${relationship.id}`}
                    className="text-sm text-[#a29cff] transition-colors hover:text-zinc-100"
                  >
                    View
                  </Link>
                  <Link
                    href={`/relationships/${relationship.id}/edit`}
                    className="text-sm text-zinc-300 transition-colors hover:text-[#a29cff]"
                  >
                    Edit
                  </Link>
                  <DeleteRelationshipButton
                    id={relationship.id}
                    name={relationship.name}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
