
CREATE TABLE IF NOT EXISTS public.conflicts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    what_happened TEXT NOT NULL,
    feelings TEXT NOT NULL,
    perceived_cause TEXT NOT NULL,
    desired_outcome TEXT NOT NULL,

    reflection_summary TEXT,
    suggested_next_steps TEXT[] DEFAULT '{}',

    ai_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (ai_status IN ('pending', 'completed', 'failed')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.conflicts ENABLE ROW LEVEL SECURITY;

-- Allow users to view only their own entries
CREATE POLICY "Users can view their own conflicts"
ON public.conflicts
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Allow users to create their own entries
CREATE POLICY "Users can create their own conflicts"
ON public.conflicts
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own entries
CREATE POLICY "Users can update their own conflicts"
ON public.conflicts
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Allow users to delete their own entries
CREATE POLICY "Users can delete their own conflicts"
ON public.conflicts
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Grant access to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.conflicts TO authenticated;

-- Index for faster user-specific queries
CREATE INDEX IF NOT EXISTS conflicts_user_id_idx
ON public.conflicts(user_id);
