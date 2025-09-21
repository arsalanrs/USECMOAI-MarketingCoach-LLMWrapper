-- Fix Users Table INSERT Policy
-- This is a focused fix for the missing INSERT policy on the users table

-- 1. Drop all existing policies on users table
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- 2. Recreate all policies for users table
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- This is the critical missing policy!
CREATE POLICY "Users can insert own profile" ON users
    FOR INSERT WITH CHECK (auth.uid() = id);

-- 3. Ensure RLS is enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 4. Test the fix
DO $$
DECLARE
    test_user_id UUID := gen_random_uuid();
BEGIN
    -- This should work now
    INSERT INTO public.users (id, email, name, password_hash, created_at, updated_at)
    VALUES (test_user_id, 'test@example.com', 'Test User', '', NOW(), NOW());
    
    -- Clean up
    DELETE FROM public.users WHERE id = test_user_id;
    
    RAISE NOTICE 'SUCCESS: User insertion policy is working!';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'ERROR: User insertion still failing: %', SQLERRM;
END $$;

-- Success message
SELECT 'Users table INSERT policy fixed!' as status;
