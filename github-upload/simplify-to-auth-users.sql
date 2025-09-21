-- Simplify to use only auth.users table
-- This removes the need for a separate public.users table

-- Drop the public.users table and related policies
DROP TABLE IF EXISTS public.users CASCADE;

-- Update user_projects to reference auth.users directly
ALTER TABLE user_projects 
DROP CONSTRAINT IF EXISTS user_projects_user_id_fkey;

-- Add new foreign key constraint to auth.users
ALTER TABLE user_projects 
ADD CONSTRAINT user_projects_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update RLS policies to work with auth.users
DROP POLICY IF EXISTS "Users can view own profile" ON user_projects;
DROP POLICY IF EXISTS "Users can insert own projects" ON user_projects;
DROP POLICY IF EXISTS "Users can update own projects" ON user_projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON user_projects;

-- Create new policies that work with auth.users
CREATE POLICY "Users can view own projects" ON user_projects
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects" ON user_projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON user_projects
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON user_projects
    FOR DELETE USING (auth.uid() = user_id);

-- Update strategy_sessions policies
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

-- Update strategy_messages policies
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

-- Update session_exports policies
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

-- Remove the user creation trigger since we don't need it anymore
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Remove the project limit functions since we don't need them with auth.users
DROP TRIGGER IF EXISTS enforce_project_limit_trigger ON user_projects;
DROP FUNCTION IF EXISTS get_user_project_count(UUID);
DROP FUNCTION IF EXISTS can_user_create_project(UUID);
DROP FUNCTION IF EXISTS enforce_project_limit();

-- Add a simple project limit check function
CREATE OR REPLACE FUNCTION check_project_limit()
RETURNS TRIGGER AS $$
BEGIN
    IF (SELECT COUNT(*) FROM user_projects WHERE user_id = NEW.user_id AND deleted_at IS NULL) >= 20 THEN
        RAISE EXCEPTION 'User has reached the maximum limit of 20 projects';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for project limit
CREATE TRIGGER check_project_limit_trigger
    BEFORE INSERT ON user_projects
    FOR EACH ROW
    EXECUTE FUNCTION check_project_limit();

-- Update the cleanup function to work with auth.users
CREATE OR REPLACE FUNCTION cleanup_old_deleted_records()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER := 0;
    temp_count INTEGER;
BEGIN
    -- Delete old soft-deleted projects (30 days)
    DELETE FROM user_projects 
    WHERE deleted_at IS NOT NULL 
    AND deleted_at < NOW() - INTERVAL '30 days';
    
    GET DIAGNOSTICS temp_count = ROW_COUNT;
    deleted_count := deleted_count + temp_count;
    
    -- Delete old soft-deleted sessions (30 days)
    DELETE FROM strategy_sessions 
    WHERE deleted_at IS NOT NULL 
    AND deleted_at < NOW() - INTERVAL '30 days';
    
    GET DIAGNOSTICS temp_count = ROW_COUNT;
    deleted_count := deleted_count + temp_count;
    
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA auth TO authenticated;
GRANT SELECT ON auth.users TO authenticated;

-- Create a view for easy access to user data
CREATE OR REPLACE VIEW user_profiles AS
SELECT 
    u.id,
    u.email,
    u.created_at,
    u.email_confirmed_at,
    u.last_sign_in_at,
    u.raw_user_meta_data->>'name' as name,
    u.raw_user_meta_data->>'avatar_url' as avatar_url
FROM auth.users u;

-- Grant access to the view
GRANT SELECT ON user_profiles TO authenticated;

-- Create RLS policy for the view
ALTER VIEW user_profiles SET (security_invoker = true);

COMMENT ON VIEW user_profiles IS 'View of user profiles from auth.users with additional metadata';
