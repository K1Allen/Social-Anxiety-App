"use client";

import Link from "next/link";
import { useState } from "react";
import { RELATIONSHIP_TYPES, type Relationship } from "@/lib/relationships";

type RelationshipFormProps = {
  action: (formData: FormData) => Promise<void>;
  initial?: Relationship;
  submitLabel: string;
  pendingLabel: string;
  cancelHref: string;
};

const inputClasses =
  "w-full border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 focus:border-[#a29cff] focus:outline-none";

export default function RelationshipForm({
  action,
  initial,
  submitLabel,
  pendingLabel,
  cancelHref,
}: RelationshipFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState<number>(initial?.rating ?? 5);
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [tagDraft, setTagDraft] = useState("");

  function addTag(raw: string) {
    const value = raw.trim();
    if (!value) return;
    setTags((current) =>
      current.some((tag) => tag.toLowerCase() === value.toLowerCase())
        ? current
        : [...current, value]
    );
    setTagDraft("");
  }

  function removeTag(target: string) {
    setTags((current) => current.filter((tag) => tag !== target));
  }

  function handleTagKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(tagDraft);
    } else if (event.key === "Backspace" && !tagDraft && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  }

  async function handleSubmit(formData: FormData) {
    setError(null);
    setLoading(true);

    // Fold an unconfirmed tag draft into the submission.
    const pending = tagDraft.trim();
    if (pending && !tags.some((tag) => tag.toLowerCase() === pending.toLowerCase())) {
      formData.append("tags", pending);
    }

    try {
      await action(formData);
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Unable to save relationship."
      );
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium text-zinc-300">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          defaultValue={initial?.name ?? ""}
          placeholder="e.g. Sarah"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="type" className="mb-2 block text-sm font-medium text-zinc-300">
          Relationship type
        </label>
        <select
          id="type"
          name="type"
          defaultValue={initial?.type ?? "Friend"}
          className={inputClasses}
        >
          {RELATIONSHIP_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="block text-sm font-medium text-zinc-300">
            How is it going?
          </label>
          <span className="text-sm font-semibold text-[#a29cff]">{rating}/10</span>
        </div>
        <input type="hidden" name="rating" value={rating} />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === rating}
              onClick={() => setRating(value)}
              className={`h-10 w-10 border text-sm font-medium transition-colors ${
                value <= rating
                  ? "border-[#a29cff] bg-[#a29cff] text-zinc-950"
                  : "border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-[#a29cff]"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          1 = struggling, 10 = thriving.
        </p>
      </div>

      <div>
        <label htmlFor="tag-input" className="mb-2 block text-sm font-medium text-zinc-300">
          Tags
        </label>
        {tags.map((tag) => (
          <input key={tag} type="hidden" name="tags" value={tag} />
        ))}
        <div className="flex flex-wrap items-center gap-2 border border-zinc-700 bg-zinc-950 p-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="flex items-center gap-2 border border-[#3a3670] bg-[#1a1830] px-2 py-1 text-xs text-[#a29cff]"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`Remove ${tag}`}
                className="text-[#a29cff] hover:text-zinc-100"
              >
                ×
              </button>
            </span>
          ))}
          <input
            id="tag-input"
            value={tagDraft}
            onChange={(event) => setTagDraft(event.target.value)}
            onKeyDown={handleTagKeyDown}
            onBlur={() => addTag(tagDraft)}
            placeholder={tags.length ? "Add another…" : "e.g. close, supportive, work"}
            className="min-w-[8rem] flex-1 bg-transparent px-2 py-1 text-sm text-zinc-100 focus:outline-none"
          />
        </div>
        <p className="mt-2 text-xs text-zinc-500">
          Press Enter or comma to add a tag.
        </p>
      </div>

      <div>
        <label htmlFor="notes" className="mb-2 block text-sm font-medium text-zinc-300">
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={4}
          defaultValue={initial?.notes ?? ""}
          placeholder="Anything you want to remember about this relationship."
          className={inputClasses}
        />
      </div>

      {error && (
        <p className="border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-300">{error}</p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={loading}
          className="border border-[#a29cff] bg-[#a29cff] px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? pendingLabel : submitLabel}
        </button>
        <Link href={cancelHref} className="text-sm text-zinc-400 transition-colors hover:text-[#a29cff]">
          Cancel
        </Link>
      </div>
    </form>
  );
}
