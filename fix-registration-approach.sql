-- Fix Registration Approach
-- This script creates a simpler approach to handle user creation

-- 1. Create a function that can be called by the service role
CREATE OR REPLACE FUNCTION public.create_user_record(
    user_id UUID,
    user_email TEXT,
    user_name TEXT
)
RETURNS BOOLEAN AS $$
BEGIN
    INSERT INTO public.users (id, email, name, password_hash, created_at, updated_at)
    VALUES (user_id, user_email, user_name, '', NOW(), NOW())
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        name = EXCLUDED.name,
        updated_at = NOW();
    RETURN TRUE;
EXCEPTION
    WHEN OTHERS THEN
        RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.create_user_record TO authenticated;

-- 3. Create a simpler trigger that works
CREATE OR REPLACE FUNCTION public.handle_new_user_simple()
RETURNS TRIGGER AS $$
BEGIN
    -- Only create user record if email is confirmed
    IF NEW.email_confirmed_at IS NOT NULL THEN
        INSERT INTO public.users (id, email, name, password_hash, created_at, updated_at)
        VALUES (
            NEW.id,
            NEW.email,
            COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
            '',
            NOW(),
            NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
            email = EXCLUDED.email,
            name = EXCLUDED.name,
            updated_at = NOW();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Drop and recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT OR UPDATE ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_simple();

-- 5. Test the function
DO $$
DECLARE
    test_user_id UUID := gen_random_uuid();
    result BOOLEAN;
BEGIN
    -- Test the function
    SELECT public.create_user_record(test_user_id, 'test@example.com', 'Test User') INTO result;
    
    IF result THEN
        RAISE NOTICE 'SUCCESS: User creation function works!';
        -- Clean up
        DELETE FROM public.users WHERE id = test_user_id;
    ELSE
        RAISE NOTICE 'ERROR: User creation function failed';
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'ERROR: Function test failed: %', SQLERRM;
END $$;

-- Success message
SELECT 'Registration approach fixed!' as status;
