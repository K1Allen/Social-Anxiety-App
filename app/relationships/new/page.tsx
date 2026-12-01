import { createRelationship } from "@/app/actions/relationships";
import RelationshipForm from "@/components/relationship-form";

export default function NewRelationshipPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12 lg:px-10">
      <p className="text-xs uppercase tracking-[0.35em] text-[#a29cff]">Relationship tracking</p>
      <h1 className="mt-2 text-4xl font-semibold text-zinc-50">Add relationship</h1>
      <p className="mt-3 text-sm leading-6 text-zinc-400">
        Track someone new. Rate how the relationship is going and add tags to organize them.
      </p>

      <div className="mt-8 border border-zinc-800 bg-zinc-900 p-8">
        <RelationshipForm
          action={createRelationship}
          submitLabel="Save relationship"
          pendingLabel="Saving…"
          cancelHref="/relationships"
        />
      </div>
    </main>
  );
}
