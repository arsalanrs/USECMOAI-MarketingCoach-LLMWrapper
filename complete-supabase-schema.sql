-- Complete Supabase Schema for USECMO.AI Marketing Strategy Coach
-- This schema supports user authentication, project management, chat sessions, and AI outputs

-- ============================================================================
-- 1. CLEAN UP EXISTING TABLES (if any)
-- ============================================================================

-- Drop old tables that are no longer needed
DROP TABLE IF EXISTS strategy_tool_steps CASCADE;
DROP TABLE IF EXISTS strategy_tools CASCADE;
DROP TABLE IF EXISTS strategy_exports CASCADE;

-- ============================================================================
-- 2. USERS TABLE
-- ============================================================================

-- Users table (linked to Supabase Auth)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE
);

-- ============================================================================
-- 3. USER PROJECTS TABLE
-- ============================================================================

-- User projects table (max 20 projects per user)
CREATE TABLE user_projects (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_name VARCHAR(255) NOT NULL,
    project_description TEXT,
    project_status VARCHAR(50) DEFAULT 'active', -- active, completed, archived
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE, -- Soft delete
    CONSTRAINT unique_project_name_per_user UNIQUE (user_id, project_name)
    -- Note: Project limit will be enforced at application level
);

-- ============================================================================
-- 4. STRATEGY SESSIONS TABLE
-- ============================================================================

-- Strategy sessions table (chat sessions linked to projects)
CREATE TABLE strategy_sessions (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id INTEGER REFERENCES user_projects(id) ON DELETE SET NULL,
    session_name VARCHAR(255),
    status VARCHAR(50) DEFAULT 'active', -- active, completed, paused
    phase VARCHAR(50) DEFAULT 'discovery', -- discovery, execution, analysis
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    tool_used VARCHAR(100), -- Which marketing tool is being used
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE -- Soft delete
);

-- ============================================================================
-- 5. STRATEGY MESSAGES TABLE
-- ============================================================================

-- Strategy messages table (conversation history)
CREATE TABLE strategy_messages (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL REFERENCES strategy_sessions(session_id) ON DELETE CASCADE,
    message_type VARCHAR(20) NOT NULL CHECK (message_type IN ('user', 'assistant', 'system')),
    message_content TEXT NOT NULL,
    metadata JSONB, -- For additional data like tool responses, etc.
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 6. SESSION EXPORTS TABLE
-- ============================================================================

-- Session exports table (final AI outputs and solutions)
CREATE TABLE session_exports (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL REFERENCES strategy_sessions(session_id) ON DELETE CASCADE,
    export_type VARCHAR(50) NOT NULL, -- final_strategy, action_plan, summary, etc.
    export_title VARCHAR(255) NOT NULL,
    export_content TEXT NOT NULL,
    export_format VARCHAR(20) DEFAULT 'text', -- text, markdown, json, pdf
    file_url TEXT, -- If exported as file
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 7. INDEXES FOR PERFORMANCE
-- ============================================================================

-- Users table indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);

-- User projects indexes
CREATE INDEX idx_user_projects_user_id ON user_projects(user_id);
CREATE INDEX idx_user_projects_status ON user_projects(project_status);
CREATE INDEX idx_user_projects_deleted_at ON user_projects(deleted_at);
CREATE INDEX idx_user_projects_created_at ON user_projects(created_at);

-- Strategy sessions indexes
CREATE INDEX idx_strategy_sessions_user_id ON strategy_sessions(user_id);
CREATE INDEX idx_strategy_sessions_project_id ON strategy_sessions(project_id);
CREATE INDEX idx_strategy_sessions_status ON strategy_sessions(status);
CREATE INDEX idx_strategy_sessions_phase ON strategy_sessions(phase);
CREATE INDEX idx_strategy_sessions_deleted_at ON strategy_sessions(deleted_at);
CREATE INDEX idx_strategy_sessions_last_message_at ON strategy_sessions(last_message_at);

-- Strategy messages indexes
CREATE INDEX idx_strategy_messages_session_id ON strategy_messages(session_id);
CREATE INDEX idx_strategy_messages_timestamp ON strategy_messages(timestamp);
CREATE INDEX idx_strategy_messages_type ON strategy_messages(message_type);

-- Session exports indexes
CREATE INDEX idx_session_exports_session_id ON session_exports(session_id);
CREATE INDEX idx_session_exports_type ON session_exports(export_type);
CREATE INDEX idx_session_exports_created_at ON session_exports(created_at);

-- ============================================================================
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_exports ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON users
    FOR INSERT WITH CHECK (auth.uid() = id);

-- User projects table policies
CREATE POLICY "Users can view own projects" ON user_projects
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects" ON user_projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON user_projects
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON user_projects
    FOR DELETE USING (auth.uid() = user_id);

-- Strategy sessions table policies
CREATE POLICY "Users can view own sessions" ON strategy_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON strategy_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" ON strategy_sessions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own sessions" ON strategy_sessions
    FOR DELETE USING (auth.uid() = user_id);

-- Strategy messages table policies
CREATE POLICY "Users can view messages from own sessions" ON strategy_messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM strategy_sessions 
            WHERE strategy_sessions.session_id = strategy_messages.session_id 
            AND strategy_sessions.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert messages to own sessions" ON strategy_messages
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM strategy_sessions 
            WHERE strategy_sessions.session_id = strategy_messages.session_id 
            AND strategy_sessions.user_id = auth.uid()
        )
    );

-- Session exports table policies
CREATE POLICY "Users can view exports from own sessions" ON session_exports
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM strategy_sessions 
            WHERE strategy_sessions.session_id = session_exports.session_id 
            AND strategy_sessions.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert exports to own sessions" ON session_exports
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM strategy_sessions 
            WHERE strategy_sessions.session_id = session_exports.session_id 
            AND strategy_sessions.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update exports from own sessions" ON session_exports
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM strategy_sessions 
            WHERE strategy_sessions.session_id = session_exports.session_id 
            AND strategy_sessions.user_id = auth.uid()
        )
    );

-- ============================================================================
-- 9. DATABASE TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to handle new user creation from Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, name, created_at, updated_at)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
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

-- Function to update last_message_at when new message is added
CREATE OR REPLACE FUNCTION update_session_last_message()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE strategy_sessions 
    SET last_message_at = NOW(), updated_at = NOW()
    WHERE session_id = NEW.session_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to enforce project limit (max 20 per user)
CREATE OR REPLACE FUNCTION enforce_project_limit()
RETURNS TRIGGER AS $$
BEGIN
    -- Check if user already has 20 active projects
    IF NOT can_user_create_project(NEW.user_id) THEN
        RAISE EXCEPTION 'User has reached the maximum limit of 20 projects';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_projects_updated_at 
    BEFORE UPDATE ON user_projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_strategy_sessions_updated_at 
    BEFORE UPDATE ON strategy_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_session_exports_updated_at 
    BEFORE UPDATE ON session_exports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER update_last_message_on_new_message
    AFTER INSERT ON strategy_messages
    FOR EACH ROW EXECUTE FUNCTION update_session_last_message();

CREATE TRIGGER enforce_project_limit_trigger
    BEFORE INSERT ON user_projects
    FOR EACH ROW EXECUTE FUNCTION enforce_project_limit();

-- ============================================================================
-- 10. PERMISSIONS
-- ============================================================================

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.users TO anon, authenticated;
GRANT ALL ON public.user_projects TO anon, authenticated;
GRANT ALL ON public.strategy_sessions TO anon, authenticated;
GRANT ALL ON public.strategy_messages TO anon, authenticated;
GRANT ALL ON public.session_exports TO anon, authenticated;

-- Grant sequence permissions
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- ============================================================================
-- 11. CLEANUP FUNCTION FOR SOFT DELETED RECORDS
-- ============================================================================

-- Function to permanently delete old soft-deleted records (30 days)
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

-- ============================================================================
-- 12. UTILITY FUNCTIONS
-- ============================================================================

-- Function to get user's project count
CREATE OR REPLACE FUNCTION get_user_project_count(user_uuid UUID)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COUNT(*) 
        FROM user_projects 
        WHERE user_id = user_uuid 
        AND deleted_at IS NULL
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user can create more projects (max 20)
CREATE OR REPLACE FUNCTION can_user_create_project(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN get_user_project_count(user_uuid) < 20;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get session message count
CREATE OR REPLACE FUNCTION get_session_message_count(session_uuid VARCHAR)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COUNT(*) 
        FROM strategy_messages 
        WHERE session_id = session_uuid
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- 13. SAMPLE DATA (OPTIONAL - FOR TESTING)
-- ============================================================================

-- Uncomment the following lines if you want to create sample data for testing
/*
-- Sample user (will be created when they register)
-- Sample project
-- Sample session
-- Sample messages
*/

-- ============================================================================
-- 14. SUCCESS MESSAGE
-- ============================================================================

SELECT 'Complete Supabase schema created successfully!' as status,
       'Ready for USECMO.AI Marketing Strategy Coach' as message;
