-- Complete Database Setup for USECMO.AI Marketing Strategy Coach
-- This is a complete setup from scratch with all 18 tools and session management

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if they exist (in correct order due to foreign keys)
DROP TABLE IF EXISTS public.strategy_analytics CASCADE;
DROP TABLE IF EXISTS public.strategy_messages CASCADE;
DROP TABLE IF EXISTS public.strategy_sessions CASCADE;
DROP TABLE IF EXISTS public.strategy_tool_steps CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.strategy_tools CASCADE;

-- Table: strategy_tools (All 18 Marketing Strategy Tools)
CREATE TABLE public.strategy_tools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    category TEXT,
    difficulty TEXT DEFAULT 'intermediate',
    icon_name TEXT,
    color_scheme TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: strategy_tool_steps (Steps for each tool)
CREATE TABLE public.strategy_tool_steps (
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

-- Table: users (User management)
CREATE TABLE public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    company TEXT,
    industry TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: strategy_sessions (Session management with full history)
CREATE TABLE public.strategy_sessions (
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

-- Table: strategy_messages (Complete conversation history)
CREATE TABLE public.strategy_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id TEXT REFERENCES public.strategy_sessions(session_id) ON DELETE CASCADE,
    message_type TEXT NOT NULL, -- user_message, ai_response, system_message
    message_content TEXT NOT NULL,
    sender TEXT NOT NULL, -- user, ai, system
    metadata JSONB DEFAULT '{}', -- tool_recommendation, phase, progress, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: strategy_analytics (Usage analytics)
CREATE TABLE public.strategy_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id TEXT REFERENCES public.strategy_sessions(session_id) ON DELETE CASCADE,
    event_type TEXT NOT NULL, -- session_start, tool_selected, message_sent, session_completed
    event_data JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert all 18 Marketing Strategy Tools
INSERT INTO public.strategy_tools (name, slug, description, category, icon_name, color_scheme, sort_order) VALUES
-- Strategy Tools
('Vision Mapper', 'vision-mapper', 'For overall strategy and goal setting', 'strategy', 'target', 'blue', 1),
('Strategic Smart Goal Builder', 'smart-goal-builder', 'For measurable marketing goals', 'strategy', 'zap', 'green', 2),
('Strategy-to-Action Roadmap', 'strategy-roadmap', 'For converting strategy into actionable plans', 'strategy', 'map', 'purple', 3),

-- Analysis Tools
('Brand Position Audit', 'brand-position-audit', 'For brand strategy and messaging', 'analysis', 'search', 'orange', 4),
('Customer Clarity Canvas', 'customer-clarity', 'For customer research and positioning', 'analysis', 'users', 'teal', 5),
('Customer Journey Blueprint', 'customer-journey', 'For mapping customer touchpoints', 'analysis', 'route', 'indigo', 6),
('Marketing Audit Checklist', 'marketing-audit', 'For comprehensive marketing assessment', 'analysis', 'check-square', 'red', 7),
('Root Cause Explorer', 'root-cause-explorer', 'For identifying marketing challenges', 'analysis', 'search', 'yellow', 8),

-- Planning Tools
('Priority Focus Grid', 'priority-grid', 'For prioritizing marketing activities', 'planning', 'grid', 'pink', 9),
('RACI Clarity Chart', 'raci-chart', 'For team responsibility mapping', 'planning', 'users', 'cyan', 10),
('Content Strategy', 'content-strategy', 'For content planning and SEO', 'planning', 'file-text', 'emerald', 11),
('Channel Optimizer', 'channel-optimizer', 'For customer acquisition and growth', 'planning', 'share', 'violet', 12),

-- Optimization Tools
('Conversion Optimizer', 'conversion-optimizer', 'For sales funnel and ROI optimization', 'optimization', 'trending-up', 'amber', 13),
('Budget Allocator', 'budget-allocator', 'For marketing spend optimization', 'optimization', 'dollar-sign', 'lime', 14),
('KPI Tracker', 'kpi-tracker', 'For team management and performance metrics', 'optimization', 'bar-chart', 'rose', 15),

-- Communication Tools
('Messaging Framework', 'messaging-framework', 'For value propositions and communication', 'communication', 'message-circle', 'sky', 16),
('Go-to-Market Strategy', 'gtm-strategy', 'For product/service launches', 'communication', 'rocket', 'fuchsia', 17),
('Competitive Analysis', 'competitive-analysis', 'For competitor research and positioning', 'communication', 'shield', 'slate', 18);

-- Insert steps for key tools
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
FROM public.strategy_tools t WHERE t.slug = 'vision-mapper';

INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    2,
    'Mission Statement',
    'Create a clear mission statement',
    'What is your company''s mission? What problem do you solve?',
    'question',
    2
FROM public.strategy_tools t WHERE t.slug = 'vision-mapper';

INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    3,
    'Core Values',
    'Identify your core values',
    'What are your company''s core values?',
    'question',
    3
FROM public.strategy_tools t WHERE t.slug = 'vision-mapper';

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
FROM public.strategy_tools t WHERE t.slug = 'customer-clarity';

INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    2,
    'Pain Points',
    'Understand customer challenges',
    'What are your customer''s biggest pain points?',
    'question',
    2
FROM public.strategy_tools t WHERE t.slug = 'customer-clarity';

INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    3,
    'Value Proposition',
    'Define your unique value',
    'How do you solve your customer''s problems?',
    'question',
    3
FROM public.strategy_tools t WHERE t.slug = 'customer-clarity';

-- Brand Position Audit steps
INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    1,
    'Current Brand Analysis',
    'Analyze your current brand positioning',
    'How would you describe your current brand positioning in the market?',
    'question',
    1
FROM public.strategy_tools t WHERE t.slug = 'brand-position-audit';

INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    2,
    'Competitor Analysis',
    'Identify and analyze competitors',
    'Who are your main competitors and how do they position themselves?',
    'question',
    2
FROM public.strategy_tools t WHERE t.slug = 'brand-position-audit';

-- Strategic Smart Goal Builder steps
INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    1,
    'Current Performance',
    'Assess current performance',
    'What is your current performance in this area?',
    'question',
    1
FROM public.strategy_tools t WHERE t.slug = 'smart-goal-builder';

INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    2,
    'SMART Goals',
    'Create SMART goals',
    'What specific, measurable goals do you want to achieve?',
    'question',
    2
FROM public.strategy_tools t WHERE t.slug = 'smart-goal-builder';

-- Content Strategy steps
INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    1,
    'Content Goals',
    'Define content marketing goals',
    'What are your main content marketing goals?',
    'question',
    1
FROM public.strategy_tools t WHERE t.slug = 'content-strategy';

INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    2,
    'Content Calendar',
    'Plan content calendar',
    'What type of content will you create and when?',
    'question',
    2
FROM public.strategy_tools t WHERE t.slug = 'content-strategy';

-- Conversion Optimizer steps
INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    1,
    'Current Funnel Analysis',
    'Analyze current sales funnel',
    'What does your current sales funnel look like?',
    'question',
    1
FROM public.strategy_tools t WHERE t.slug = 'conversion-optimizer';

INSERT INTO public.strategy_tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, sort_order)
SELECT 
    t.id,
    2,
    'Optimization Opportunities',
    'Identify optimization opportunities',
    'Where do you see the biggest opportunities for improvement?',
    'question',
    2
FROM public.strategy_tools t WHERE t.slug = 'conversion-optimizer';

-- Create indexes for better performance
CREATE INDEX idx_strategy_tools_slug ON public.strategy_tools(slug);
CREATE INDEX idx_strategy_tools_category ON public.strategy_tools(category);
CREATE INDEX idx_strategy_tools_is_active ON public.strategy_tools(is_active);
CREATE INDEX idx_strategy_tool_steps_tool_id ON public.strategy_tool_steps(tool_id);
CREATE INDEX idx_strategy_tool_steps_step_number ON public.strategy_tool_steps(step_number);
CREATE INDEX idx_strategy_sessions_session_id ON public.strategy_sessions(session_id);
CREATE INDEX idx_strategy_sessions_user_id ON public.strategy_sessions(user_id);
CREATE INDEX idx_strategy_sessions_status ON public.strategy_sessions(status);
CREATE INDEX idx_strategy_sessions_phase ON public.strategy_sessions(phase);
CREATE INDEX idx_strategy_messages_session_id ON public.strategy_messages(session_id);
CREATE INDEX idx_strategy_messages_created_at ON public.strategy_messages(created_at);
CREATE INDEX idx_strategy_messages_sender ON public.strategy_messages(sender);
CREATE INDEX idx_strategy_analytics_session_id ON public.strategy_analytics(session_id);
CREATE INDEX idx_strategy_analytics_event_type ON public.strategy_analytics(event_type);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_strategy_tools_updated_at BEFORE UPDATE ON public.strategy_tools FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_strategy_tool_steps_updated_at BEFORE UPDATE ON public.strategy_tool_steps FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_strategy_sessions_updated_at BEFORE UPDATE ON public.strategy_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to update last_activity on strategy_sessions
CREATE OR REPLACE FUNCTION update_session_activity()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.strategy_sessions 
    SET last_activity = NOW() 
    WHERE session_id = NEW.session_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to update session activity when messages are added
CREATE TRIGGER update_session_activity_trigger 
    AFTER INSERT ON public.strategy_messages 
    FOR EACH ROW EXECUTE FUNCTION update_session_activity();

-- Enable Row Level Security (RLS)
ALTER TABLE public.strategy_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_tool_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_analytics ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (allow all for now, can be restricted later)
CREATE POLICY "Allow all operations on strategy_tools" ON public.strategy_tools FOR ALL USING (true);
CREATE POLICY "Allow all operations on strategy_tool_steps" ON public.strategy_tool_steps FOR ALL USING (true);
CREATE POLICY "Allow all operations on users" ON public.users FOR ALL USING (true);
CREATE POLICY "Allow all operations on strategy_sessions" ON public.strategy_sessions FOR ALL USING (true);
CREATE POLICY "Allow all operations on strategy_messages" ON public.strategy_messages FOR ALL USING (true);
CREATE POLICY "Allow all operations on strategy_analytics" ON public.strategy_analytics FOR ALL USING (true);

-- Grant permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- Success message
SELECT 'Complete database setup finished successfully! All 18 tools and session management are ready.' as message;
