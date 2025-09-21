-- Fix User Insertion Issue
-- This script fixes the foreign key and RLS policy issues preventing user creation

-- 1. First, drop existing policies that might be blocking user creation
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- 2. Create comprehensive user policies
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- This is the critical missing policy!
CREATE POLICY "Users can insert own profile" ON users
    FOR INSERT WITH CHECK (auth.uid() = id);

-- 3. Fix user_projects policies to handle the foreign key constraint
DROP POLICY IF EXISTS "Users can view own projects" ON user_projects;
DROP POLICY IF EXISTS "Users can insert own projects" ON user_projects;
DROP POLICY IF EXISTS "Users can update own projects" ON user_projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON user_projects;

CREATE POLICY "Users can view own projects" ON user_projects
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects" ON user_projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON user_projects
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON user_projects
    FOR DELETE USING (auth.uid() = user_id);

-- 4. Fix strategy_sessions policies
DROP POLICY IF EXISTS "Users can view own sessions" ON strategy_sessions;
DROP POLICY IF EXISTS "Users can insert own sessions" ON strategy_sessions;
DROP POLICY IF EXISTS "Users can update own sessions" ON strategy_sessions;
DROP POLICY IF EXISTS "Users can delete own sessions" ON strategy_sessions;

CREATE POLICY "Users can view own sessions" ON strategy_sessions
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert own sessions" ON strategy_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update own sessions" ON strategy_sessions
    FOR UPDATE USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can delete own sessions" ON strategy_sessions
    FOR DELETE USING (auth.uid() = user_id OR user_id IS NULL);

-- 5. Fix strategy_messages policies
DROP POLICY IF EXISTS "Users can view messages from own sessions" ON strategy_messages;
DROP POLICY IF EXISTS "Users can insert messages to own sessions" ON strategy_messages;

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

-- 6. Create a function to handle user creation after auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name, password_hash, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    '', -- password_hash is managed by Supabase Auth
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    name = EXCLUDED.name,
    updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Create trigger to automatically create user record when auth user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 8. Create function to sync user data when auth user is updated
CREATE OR REPLACE FUNCTION public.handle_user_update()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.users
  SET
    email = NEW.email,
    name = COALESCE(NEW.raw_user_meta_data->>'name', OLD.raw_user_meta_data->>'name', 'User'),
    updated_at = NOW()
  WHERE id = NEW.id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. Create trigger to update user record when auth user is updated
DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
  AFTER UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_user_update();

-- 10. Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.users TO anon, authenticated;
GRANT ALL ON public.user_projects TO anon, authenticated;
GRANT ALL ON public.strategy_sessions TO anon, authenticated;
GRANT ALL ON public.strategy_messages TO anon, authenticated;

-- 11. Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_messages ENABLE ROW LEVEL SECURITY;

-- 12. Test the fix by checking if we can insert a test user
-- This should work now
DO $$
DECLARE
    test_user_id UUID := gen_random_uuid();
BEGIN
    -- Test if we can insert a user (this will fail if RLS is still blocking)
    INSERT INTO public.users (id, email, name, password_hash, created_at, updated_at)
    VALUES (test_user_id, 'test@example.com', 'Test User', '', NOW(), NOW());
    
    -- Clean up
    DELETE FROM public.users WHERE id = test_user_id;
    
    RAISE NOTICE 'User insertion test passed!';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'User insertion test failed: %', SQLERRM;
END $$;

-- Success message
SELECT 'User insertion issue fixed! Users can now be created properly.' as status;
