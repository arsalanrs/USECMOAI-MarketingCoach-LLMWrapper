-- Robust Profiles Table Schema
-- This handles existing tables and ensures clean creation

-- Step 1: Drop all existing constraints and triggers first
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP TRIGGER IF EXISTS check_project_limit_trigger ON user_projects;
DROP FUNCTION IF EXISTS check_project_limit();

-- Step 2: Drop existing profiles table and all related objects
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP VIEW IF EXISTS user_profiles;
DROP FUNCTION IF EXISTS get_user_profile(UUID);

-- Step 3: Create profiles table with explicit column definition
CREATE TABLE public.profiles (
    user_id UUID NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id)
);

-- Step 4: Add foreign key constraint explicitly
ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 5: Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Step 6: Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can delete own profile" ON public.profiles;

-- Step 7: Create RLS policies for profiles
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own profile" ON public.profiles
    FOR DELETE USING (auth.uid() = user_id);

-- Step 8: Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, full_name)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 9: Create trigger to automatically create profile when user signs up
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Step 10: Update user_projects foreign key
ALTER TABLE user_projects 
DROP CONSTRAINT IF EXISTS user_projects_user_id_fkey;

ALTER TABLE user_projects 
ADD CONSTRAINT user_projects_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 11: Update strategy_sessions foreign key
ALTER TABLE strategy_sessions 
DROP CONSTRAINT IF EXISTS strategy_sessions_user_id_fkey;

ALTER TABLE strategy_sessions 
ADD CONSTRAINT strategy_sessions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 12: Update strategy_messages foreign key
ALTER TABLE strategy_messages 
DROP CONSTRAINT IF EXISTS strategy_messages_user_id_fkey;

ALTER TABLE strategy_messages 
ADD CONSTRAINT strategy_messages_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 13: Update session_exports foreign key
ALTER TABLE session_exports 
DROP CONSTRAINT IF EXISTS session_exports_user_id_fkey;

ALTER TABLE session_exports 
ADD CONSTRAINT session_exports_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 14: Update RLS policies for user_projects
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

-- Step 15: Update RLS policies for strategy_sessions
DROP POLICY IF EXISTS "Users can view own sessions" ON strategy_sessions;
DROP POLICY IF EXISTS "Users can insert own sessions" ON strategy_sessions;
DROP POLICY IF EXISTS "Users can update own sessions" ON strategy_sessions;
DROP POLICY IF EXISTS "Users can delete own sessions" ON strategy_sessions;

CREATE POLICY "Users can view own sessions" ON strategy_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON strategy_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" ON strategy_sessions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own sessions" ON strategy_sessions
    FOR DELETE USING (auth.uid() = user_id);

-- Step 16: Update RLS policies for strategy_messages
DROP POLICY IF EXISTS "Users can view own messages" ON strategy_messages;
DROP POLICY IF EXISTS "Users can insert own messages" ON strategy_messages;
DROP POLICY IF EXISTS "Users can update own messages" ON strategy_messages;
DROP POLICY IF EXISTS "Users can delete own messages" ON strategy_messages;

CREATE POLICY "Users can view own messages" ON strategy_messages
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own messages" ON strategy_messages
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own messages" ON strategy_messages
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own messages" ON strategy_messages
    FOR DELETE USING (auth.uid() = user_id);

-- Step 17: Update RLS policies for session_exports
DROP POLICY IF EXISTS "Users can view own exports" ON session_exports;
DROP POLICY IF EXISTS "Users can insert own exports" ON session_exports;
DROP POLICY IF EXISTS "Users can update own exports" ON session_exports;
DROP POLICY IF EXISTS "Users can delete own exports" ON session_exports;

CREATE POLICY "Users can view own exports" ON session_exports
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own exports" ON session_exports
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own exports" ON session_exports
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own exports" ON session_exports
    FOR DELETE USING (auth.uid() = user_id);

-- Step 18: Create project limit check function
CREATE OR REPLACE FUNCTION check_project_limit()
RETURNS TRIGGER AS $$
BEGIN
    IF (SELECT COUNT(*) FROM user_projects WHERE user_id = NEW.user_id AND deleted_at IS NULL) >= 20 THEN
        RAISE EXCEPTION 'User has reached the maximum limit of 20 projects';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 19: Create trigger for project limit
CREATE TRIGGER check_project_limit_trigger
    BEFORE INSERT ON user_projects
    FOR EACH ROW
    EXECUTE FUNCTION check_project_limit();

-- Step 20: Grant necessary permissions
GRANT USAGE ON SCHEMA auth TO authenticated;
GRANT SELECT ON auth.users TO authenticated;

-- Step 21: Create a view for easy access to user profiles
CREATE VIEW user_profiles AS
SELECT 
    p.user_id,
    p.full_name,
    p.avatar_url,
    p.created_at,
    p.updated_at,
    u.email,
    u.email_confirmed_at,
    u.last_sign_in_at
FROM public.profiles p
JOIN auth.users u ON p.user_id = u.id;

-- Step 22: Grant access to the view
GRANT SELECT ON user_profiles TO authenticated;

-- Step 23: Create RLS policy for the view
ALTER VIEW user_profiles SET (security_invoker = true);

-- Step 24: Create function to get user profile
CREATE OR REPLACE FUNCTION get_user_profile(user_uuid UUID)
RETURNS TABLE (
    user_id UUID,
    full_name TEXT,
    avatar_url TEXT,
    email TEXT,
    created_at TIMESTAMP WITH TIME ZONE,
    email_confirmed_at TIMESTAMP WITH TIME ZONE
) AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 25: Grant execute permission on the function
GRANT EXECUTE ON FUNCTION get_user_profile(UUID) TO authenticated;

-- Step 26: Add comments
COMMENT ON TABLE public.profiles IS 'User profiles that reference auth.users';
COMMENT ON VIEW user_profiles IS 'View combining profiles and auth.users data';
COMMENT ON FUNCTION get_user_profile(UUID) IS 'Get user profile by UUID';

-- Success message
SELECT 'Robust profiles table schema created successfully!' as status;
