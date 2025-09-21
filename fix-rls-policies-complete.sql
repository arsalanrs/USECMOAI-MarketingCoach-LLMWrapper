-- Complete RLS Policy Fix for USECMO.AI
-- This script will fix all RLS policies to work correctly with authenticated users

-- 1. Drop all existing policies
DROP POLICY IF EXISTS "Profiles: select own" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: insert own" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: update own" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: delete own" ON public.profiles;

DROP POLICY IF EXISTS "User projects: select own" ON public.user_projects;
DROP POLICY IF EXISTS "User projects: insert own" ON public.user_projects;
DROP POLICY IF EXISTS "User projects: update own" ON public.user_projects;
DROP POLICY IF EXISTS "User projects: delete own" ON public.user_projects;

DROP POLICY IF EXISTS "Strategy sessions: select own" ON public.strategy_sessions;
DROP POLICY IF EXISTS "Strategy sessions: insert own" ON public.strategy_sessions;
DROP POLICY IF EXISTS "Strategy sessions: update own" ON public.strategy_sessions;
DROP POLICY IF EXISTS "Strategy sessions: delete own" ON public.strategy_sessions;

DROP POLICY IF EXISTS "Strategy messages: select own" ON public.strategy_messages;
DROP POLICY IF EXISTS "Strategy messages: insert own" ON public.strategy_messages;
DROP POLICY IF EXISTS "Strategy messages: update own" ON public.strategy_messages;
DROP POLICY IF EXISTS "Strategy messages: delete own" ON public.strategy_messages;

DROP POLICY IF EXISTS "Session exports: select own" ON public.session_exports;
DROP POLICY IF EXISTS "Session exports: insert own" ON public.session_exports;
DROP POLICY IF EXISTS "Session exports: update own" ON public.session_exports;
DROP POLICY IF EXISTS "Session exports: delete own" ON public.session_exports;

-- 2. Create new, simplified RLS policies

-- Profiles policies - users can only access their own profile
CREATE POLICY "profiles_select_own" ON public.profiles 
FOR SELECT TO authenticated 
USING (user_id = auth.uid());

CREATE POLICY "profiles_insert_own" ON public.profiles 
FOR INSERT TO authenticated 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "profiles_update_own" ON public.profiles 
FOR UPDATE TO authenticated 
USING (user_id = auth.uid()) 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "profiles_delete_own" ON public.profiles 
FOR DELETE TO authenticated 
USING (user_id = auth.uid());

-- User projects policies - users can only access their own projects
CREATE POLICY "user_projects_select_own" ON public.user_projects 
FOR SELECT TO authenticated 
USING (user_id = auth.uid() AND (deleted_at IS NULL OR deleted_at IS NULL));

CREATE POLICY "user_projects_insert_own" ON public.user_projects 
FOR INSERT TO authenticated 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "user_projects_update_own" ON public.user_projects 
FOR UPDATE TO authenticated 
USING (user_id = auth.uid()) 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "user_projects_delete_own" ON public.user_projects 
FOR DELETE TO authenticated 
USING (user_id = auth.uid());

-- Strategy sessions policies - users can only access their own sessions
CREATE POLICY "strategy_sessions_select_own" ON public.strategy_sessions 
FOR SELECT TO authenticated 
USING (user_id = auth.uid() AND (deleted_at IS NULL OR deleted_at IS NULL));

CREATE POLICY "strategy_sessions_insert_own" ON public.strategy_sessions 
FOR INSERT TO authenticated 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "strategy_sessions_update_own" ON public.strategy_sessions 
FOR UPDATE TO authenticated 
USING (user_id = auth.uid()) 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "strategy_sessions_delete_own" ON public.strategy_sessions 
FOR DELETE TO authenticated 
USING (user_id = auth.uid());

-- Strategy messages policies - users can only access messages from their own sessions
CREATE POLICY "strategy_messages_select_own" ON public.strategy_messages 
FOR SELECT TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = strategy_messages.session_id 
    AND s.user_id = auth.uid() 
    AND (s.deleted_at IS NULL OR s.deleted_at IS NULL)
  )
);

CREATE POLICY "strategy_messages_insert_own" ON public.strategy_messages 
FOR INSERT TO authenticated 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = strategy_messages.session_id 
    AND s.user_id = auth.uid() 
    AND (s.deleted_at IS NULL OR s.deleted_at IS NULL)
  )
);

CREATE POLICY "strategy_messages_update_own" ON public.strategy_messages 
FOR UPDATE TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = strategy_messages.session_id 
    AND s.user_id = auth.uid() 
    AND (s.deleted_at IS NULL OR s.deleted_at IS NULL)
  )
) 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = strategy_messages.session_id 
    AND s.user_id = auth.uid() 
    AND (s.deleted_at IS NULL OR s.deleted_at IS NULL)
  )
);

CREATE POLICY "strategy_messages_delete_own" ON public.strategy_messages 
FOR DELETE TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = strategy_messages.session_id 
    AND s.user_id = auth.uid() 
    AND (s.deleted_at IS NULL OR s.deleted_at IS NULL)
  )
);

-- Session exports policies - users can only access exports from their own sessions
CREATE POLICY "session_exports_select_own" ON public.session_exports 
FOR SELECT TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = session_exports.session_id 
    AND s.user_id = auth.uid() 
    AND (s.deleted_at IS NULL OR s.deleted_at IS NULL)
  )
);

CREATE POLICY "session_exports_insert_own" ON public.session_exports 
FOR INSERT TO authenticated 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = session_exports.session_id 
    AND s.user_id = auth.uid() 
    AND (s.deleted_at IS NULL OR s.deleted_at IS NULL)
  )
);

CREATE POLICY "session_exports_update_own" ON public.session_exports 
FOR UPDATE TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = session_exports.session_id 
    AND s.user_id = auth.uid() 
    AND (s.deleted_at IS NULL OR s.deleted_at IS NULL)
  )
) 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = session_exports.session_id 
    AND s.user_id = auth.uid() 
    AND (s.deleted_at IS NULL OR s.deleted_at IS NULL)
  )
);

CREATE POLICY "session_exports_delete_own" ON public.session_exports 
FOR DELETE TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = session_exports.session_id 
    AND s.user_id = auth.uid() 
    AND (s.deleted_at IS NULL OR s.deleted_at IS NULL)
  )
);

-- 3. Ensure RLS is enabled on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_exports ENABLE ROW LEVEL SECURITY;

-- 4. Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON public.profiles TO authenticated;
GRANT ALL ON public.user_projects TO authenticated;
GRANT ALL ON public.strategy_sessions TO authenticated;
GRANT ALL ON public.strategy_messages TO authenticated;
GRANT ALL ON public.session_exports TO authenticated;

-- 5. Create helpful functions for debugging
CREATE OR REPLACE FUNCTION public.get_current_user_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_authenticated()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT auth.uid() IS NOT NULL;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_current_user_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_authenticated() TO authenticated;