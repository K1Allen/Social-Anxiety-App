export const RELATIONSHIP_TYPES = [
  "Friend",
  "Family",
  "Coworker",
  "Romantic",
  "Acquaintance",
] as const;

export type Relationship = {
  id: string;
  user_id: string;
  name: string;
  type: string;
  rating: number;
  tags: string[];
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type RatingStatus = {
  label: string;
  // Tailwind classes for the status badge.
  badge: string;
};

/** Derive a human status + badge styling from a 1-10 relationship rating. */
export function ratingStatus(rating: number): RatingStatus {
  if (rating >= 8) {
    return { label: "Strong", badge: "border-emerald-800 bg-emerald-950 text-emerald-300" };
  }
  if (rating >= 6) {
    return { label: "Healthy", badge: "border-[#3a3670] bg-[#1a1830] text-[#a29cff]" };
  }
  if (rating >= 4) {
    return { label: "Okay", badge: "border-amber-800 bg-amber-950 text-amber-300" };
  }
  return { label: "Needs attention", badge: "border-red-900 bg-red-950 text-red-300" };
}
