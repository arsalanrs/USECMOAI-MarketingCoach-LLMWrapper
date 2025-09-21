-- Migration script for existing USECMO.AI data
-- Run this AFTER running the main database_schema.sql

-- This script handles migration of existing strategy_sessions data
-- to work with the new user authentication system

-- 1. Update existing strategy_sessions to have NULL user_id (for demo sessions)
-- This allows existing sessions to continue working while new ones can be linked to users
UPDATE strategy_sessions 
SET user_id = NULL 
WHERE user_id IS NULL;

-- 2. Set default values for new columns
UPDATE strategy_sessions 
SET is_completed = FALSE 
WHERE is_completed IS NULL;

-- 3. Create a default "Demo Project" for any existing sessions that might need it
-- (This is optional - you can skip this if you don't want to create demo projects)
INSERT INTO user_projects (user_id, project_name, project_description, session_ids)
SELECT 
  NULL as user_id,
  'Demo Sessions' as project_name,
  'Legacy demo sessions from before user authentication' as project_description,
  ARRAY_AGG(id::text) as session_ids
FROM strategy_sessions 
WHERE user_id IS NULL
GROUP BY 1, 2, 3
ON CONFLICT DO NOTHING;

-- 4. Add any missing indexes (in case they weren't created)
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_user_id ON strategy_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_project_id ON strategy_sessions(project_id);
CREATE INDEX IF NOT EXISTS idx_strategy_sessions_completed ON strategy_sessions(is_completed);

-- 5. Verify the migration
SELECT 
  'Migration Summary' as info,
  COUNT(*) as total_sessions,
  COUNT(CASE WHEN user_id IS NULL THEN 1 END) as demo_sessions,
  COUNT(CASE WHEN user_id IS NOT NULL THEN 1 END) as user_sessions,
  COUNT(CASE WHEN is_completed = TRUE THEN 1 END) as completed_sessions
FROM strategy_sessions;

-- 6. Show any potential issues
SELECT 
  'Potential Issues' as info,
  COUNT(*) as sessions_without_progress
FROM strategy_sessions 
WHERE progress_percentage IS NULL;

-- Success message
SELECT 'Migration completed successfully! Your existing data is preserved and ready for the new authentication system.' as status;
