-- Safe Database Update for USECMO.AI Marketing Strategy Coach
-- This script ONLY adds missing tables and features without overwriting existing data
-- Your existing 18 tools will remain untouched

-- Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: strategy_tool_steps (Steps for each tool) - Only create if doesn't exist
CREATE TABLE IF NOT EXISTS public.strategy_tool_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tool_id UUID REFERENCES public.strategy_tools(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    step_title TEXT NOT NULL,
    step_description TEXT,
    step_question TEXT,
    step_type TEXT DEFAULT 'question', -- question, action, reflection
    is_required BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: users (User management) - Only create if doesn't exist
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    company TEXT,
    industry TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: strategy_sessions (Session management with full history) - Only create if doesn't exist
CREATE TABLE IF NOT EXISTS public.strategy_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id TEXT UNIQUE NOT NULL,
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    session_name TEXT NOT NULL,
    tool_id UUID REFERENCES public.strategy_tools(id) ON DELETE SET NULL,
    current_step TEXT DEFAULT 'welcome',
    progress_percentage INTEGER DEFAULT 0,
    session_data JSONB DEFAULT '{}',
    status TEXT DEFAULT 'active', -- active, completed, paused, abandoned
    phase TEXT DEFAULT 'discovery', -- discovery, quick_solve, tool_execution, completed
    step_info TEXT,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: strategy_messages (Complete conversation history) - Only create if doesn't exist
CREATE TABLE IF NOT EXISTS public.strategy_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id TEXT NOT NULL,
    message_type TEXT NOT NULL, -- user_message, ai_response, system_message
    message_content TEXT NOT NULL,
    sender TEXT NOT NULL, -- user, ai, system
    metadata JSONB DEFAULT '{}', -- tool_recommendation, phase, progress, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: strategy_analytics (Usage analytics) - Only create if doesn't exist
CREATE TABLE IF NOT EXISTS public.strategy_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id TEXT NOT NULL,
    event_type TEXT NOT NULL, -- session_start, tool_selected, message_sent, session_completed
    event_data JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add foreign key constraints after tables are created
DO $$ 
BEGIN
    -- Add foreign key constraint for strategy_messages if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'strategy_messages_session_id_fkey'
    ) THEN
        ALTER TABLE public.strategy_messages 
        ADD CONSTRAINT strategy_messages_session_id_fkey 
        FOREIGN KEY (session_id) REFERENCES public.strategy_sessions(session_id) ON DELETE CASCADE;
    END IF;
    
    -- Add foreign key constraint for strategy_analytics if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'strategy_analytics_session_id_fkey'
    ) THEN
        ALTER TABLE public.strategy_analytics 
        ADD CONSTRAINT strategy_analytics_session_id_fkey 
        FOREIGN KEY (session_id) REFERENCES public.strategy_sessions(session_id) ON DELETE CASCADE;
    END IF;
END $$;

-- Create indexes for better performance (only if they don't exist)
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_session_id ON public.strategy_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_user_id ON public.strategy_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_status ON public.strategy_sessions(status);
CREATE INDEX IF NOT EXISTS idx_strategy_messages_session_id ON public.strategy_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_strategy_messages_created_at ON public.strategy_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_strategy_tool_steps_tool_id ON public.strategy_tool_steps(tool_id);

-- Create updated_at trigger function (only if it doesn't exist)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at (only if they don't exist)
DROP TRIGGER IF EXISTS update_strategy_tool_steps_updated_at ON public.strategy_tool_steps;
CREATE TRIGGER update_strategy_tool_steps_updated_at BEFORE UPDATE ON public.strategy_tool_steps FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_strategy_sessions_updated_at ON public.strategy_sessions;
CREATE TRIGGER update_strategy_sessions_updated_at BEFORE UPDATE ON public.strategy_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to update last_activity on strategy_sessions (only if it doesn't exist)
CREATE OR REPLACE FUNCTION update_session_activity()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.strategy_sessions 
    SET last_activity = NOW() 
    WHERE session_id = NEW.session_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to update session activity when messages are added (only if it doesn't exist)
DROP TRIGGER IF EXISTS update_session_activity_trigger ON public.strategy_messages;
CREATE TRIGGER update_session_activity_trigger 
    AFTER INSERT ON public.strategy_messages 
    FOR EACH ROW EXECUTE FUNCTION update_session_activity();

-- Enable Row Level Security (RLS) on new tables only
ALTER TABLE public.strategy_tool_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_analytics ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (allow all for now, can be restricted later)
DROP POLICY IF EXISTS "Allow all operations on strategy_tool_steps" ON public.strategy_tool_steps;
CREATE POLICY "Allow all operations on strategy_tool_steps" ON public.strategy_tool_steps FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow all operations on users" ON public.users;
CREATE POLICY "Allow all operations on users" ON public.users FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow all operations on strategy_sessions" ON public.strategy_sessions;
CREATE POLICY "Allow all operations on strategy_sessions" ON public.strategy_sessions FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow all operations on strategy_messages" ON public.strategy_messages;
CREATE POLICY "Allow all operations on strategy_messages" ON public.strategy_messages FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow all operations on strategy_analytics" ON public.strategy_analytics;
CREATE POLICY "Allow all operations on strategy_analytics" ON public.strategy_analytics FOR ALL USING (true);

-- Grant permissions on new tables
GRANT ALL ON public.strategy_tool_steps TO anon, authenticated;
GRANT ALL ON public.users TO anon, authenticated;
GRANT ALL ON public.strategy_sessions TO anon, authenticated;
GRANT ALL ON public.strategy_messages TO anon, authenticated;
GRANT ALL ON public.strategy_analytics TO anon, authenticated;

-- Insert sample steps for key tools (only if they don't exist)
-- Vision Mapper steps
INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    1,
    'Business Vision',
    'Define your company''s ultimate vision',
    'What is your company''s ultimate vision for the next 3-5 years?',
    'question',
    1
FROM public.strategy_tools t 
WHERE t.slug = 'vision-mapper'
AND NOT EXISTS (
    SELECT 1 FROM public.strategy_tool_steps s 
    WHERE s.tool_id = t.id AND s.step_number = 1
);

INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    2,
    'Mission Statement',
    'Create a clear mission statement',
    'What is your company''s mission? What problem do you solve?',
    'question',
    2
FROM public.strategy_tools t 
WHERE t.slug = 'vision-mapper'
AND NOT EXISTS (
    SELECT 1 FROM public.strategy_tool_steps s 
    WHERE s.tool_id = t.id AND s.step_number = 2
);

-- Customer Clarity Canvas steps
INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    1,
    'Customer Discovery',
    'Identify your ideal customer',
    'Who is your ideal customer? Describe them in detail.',
    'question',
    1
FROM public.strategy_tools t 
WHERE t.slug = 'customer-clarity'
AND NOT EXISTS (
    SELECT 1 FROM public.strategy_tool_steps s 
    WHERE s.tool_id = t.id AND s.step_number = 1
);

-- Success message
SELECT 'Database update completed successfully! Your existing 18 tools are preserved.' as message;
