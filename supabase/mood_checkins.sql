
-- Add explicit consent for daily mood tracking
ALTER TABLE public.consent_settings
ADD COLUMN IF NOT EXISTS allow_mood_tracking BOOLEAN NOT NULL DEFAULT FALSE;

-- Create daily mood check-ins
CREATE TABLE IF NOT EXISTS public.mood_checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    checkin_date DATE NOT NULL DEFAULT CURRENT_DATE,

    mood_rating SMALLINT NOT NULL
        CHECK (mood_rating BETWEEN 1 AND 5),

    anxiety_level SMALLINT NOT NULL
        CHECK (anxiety_level BETWEEN 1 AND 5),

    note TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (user_id, checkin_date)
);

-- Enable Row Level Security
ALTER TABLE public.mood_checkins ENABLE ROW LEVEL SECURITY;

-- Users can only view their own check-ins
DROP POLICY IF EXISTS "Users can view their own mood checkins"
ON public.mood_checkins;

CREATE POLICY "Users can view their own mood checkins"
ON public.mood_checkins
FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- Users can only insert their own check-ins
DROP POLICY IF EXISTS "Users can insert their own mood checkins"
ON public.mood_checkins;

CREATE POLICY "Users can insert their own mood checkins"
ON public.mood_checkins
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can only update their own check-ins
DROP POLICY IF EXISTS "Users can update their own mood checkins"
ON public.mood_checkins;

CREATE POLICY "Users can update their own mood checkins"
ON public.mood_checkins
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own check-ins
DROP POLICY IF EXISTS "Users can delete their own mood checkins"
ON public.mood_checkins;

CREATE POLICY "Users can delete their own mood checkins"
ON public.mood_checkins
FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Grant access to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.mood_checkins TO authenticated;

-- Index for retrieving user history
CREATE INDEX IF NOT EXISTS mood_checkins_user_date_idx
ON public.mood_checkins(user_id, checkin_date DESC);
