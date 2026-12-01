"use client";

import { deleteRelationship } from "@/app/actions/relationships";

type DeleteRelationshipButtonProps = {
  id: string;
  name: string;
  className?: string;
  children?: React.ReactNode;
};

export default function DeleteRelationshipButton({
  id,
  name,
  className = "text-sm text-red-400 transition-colors hover:text-red-300",
  children = "Delete",
}: DeleteRelationshipButtonProps) {
  return (
    <form
      action={deleteRelationship}
      onSubmit={(event) => {
        if (!window.confirm(`Delete ${name}? This cannot be undone.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}
