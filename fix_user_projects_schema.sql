-- Fix user_projects table schema
-- Add missing session_ids column if it doesn't exist

-- Check if session_ids column exists, if not add it
DO $$
BEGIN
    -- Add session_ids column if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'user_projects' 
        AND column_name = 'session_ids'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.user_projects 
        ADD COLUMN session_ids TEXT[] DEFAULT '{}';
        
        RAISE NOTICE 'Added session_ids column to user_projects table';
    ELSE
        RAISE NOTICE 'session_ids column already exists in user_projects table';
    END IF;
END $$;

-- Also ensure the table has the correct structure
-- Add any other missing columns that might be needed
DO $$
BEGIN
    -- Add project_description if missing
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'user_projects' 
        AND column_name = 'project_description'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.user_projects 
        ADD COLUMN project_description TEXT;
        
        RAISE NOTICE 'Added project_description column to user_projects table';
    END IF;
    
    -- Add updated_at if missing
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'user_projects' 
        AND column_name = 'updated_at'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.user_projects 
        ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
        
        RAISE NOTICE 'Added updated_at column to user_projects table';
    END IF;
    
    -- Add deleted_at if missing (for soft deletes)
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'user_projects' 
        AND column_name = 'deleted_at'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.user_projects 
        ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
        
        RAISE NOTICE 'Added deleted_at column to user_projects table';
    END IF;
END $$;

-- Create or update the updated_at trigger
CREATE OR REPLACE FUNCTION update_user_projects_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists and create new one
DROP TRIGGER IF EXISTS update_user_projects_updated_at ON public.user_projects;
CREATE TRIGGER update_user_projects_updated_at
    BEFORE UPDATE ON public.user_projects
    FOR EACH ROW
    EXECUTE FUNCTION update_user_projects_updated_at();

-- Verify the table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'user_projects' 
AND table_schema = 'public'
ORDER BY ordinal_position;
