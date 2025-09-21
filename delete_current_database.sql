-- Delete Current Database - USECMO.AI Marketing Strategy Coach
-- WARNING: This will delete ALL data in your current database
-- Make sure you have backups if needed

-- Drop all tables in correct order (due to foreign key constraints)
DROP TABLE IF EXISTS public.strategy_analytics CASCADE;
DROP TABLE IF EXISTS public.strategy_messages CASCADE;
DROP TABLE IF EXISTS public.strategy_sessions CASCADE;
DROP TABLE IF EXISTS public.strategy_tool_steps CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.strategy_tools CASCADE;

-- Drop any custom functions
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS update_session_activity() CASCADE;

-- Drop any custom types if they exist
DROP TYPE IF EXISTS public.session_status CASCADE;
DROP TYPE IF EXISTS public.message_type CASCADE;
DROP TYPE IF EXISTS public.event_type CASCADE;

-- Success message
SELECT 'Current database deleted successfully! You can now run the complete database setup.' as message;
