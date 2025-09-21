-- Quick Database Setup for USECMO.AI Marketing Strategy Coach
-- Run this in Supabase SQL Editor

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create strategy_tools table
CREATE TABLE IF NOT EXISTS strategy_tools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    category TEXT,
    difficulty TEXT DEFAULT 'intermediate',
    icon_name TEXT DEFAULT 'target',
    color_scheme TEXT DEFAULT 'blue',
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tool_steps table
CREATE TABLE IF NOT EXISTS tool_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tool_id UUID REFERENCES strategy_tools(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    step_title TEXT NOT NULL,
    step_description TEXT,
    step_question TEXT NOT NULL,
    step_type TEXT DEFAULT 'text',
    validation_rules JSONB,
    is_required BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create strategy_sessions table
CREATE TABLE IF NOT EXISTS strategy_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID,
    session_name TEXT,
    tool_id UUID REFERENCES strategy_tools(id),
    current_step INTEGER DEFAULT 0,
    progress_percentage INTEGER DEFAULT 0,
    session_data JSONB,
    status TEXT DEFAULT 'active',
    phase TEXT DEFAULT 'discovery',
    step_info TEXT,
    tool_recommendation TEXT,
    tool_execution BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create session_messages table
CREATE TABLE IF NOT EXISTS session_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES strategy_sessions(id) ON DELETE CASCADE,
    sender TEXT NOT NULL CHECK (sender IN ('user', 'assistant')),
    message TEXT NOT NULL,
    message_type TEXT DEFAULT 'text',
    step_context TEXT,
    is_quick_solve BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert the 18 Marketing Strategy Tools
INSERT INTO strategy_tools (name, slug, description, category, difficulty, icon_name, color_scheme, sort_order) VALUES
('Vision Mapper', 'vision-mapper', 'For overall strategy and goal setting', 'Strategy', 'beginner', 'target', 'blue', 1),
('Competitive Analysis', 'competitive-analysis', 'For competitor research and positioning', 'Research', 'intermediate', 'search', 'green', 2),
('Go-to-Market Strategy', 'gtm-strategy', 'For product/service launches', 'Strategy', 'advanced', 'rocket', 'purple', 3),
('Brand Positioning', 'brand-positioning', 'For brand strategy and messaging', 'Brand', 'intermediate', 'award', 'orange', 4),
('Content Strategy', 'content-strategy', 'For content planning and SEO', 'Content', 'intermediate', 'file-text', 'teal', 5),
('Conversion Optimizer', 'conversion-optimizer', 'For sales funnel and ROI optimization', 'Optimization', 'advanced', 'trending-up', 'red', 6),
('Channel Optimizer', 'channel-optimizer', 'For customer acquisition and growth', 'Growth', 'intermediate', 'users', 'indigo', 7),
('Budget Allocator', 'budget-allocator', 'For marketing spend optimization', 'Finance', 'advanced', 'dollar-sign', 'yellow', 8),
('Messaging Framework', 'messaging-framework', 'For value propositions and communication', 'Brand', 'intermediate', 'message-circle', 'pink', 9),
('KPI Tracker', 'kpi-tracker', 'For team management and performance metrics', 'Analytics', 'intermediate', 'bar-chart', 'cyan', 10),
('Customer Clarity Canvas', 'customer-clarity-canvas', 'For understanding target customers', 'Research', 'beginner', 'user', 'emerald', 11),
('Brand Position Audit', 'brand-position-audit', 'For analyzing brand positioning', 'Brand', 'intermediate', 'shield', 'amber', 12),
('Strategic Smart Goal Builder', 'smart-goal-builder', 'For creating measurable marketing goals', 'Strategy', 'beginner', 'flag', 'violet', 13),
('Content Calendar Planner', 'content-calendar', 'For content planning and scheduling', 'Content', 'beginner', 'calendar', 'sky', 14),
('Social Media Strategy', 'social-media-strategy', 'For social media planning and execution', 'Social', 'intermediate', 'share-2', 'rose', 15),
('Email Marketing Optimizer', 'email-optimizer', 'For email campaign optimization', 'Email', 'intermediate', 'mail', 'lime', 16),
('SEO Strategy Builder', 'seo-strategy', 'For search engine optimization', 'SEO', 'advanced', 'search', 'emerald', 17),
('Conversion Funnel Analyzer', 'funnel-analyzer', 'For analyzing and optimizing conversion funnels', 'Analytics', 'advanced', 'funnel', 'red', 18);

-- Create sample steps for Vision Mapper
INSERT INTO tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, validation_rules) VALUES
((SELECT id FROM strategy_tools WHERE slug = 'vision-mapper'), 1, 'Business Vision', 'Define your company vision', 'What is your company''s ultimate vision for the next 3-5 years?', 'text', '{"min_length": 10}'),
((SELECT id FROM strategy_tools WHERE slug = 'vision-mapper'), 2, 'Mission Statement', 'Create your mission statement', 'What is your company''s mission statement?', 'text', '{"min_length": 20}'),
((SELECT id FROM strategy_tools WHERE slug = 'vision-mapper'), 3, 'Core Values', 'Identify core values', 'What are your company''s top 3 core values?', 'text', '{"min_length": 15}'),
((SELECT id FROM strategy_tools WHERE slug = 'vision-mapper'), 4, 'Success Metrics', 'Define success metrics', 'How will you measure success in achieving this vision?', 'text', '{"min_length": 10}');

-- Create sample steps for Customer Clarity Canvas
INSERT INTO tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, validation_rules) VALUES
((SELECT id FROM strategy_tools WHERE slug = 'customer-clarity-canvas'), 1, 'Customer Discovery', 'Identify your ideal customer', 'Who is your ideal customer? Describe them in detail.', 'text', '{"min_length": 20}'),
((SELECT id FROM strategy_tools WHERE slug = 'customer-clarity-canvas'), 2, 'Pain Points', 'Understand customer challenges', 'What are your customer''s biggest pain points?', 'text', '{"min_length": 15}'),
((SELECT id FROM strategy_tools WHERE slug = 'customer-clarity-canvas'), 3, 'Goals and Aspirations', 'Identify customer goals', 'What are your customer''s main goals and aspirations?', 'text', '{"min_length": 15}'),
((SELECT id FROM strategy_tools WHERE slug = 'customer-clarity-canvas'), 4, 'Buying Behavior', 'Understand purchase patterns', 'How does your customer typically make purchasing decisions?', 'text', '{"min_length": 20}');

-- Create sample steps for Brand Position Audit
INSERT INTO tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, validation_rules) VALUES
((SELECT id FROM strategy_tools WHERE slug = 'brand-position-audit'), 1, 'Current Brand Analysis', 'Analyze current positioning', 'How would you describe your current brand positioning in the market?', 'text', '{"min_length": 20}'),
((SELECT id FROM strategy_tools WHERE slug = 'brand-position-audit'), 2, 'Competitor Analysis', 'Identify key competitors', 'Who are your main competitors and how do they position themselves?', 'text', '{"min_length": 25}'),
((SELECT id FROM strategy_tools WHERE slug = 'brand-position-audit'), 3, 'Differentiation', 'Find unique value proposition', 'What makes your brand unique compared to competitors?', 'text', '{"min_length": 20}'),
((SELECT id FROM strategy_tools WHERE slug = 'brand-position-audit'), 4, 'Target Audience', 'Define target market', 'Who is your target audience for this brand positioning?', 'text', '{"min_length": 15}');

-- Create sample steps for Strategic Smart Goal Builder
INSERT INTO tool_steps (tool_id, step_number, step_title, step_description, step_question, step_type, validation_rules) VALUES
((SELECT id FROM strategy_tools WHERE slug = 'smart-goal-builder'), 1, 'Current Performance', 'Assess current state', 'What is your current performance in this area?', 'text', '{"min_length": 10}'),
((SELECT id FROM strategy_tools WHERE slug = 'smart-goal-builder'), 2, 'Specific Goal', 'Define specific goal', 'What specific goal do you want to achieve?', 'text', '{"min_length": 15}'),
((SELECT id FROM strategy_tools WHERE slug = 'smart-goal-builder'), 3, 'Measurable Metrics', 'Set measurable targets', 'How will you measure progress toward this goal?', 'text', '{"min_length": 15}'),
((SELECT id FROM strategy_tools WHERE slug = 'smart-goal-builder'), 4, 'Timeline', 'Set realistic timeline', 'What is your timeline for achieving this goal?', 'text', '{"min_length": 10}');

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_strategy_tools_slug ON strategy_tools(slug);
CREATE INDEX IF NOT EXISTS idx_strategy_tools_category ON strategy_tools(category);
CREATE INDEX IF NOT EXISTS idx_strategy_tools_active ON strategy_tools(is_active);
CREATE INDEX IF NOT EXISTS idx_tool_steps_tool_id ON tool_steps(tool_id);
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_user_id ON strategy_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_status ON strategy_sessions(status);
CREATE INDEX IF NOT EXISTS idx_session_messages_session_id ON session_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_session_messages_created_at ON session_messages(created_at);

-- Create a function to get tool with steps
CREATE OR REPLACE FUNCTION get_tool_with_steps(tool_slug TEXT)
RETURNS JSON AS $$
DECLARE
    tool_record RECORD;
    steps_json JSON;
    result JSON;
BEGIN
    -- Get tool information
    SELECT * INTO tool_record FROM strategy_tools WHERE slug = tool_slug AND is_active = TRUE;
    
    IF NOT FOUND THEN
        RETURN NULL;
    END IF;
    
    -- Get steps for this tool
    SELECT json_agg(
        json_build_object(
            'id', id,
            'step_number', step_number,
            'step_title', step_title,
            'step_description', step_description,
            'step_question', step_question,
            'step_type', step_type,
            'validation_rules', validation_rules,
            'is_required', is_required
        ) ORDER BY step_number
    ) INTO steps_json
    FROM tool_steps 
    WHERE tool_id = tool_record.id;
    
    -- Build result
    result := json_build_object(
        'tool', json_build_object(
            'id', tool_record.id,
            'name', tool_record.name,
            'slug', tool_record.slug,
            'description', tool_record.description,
            'category', tool_record.category,
            'difficulty', tool_record.difficulty,
            'icon_name', tool_record.icon_name,
            'color_scheme', tool_record.color_scheme,
            'is_active', tool_record.is_active,
            'sort_order', tool_record.sort_order
        ),
        'steps', COALESCE(steps_json, '[]'::json)
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- Insert a test session to verify everything works
INSERT INTO strategy_sessions (session_name, status, phase, step_info) VALUES
('Test Session', 'active', 'discovery', 'AI Marketing Strategy Coach');

-- Verify the setup
SELECT 
    'Database Setup Complete!' as status,
    COUNT(*) as total_tools,
    (SELECT COUNT(*) FROM tool_steps) as total_steps,
    (SELECT COUNT(*) FROM strategy_sessions) as total_sessions
FROM strategy_tools;
