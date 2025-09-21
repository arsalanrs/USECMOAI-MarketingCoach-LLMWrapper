-- Minimal Update Script for Existing USECMO.AI Database
-- This script only adds the missing columns to your existing tables

-- Add missing columns to strategy_sessions table (if they don't exist)
ALTER TABLE strategy_sessions ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id);
ALTER TABLE strategy_sessions ADD COLUMN IF NOT EXISTS project_id INTEGER REFERENCES user_projects(id);
ALTER TABLE strategy_sessions ADD COLUMN IF NOT EXISTS is_completed BOOLEAN DEFAULT FALSE;
ALTER TABLE strategy_sessions ADD COLUMN IF NOT EXISTS completion_summary JSONB;
ALTER TABLE strategy_sessions ADD COLUMN IF NOT EXISTS final_output JSONB;

-- Create indexes for better performance (if they don't exist)
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_user_id ON strategy_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_project_id ON strategy_sessions(project_id);
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_completed ON strategy_sessions(is_completed);

-- Enable Row Level Security (RLS) if not already enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_sessions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (only if they don't exist)
-- Users can only see their own data
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'users' AND policyname = 'Users can view own profile') THEN
        CREATE POLICY "Users can view own profile" ON users
            FOR SELECT USING (auth.uid() = id);
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'users' AND policyname = 'Users can update own profile') THEN
        CREATE POLICY "Users can update own profile" ON users
            FOR UPDATE USING (auth.uid() = id);
    END IF;
END $$;

-- User projects policies
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_projects' AND policyname = 'Users can view own projects') THEN
        CREATE POLICY "Users can view own projects" ON user_projects
            FOR SELECT USING (auth.uid() = user_id);
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_projects' AND policyname = 'Users can insert own projects') THEN
        CREATE POLICY "Users can insert own projects" ON user_projects
            FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_projects' AND policyname = 'Users can update own projects') THEN
        CREATE POLICY "Users can update own projects" ON user_projects
            FOR UPDATE USING (auth.uid() = user_id);
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_projects' AND policyname = 'Users can delete own projects') THEN
        CREATE POLICY "Users can delete own projects" ON user_projects
            FOR DELETE USING (auth.uid() = user_id);
    END IF;
END $$;

-- Strategy sessions policies
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'strategy_sessions' AND policyname = 'Users can view own sessions') THEN
        CREATE POLICY "Users can view own sessions" ON strategy_sessions
            FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'strategy_sessions' AND policyname = 'Users can insert own sessions') THEN
        CREATE POLICY "Users can insert own sessions" ON strategy_sessions
            FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'strategy_sessions' AND policyname = 'Users can update own sessions') THEN
        CREATE POLICY "Users can update own sessions" ON strategy_sessions
            FOR UPDATE USING (auth.uid() = user_id OR user_id IS NULL);
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'strategy_sessions' AND policyname = 'Users can delete own sessions') THEN
        CREATE POLICY "Users can delete own sessions" ON strategy_sessions
            FOR DELETE USING (auth.uid() = user_id OR user_id IS NULL);
    END IF;
END $$;

-- Success message
SELECT 'Database update completed successfully! Your existing data is preserved and the new authentication features are ready.' as status;
