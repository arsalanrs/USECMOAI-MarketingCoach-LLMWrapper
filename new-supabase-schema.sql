-- New Simplified Supabase Schema
-- This removes strategy_tools and strategy_tool_steps tables
-- since OpenAI will have this knowledge in memory via N8N

-- Users table
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- User projects table
CREATE TABLE user_projects (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_name VARCHAR(255) NOT NULL,
  project_description TEXT,
  session_ids TEXT[], -- Array of session IDs belonging to this project
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Strategy sessions table (simplified)
CREATE TABLE strategy_sessions (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(255) UNIQUE NOT NULL,
  user_id UUID REFERENCES users(id),
  project_id INTEGER REFERENCES user_projects(id),
  status VARCHAR(50) DEFAULT 'active',
  phase VARCHAR(50) DEFAULT 'discovery',
  progress INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Strategy messages table (for conversation history)
CREATE TABLE strategy_messages (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(255) NOT NULL REFERENCES strategy_sessions(session_id) ON DELETE CASCADE,
  message_type VARCHAR(20) NOT NULL, -- 'user' or 'assistant'
  message_content TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW(),
  metadata JSONB -- For any additional data
);

-- Indexes for performance
CREATE INDEX idx_strategy_sessions_user_id ON strategy_sessions(user_id);
CREATE INDEX idx_strategy_sessions_project_id ON strategy_sessions(project_id);
CREATE INDEX idx_strategy_messages_session_id ON strategy_messages(session_id);
CREATE INDEX idx_strategy_messages_timestamp ON strategy_messages(timestamp);

-- Row Level Security (RLS) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_messages ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- User projects policies
CREATE POLICY "Users can view own projects" ON user_projects
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects" ON user_projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON user_projects
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON user_projects
    FOR DELETE USING (auth.uid() = user_id);

-- Strategy sessions policies
CREATE POLICY "Users can view own sessions" ON strategy_sessions
    FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can insert own sessions" ON strategy_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update own sessions" ON strategy_sessions
    FOR UPDATE USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can delete own sessions" ON strategy_sessions
    FOR DELETE USING (auth.uid() = user_id OR user_id IS NULL);

-- Strategy messages policies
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

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_projects_updated_at BEFORE UPDATE ON user_projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_strategy_sessions_updated_at BEFORE UPDATE ON strategy_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Success message
SELECT 'New simplified database schema created successfully!' as status;
