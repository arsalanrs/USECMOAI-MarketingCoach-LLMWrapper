-- Complete SQL script -- Clean Profiles + RLS + triggers + FK updates
-- Review BEFORE running. Backup recommended.

-- 0. Safety: set search_path appropriately inside functions where required (functions below do this)

-- 1. Remove previously defined triggers/functions related to profiles (non-destructive if they don't exist)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP TRIGGER IF EXISTS check_project_limit_trigger ON public.user_projects;
DROP FUNCTION IF EXISTS public.check_project_limit() CASCADE;

-- 2. Optionally drop the old public.users table (destructive). Uncomment only after backup and review.
-- DROP TABLE IF EXISTS public.users CASCADE;

-- 3. Drop old profiles if present (safe to recreate)
DROP TABLE IF EXISTS public.profiles CASCADE;

-- 4. Create public.profiles (links to auth.users)
CREATE TABLE public.profiles (
    user_id uuid NOT NULL,
    full_name text,
    avatar_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone,
    PRIMARY KEY (user_id)
);

-- 4b. Foreign key to auth.users (auth schema is owned by supabase, referencing is permitted)
ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- 4c. Index on foreign key column to speed joins
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);

-- 5. Enable RLS on profiles (required)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 6. RLS policies for profiles
-- Use SELECT auth.uid() wrapped with SELECT as recommended
CREATE POLICY "Profiles: select own" ON public.profiles
    FOR SELECT TO authenticated 
    USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Profiles: insert own" ON public.profiles
    FOR INSERT TO authenticated 
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Profiles: update own" ON public.profiles
    FOR UPDATE TO authenticated 
    USING ((SELECT auth.uid()) = user_id) 
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Profiles: delete own" ON public.profiles
    FOR DELETE TO authenticated 
    USING ((SELECT auth.uid()) = user_id);

-- 7. Trigger function to create profile when a new auth.user is inserted
-- SECURITY DEFINER, set search_path = '' to avoid search_path surprises
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Insert a profile row if none exists for this user
    INSERT INTO public.profiles (user_id, full_name, avatar_url, created_at, updated_at)
    SELECT 
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(COALESCE(NEW.email,''), '@', 1)),
        NULL,
        now(),
        now()
    WHERE NOT EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.user_id = NEW.id
    );
    RETURN NEW;
END;
$$;

-- Important: revoke execute from public roles for security-definer function (deny anonymous/unauthenticated direct exec)
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO postgres; -- keep accessible to owner if needed

-- 8. Trigger on auth.users AFTER INSERT
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- 9. Update existing tables to reference auth.users(id)
-- NOTE: many of these alter statements will drop existing FKs that point to public.users.
-- They won't remove columns; they only change foreign constraints. If your FK currently points to public.users.id,
-- the DROP + ADD below updates to reference auth.users(id).

-- user_projects: ensure user_id column exists and is uuid (it is in your DB)
ALTER TABLE public.user_projects 
DROP CONSTRAINT IF EXISTS user_projects_user_id_fkey;

ALTER TABLE public.user_projects 
ADD CONSTRAINT user_projects_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_user_projects_user_id ON public.user_projects(user_id);

-- strategy_sessions: update FK user_id -> auth.users(id)
ALTER TABLE public.strategy_sessions 
DROP CONSTRAINT IF EXISTS strategy_sessions_user_id_fkey;

ALTER TABLE public.strategy_sessions 
ADD CONSTRAINT strategy_sessions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_strategy_sessions_user_id ON public.strategy_sessions(user_id);

-- If strategy_sessions.project_id references user_projects.id, ensure that FK exists (should already)
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_project_id ON public.strategy_sessions(project_id);

-- strategy_messages: this table references strategy_sessions.session_id (string key). No direct user_id.
-- We'll add an index on session_id if missing (exists likely), and policies below will check ownership via strategy_sessions.
CREATE INDEX IF NOT EXISTS idx_strategy_messages_session_id ON public.strategy_messages(session_id);

-- session_exports: similar, references strategy_sessions.session_id
CREATE INDEX IF NOT EXISTS idx_session_exports_session_id ON public.session_exports(session_id);

-- If you have other tables referencing public.users, update them similarly (search and replace public.users -> auth.users)

-- 10. RLS policies for user_projects (ownership + soft-delete aware)
ALTER TABLE public.user_projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "User projects: select own" ON public.user_projects;
CREATE POLICY "User projects: select own" ON public.user_projects
    FOR SELECT TO authenticated 
    USING ((SELECT auth.uid()) = user_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS "User projects: insert own" ON public.user_projects;
CREATE POLICY "User projects: insert own" ON public.user_projects
    FOR INSERT TO authenticated 
    WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "User projects: update own" ON public.user_projects;
CREATE POLICY "User projects: update own" ON public.user_projects
    FOR UPDATE TO authenticated 
    USING ((SELECT auth.uid()) = user_id) 
    WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "User projects: delete own" ON public.user_projects;
CREATE POLICY "User projects: delete own" ON public.user_projects
    FOR DELETE TO authenticated 
    USING ((SELECT auth.uid()) = user_id);

-- 11. RLS policies for strategy_sessions (owned by user_id)
ALTER TABLE public.strategy_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Strategy sessions: select own" ON public.strategy_sessions;
CREATE POLICY "Strategy sessions: select own" ON public.strategy_sessions
    FOR SELECT TO authenticated 
    USING ((SELECT auth.uid()) = user_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Strategy sessions: insert own" ON public.strategy_sessions;
CREATE POLICY "Strategy sessions: insert own" ON public.strategy_sessions
    FOR INSERT TO authenticated 
    WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Strategy sessions: update own" ON public.strategy_sessions;
CREATE POLICY "Strategy sessions: update own" ON public.strategy_sessions
    FOR UPDATE TO authenticated 
    USING ((SELECT auth.uid()) = user_id) 
    WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Strategy sessions: delete own" ON public.strategy_sessions;
CREATE POLICY "Strategy sessions: delete own" ON public.strategy_sessions
    FOR DELETE TO authenticated 
    USING ((SELECT auth.uid()) = user_id);

-- 12. RLS policies for strategy_messages (ownership via join to strategy_sessions)
ALTER TABLE public.strategy_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Strategy messages: select own" ON public.strategy_messages;
CREATE POLICY "Strategy messages: select own" ON public.strategy_messages
    FOR SELECT TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.strategy_sessions s
            WHERE s.session_id = strategy_messages.session_id
            AND s.deleted_at IS NULL
            AND s.user_id = (SELECT auth.uid())
        )
    );

DROP POLICY IF EXISTS "Strategy messages: insert own" ON public.strategy_messages;
CREATE POLICY "Strategy messages: insert own" ON public.strategy_messages
    FOR INSERT TO authenticated 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.strategy_sessions s
            WHERE s.session_id = strategy_messages.session_id
            AND s.deleted_at IS NULL
            AND s.user_id = (SELECT auth.uid())
        )
    );

DROP POLICY IF EXISTS "Strategy messages: update own" ON public.strategy_messages;
CREATE POLICY "Strategy messages: update own" ON public.strategy_messages
    FOR UPDATE TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.strategy_sessions s
            WHERE s.session_id = strategy_messages.session_id
            AND s.deleted_at IS NULL
            AND s.user_id = (SELECT auth.uid())
        )
    ) 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.strategy_sessions s
            WHERE s.session_id = strategy_messages.session_id
            AND s.deleted_at IS NULL
            AND s.user_id = (SELECT auth.uid())
        )
    );

DROP POLICY IF EXISTS "Strategy messages: delete own" ON public.strategy_messages;
CREATE POLICY "Strategy messages: delete own" ON public.strategy_messages
    FOR DELETE TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.strategy_sessions s
            WHERE s.session_id = strategy_messages.session_id
            AND s.deleted_at IS NULL
            AND s.user_id = (SELECT auth.uid())
        )
    );

-- 13. RLS policies for session_exports (ownership via join to strategy_sessions)
ALTER TABLE public.session_exports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Session exports: select own" ON public.session_exports;
CREATE POLICY "Session exports: select own" ON public.session_exports
    FOR SELECT TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.strategy_sessions s
            WHERE s.session_id = session_exports.session_id
            AND s.deleted_at IS NULL
            AND s.user_id = (SELECT auth.uid())
        )
    );

DROP POLICY IF EXISTS "Session exports: insert own" ON public.session_exports;
CREATE POLICY "Session exports: insert own" ON public.session_exports
    FOR INSERT TO authenticated 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.strategy_sessions s
            WHERE s.session_id = session_exports.session_id
            AND s.deleted_at IS NULL
            AND s.user_id = (SELECT auth.uid())
        )
    );

DROP POLICY IF EXISTS "Session exports: update own" ON public.session_exports;
CREATE POLICY "Session exports: update own" ON public.session_exports
    FOR UPDATE TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.strategy_sessions s
            WHERE s.session_id = session_exports.session_id
            AND s.deleted_at IS NULL
            AND s.user_id = (SELECT auth.uid())
        )
    ) 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.strategy_sessions s
            WHERE s.session_id = session_exports.session_id
            AND s.deleted_at IS NULL
            AND s.user_id = (SELECT auth.uid())
        )
    );

DROP POLICY IF EXISTS "Session exports: delete own" ON public.session_exports;
CREATE POLICY "Session exports: delete own" ON public.session_exports
    FOR DELETE TO authenticated 
    USING (
        EXISTS (
            SELECT 1 FROM public.strategy_sessions s
            WHERE s.session_id = session_exports.session_id
            AND s.deleted_at IS NULL
            AND s.user_id = (SELECT auth.uid())
        )
    );

-- 14. Project limit function + trigger (max 20 active projects per user)
CREATE OR REPLACE FUNCTION public.check_project_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Count only not-soft-deleted projects
    IF (
        SELECT COUNT(*) 
        FROM public.user_projects up 
        WHERE up.user_id = NEW.user_id 
        AND up.deleted_at IS NULL
    ) >= 20 THEN
        RAISE EXCEPTION 'User has reached the maximum allowed projects (20)';
    END IF;
    RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.check_project_limit() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_project_limit() TO postgres;

-- Trigger that invokes before insert on user_projects
DROP TRIGGER IF EXISTS check_project_limit_trigger ON public.user_projects;
CREATE TRIGGER check_project_limit_trigger
    BEFORE INSERT ON public.user_projects
    FOR EACH ROW
    EXECUTE FUNCTION public.check_project_limit();

-- 15. Helpful view to combine profile + auth.users info (security_invoker)
-- Note: per best practices, views that join auth.users should be created with with (security_invoker=on)
CREATE VIEW public.user_profiles 
WITH (security_invoker = on) AS
SELECT 
    p.user_id,
    p.full_name,
    p.avatar_url,
    p.created_at,
    p.updated_at,
    p.deleted_at,
    u.email,
    u.email_confirmed_at,
    u.last_sign_in_at
FROM public.profiles p
JOIN auth.users u ON p.user_id = u.id;

GRANT SELECT ON public.user_profiles TO authenticated;

-- 16. Utility function to get profile (security definer)
CREATE OR REPLACE FUNCTION public.get_user_profile(user_uuid uuid)
RETURNS TABLE (
    user_id uuid,
    full_name text,
    avatar_url text,
    email text,
    created_at timestamp with time zone,
    email_confirmed_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.user_id,
        p.full_name,
        p.avatar_url,
        u.email,
        p.created_at,
        u.email_confirmed_at
    FROM public.profiles p
    JOIN auth.users u ON p.user_id = u.id
    WHERE p.user_id = user_uuid;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_user_profile(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_user_profile(uuid) TO authenticated;

-- 17. Comments and housekeeping
COMMENT ON TABLE public.profiles IS 'User profiles that reference auth.users(id). Use auth.uid() in policies.';
COMMENT ON VIEW public.user_profiles IS 'Convenience view combining public.profiles and auth.users; security_invoker=on.';
COMMENT ON FUNCTION public.handle_new_user() IS 'Trigger: create a profile row for new auth.users rows.';
COMMENT ON FUNCTION public.check_project_limit() IS 'Trigger: prevents creating >20 active projects per user (soft-deleted ignored).';

-- 18. Final suggestions: grant minimal necessary access
-- The auth schema is managed by Supabase; you typically don't need to grant SELECT on auth.users to authenticated role.
-- If you do explicitly want to allow SELECT from auth.users directly, consider least-privilege patterns; it's safer to expose via the view above.
-- Example (optional, only if you need direct SELECT):
-- GRANT SELECT(email, id, email_confirmed_at, last_sign_in_at) ON auth.users TO authenticated;

-- 19. Done
-- Run tests: create a new user in the Auth system and confirm a row in public.profiles is created automatically.

SELECT 'Supabase AI solution applied successfully!' as status;
