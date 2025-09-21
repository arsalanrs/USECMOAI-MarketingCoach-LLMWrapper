-- Fix RLS policies for authenticated users

-- Drop existing policies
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

-- Create new simplified policies
CREATE POLICY "Profiles: select own" ON public.profiles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Profiles: insert own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Profiles: update own" ON public.profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Profiles: delete own" ON public.profiles FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE POLICY "User projects: select own" ON public.user_projects FOR SELECT TO authenticated USING (user_id = auth.uid() AND deleted_at IS NULL);
CREATE POLICY "User projects: insert own" ON public.user_projects FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "User projects: update own" ON public.user_projects FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "User projects: delete own" ON public.user_projects FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Strategy sessions: select own" ON public.strategy_sessions FOR SELECT TO authenticated USING (user_id = auth.uid() AND deleted_at IS NULL);
CREATE POLICY "Strategy sessions: insert own" ON public.strategy_sessions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Strategy sessions: update own" ON public.strategy_sessions FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Strategy sessions: delete own" ON public.strategy_sessions FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Strategy messages: select own" ON public.strategy_messages FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.strategy_sessions s WHERE s.session_id = strategy_messages.session_id AND s.user_id = auth.uid() AND s.deleted_at IS NULL));
CREATE POLICY "Strategy messages: insert own" ON public.strategy_messages FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.strategy_sessions s WHERE s.session_id = strategy_messages.session_id AND s.user_id = auth.uid() AND s.deleted_at IS NULL));
CREATE POLICY "Strategy messages: update own" ON public.strategy_messages FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.strategy_sessions s WHERE s.session_id = strategy_messages.session_id AND s.user_id = auth.uid() AND s.deleted_at IS NULL)) WITH CHECK (EXISTS (SELECT 1 FROM public.strategy_sessions s WHERE s.session_id = strategy_messages.session_id AND s.user_id = auth.uid() AND s.deleted_at IS NULL));
CREATE POLICY "Strategy messages: delete own" ON public.strategy_messages FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.strategy_sessions s WHERE s.session_id = strategy_messages.session_id AND s.user_id = auth.uid() AND s.deleted_at IS NULL));
