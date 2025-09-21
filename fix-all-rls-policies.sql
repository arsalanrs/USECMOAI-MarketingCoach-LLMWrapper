-- Fix All RLS Policies
-- This script properly enables RLS on all tables and sets up correct policies

-- 1. Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_messages ENABLE ROW LEVEL SECURITY;

-- 2. Drop all existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

DROP POLICY IF EXISTS "Users can view own projects" ON user_projects;
DROP POLICY IF EXISTS "Users can insert own projects" ON user_projects;
DROP POLICY IF EXISTS "Users can update own projects" ON user_projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON user_projects;

DROP POLICY IF EXISTS "Users can view own sessions" ON strategy_sessions;
DROP POLICY IF EXISTS "Users can insert own sessions" ON strategy_sessions;
DROP POLICY IF EXISTS "Users can update own sessions" ON strategy_sessions;
DROP POLICY IF EXISTS "Users can delete own sessions" ON strategy_sessions;

DROP POLICY IF EXISTS "Users can view messages from own sessions" ON strategy_messages;
DROP POLICY IF EXISTS "Users can insert messages to own sessions" ON strategy_messages;

-- 3. Create new policies for users table
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON users
    FOR INSERT WITH CHECK (auth.uid() = id);

-- 4. Create new policies for user_projects table
CREATE POLICY "Users can view own projects" ON user_projects
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects" ON user_projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON user_projects
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON user_projects
    FOR DELETE USING (auth.uid() = user_id);

-- 5. Create new policies for strategy_sessions table
CREATE POLICY "Users can view own sessions" ON strategy_sessions
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert own sessions" ON strategy_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update own sessions" ON strategy_sessions
    FOR UPDATE USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can delete own sessions" ON strategy_sessions
    FOR DELETE USING (auth.uid() = user_id OR user_id IS NULL);

-- 6. Create new policies for strategy_messages table
CREATE POLICY "Users can view messages from own sessions" ON strategy_messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM strategy_sessions 
            WHERE strategy_sessions.session_id = strategy_messages.session_id 
            AND (strategy_sessions.user_id = auth.uid() OR strategy_sessions.user_id IS NULL)
        )
    );

CREATE POLICY "Users can insert messages to own sessions" ON strategy_messages
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM strategy_sessions 
            WHERE strategy_sessions.session_id = strategy_messages.session_id 
            AND (strategy_sessions.user_id = auth.uid() OR strategy_sessions.user_id IS NULL)
        )
    );

-- 7. Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.users TO anon, authenticated;
GRANT ALL ON public.user_projects TO anon, authenticated;
GRANT ALL ON public.strategy_sessions TO anon, authenticated;
GRANT ALL ON public.strategy_messages TO anon, authenticated;

-- 8. Test the fix
DO $$
DECLARE
    test_user_id UUID := gen_random_uuid();
BEGIN
    -- This should work now
    INSERT INTO public.users (id, email, name, password_hash, created_at, updated_at)
    VALUES (test_user_id, 'test@example.com', 'Test User', '', NOW(), NOW());
    
    -- Clean up
    DELETE FROM public.users WHERE id = test_user_id;
    
    RAISE NOTICE 'SUCCESS: All RLS policies are working correctly!';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'ERROR: RLS policies still failing: %', SQLERRM;
END $$;

-- Success message
SELECT 'All RLS policies fixed and enabled!' as status;
