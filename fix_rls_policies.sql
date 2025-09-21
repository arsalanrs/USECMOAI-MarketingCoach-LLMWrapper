-- Fix RLS policies for user_projects table
-- This script ensures the INSERT policy is properly created

-- First, let's check if RLS is enabled on the table
ALTER TABLE user_projects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to recreate them properly)
DROP POLICY IF EXISTS "Users can view own projects" ON user_projects;
DROP POLICY IF EXISTS "Users can insert own projects" ON user_projects;
DROP POLICY IF EXISTS "Users can update own projects" ON user_projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON user_projects;

-- Create the policies
CREATE POLICY "Users can view own projects" ON user_projects
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects" ON user_projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON user_projects
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON user_projects
    FOR DELETE USING (auth.uid() = user_id);

-- Also ensure strategy_sessions has proper policies
ALTER TABLE strategy_sessions ENABLE ROW LEVEL SECURITY;

-- Drop and recreate strategy_sessions policies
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

-- Success message
SELECT 'RLS policies fixed successfully! You should now be able to create projects.' as status;
