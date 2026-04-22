-- Done. App — Initial Schema Migration
-- Version: 00001_initial_schema
-- Date: 2026-02-28
--
-- Tables: profiles, accomplishments
-- Security: RLS enabled on all tables, SECURITY DEFINER trigger with locked search_path
-- Amendments: Includes client_id idempotency key per Security Amendment Risk #4

-- ============================================================================
-- 1. PROFILES TABLE
-- ============================================================================

CREATE TABLE public.profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT UNIQUE
    CONSTRAINT display_name_length CHECK (
      display_name IS NULL OR (char_length(display_name) >= 1 AND char_length(display_name) <= 30)
    ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS (mandatory — never defer)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policies: users can only read/update their own profile
-- No INSERT policy — profile creation is handled by trigger only
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() IS NOT NULL AND auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() IS NOT NULL AND auth.uid() = id)
  WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = id);

-- ============================================================================
-- 2. ACCOMPLISHMENTS TABLE
-- ============================================================================

CREATE TABLE public.accomplishments (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id  UUID,
  title      TEXT NOT NULL
    CONSTRAINT title_length CHECK (char_length(title) >= 1 AND char_length(title) <= 280),
  note       TEXT
    CONSTRAINT note_length CHECK (note IS NULL OR char_length(note) <= 2000),
  done_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Idempotency constraint (Security Amendment Risk #4)
-- Prevents duplicate entries from retry storms, double-taps, or network retries
ALTER TABLE public.accomplishments
  ADD CONSTRAINT unique_user_client_id UNIQUE (user_id, client_id);

-- Enable RLS (mandatory — never defer)
ALTER TABLE public.accomplishments ENABLE ROW LEVEL SECURITY;

-- Policies: users can only CRUD their own accomplishments
-- All policies include auth.uid() IS NOT NULL guard (SR-2)
CREATE POLICY "Users can view own accomplishments"
  ON public.accomplishments FOR SELECT
  USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

CREATE POLICY "Users can insert own accomplishments"
  ON public.accomplishments FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

CREATE POLICY "Users can update own accomplishments"
  ON public.accomplishments FOR UPDATE
  USING (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

CREATE POLICY "Users can delete own accomplishments"
  ON public.accomplishments FOR DELETE
  USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Performance index for feed query (ORDER BY done_at DESC)
CREATE INDEX idx_accomplishments_user_done_at
  ON public.accomplishments (user_id, done_at DESC);

-- ============================================================================
-- 3. TRIGGERS
-- ============================================================================

-- 3a. Auto-create profile on user signup
-- SECURITY DEFINER with locked search_path (SR-3)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$;

-- Revoke direct execution from public (defense in depth)
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 3b. Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_accomplishments_updated_at
  BEFORE UPDATE ON public.accomplishments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
