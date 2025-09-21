# Manual RLS Policy Fix Instructions

## 🚨 **URGENT: Run this SQL in your Supabase Dashboard**

Since the automated script failed, please run this SQL directly in your Supabase SQL Editor:

### **Step 1: Go to Supabase Dashboard**
1. Go to https://supabase.com/dashboard/project/htutxkjczmvoqjvnyipz
2. Click on "SQL Editor" in the left sidebar
3. Create a new query

### **Step 2: Copy and paste this SQL:**

```sql
-- Fix RLS Policies for USECMO.AI
-- This will fix the authentication and data access issues

-- 1. Drop all existing policies
DROP POLICY IF EXISTS "Profiles: select own" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: insert own" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: update own" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: delete own" ON public.profiles;

DROP POLICY IF EXISTS "User projects: select own" ON public.user_projects;
DROP POLICY IF EXISTS "User projects: insert own" ON public.user_projects;
DROP POLICY IF EXISTS "User projects: update own" ON public.user_projects;
DROP POLICY IF EXISTS "User projects: delete own" ON public.user_projects;

DROP POLICY IF EXISTS "Strategy sessions: select own" ON public.strategy_sessions;
DROP POLICY IF EXISTS "Strategy sessions: insert own" ON public.strategy_sessions;
DROP POLICY IF EXISTS "Strategy sessions: update own" ON public.strategy_sessions;
DROP POLICY IF EXISTS "Strategy sessions: delete own" ON public.strategy_sessions;

DROP POLICY IF EXISTS "Strategy messages: select own" ON public.strategy_messages;
DROP POLICY IF EXISTS "Strategy messages: insert own" ON public.strategy_messages;
DROP POLICY IF EXISTS "Strategy messages: update own" ON public.strategy_messages;
DROP POLICY IF EXISTS "Strategy messages: delete own" ON public.strategy_messages;

-- 2. Create new, working RLS policies

-- Profiles policies
CREATE POLICY "profiles_select_own" ON public.profiles 
FOR SELECT TO authenticated 
USING (user_id = auth.uid());

CREATE POLICY "profiles_insert_own" ON public.profiles 
FOR INSERT TO authenticated 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "profiles_update_own" ON public.profiles 
FOR UPDATE TO authenticated 
USING (user_id = auth.uid()) 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "profiles_delete_own" ON public.profiles 
FOR DELETE TO authenticated 
USING (user_id = auth.uid());

-- User projects policies
CREATE POLICY "user_projects_select_own" ON public.user_projects 
FOR SELECT TO authenticated 
USING (user_id = auth.uid());

CREATE POLICY "user_projects_insert_own" ON public.user_projects 
FOR INSERT TO authenticated 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "user_projects_update_own" ON public.user_projects 
FOR UPDATE TO authenticated 
USING (user_id = auth.uid()) 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "user_projects_delete_own" ON public.user_projects 
FOR DELETE TO authenticated 
USING (user_id = auth.uid());

-- Strategy sessions policies
CREATE POLICY "strategy_sessions_select_own" ON public.strategy_sessions 
FOR SELECT TO authenticated 
USING (user_id = auth.uid());

CREATE POLICY "strategy_sessions_insert_own" ON public.strategy_sessions 
FOR INSERT TO authenticated 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "strategy_sessions_update_own" ON public.strategy_sessions 
FOR UPDATE TO authenticated 
USING (user_id = auth.uid()) 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "strategy_sessions_delete_own" ON public.strategy_sessions 
FOR DELETE TO authenticated 
USING (user_id = auth.uid());

-- Strategy messages policies
CREATE POLICY "strategy_messages_select_own" ON public.strategy_messages 
FOR SELECT TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = strategy_messages.session_id 
    AND s.user_id = auth.uid()
  )
);

CREATE POLICY "strategy_messages_insert_own" ON public.strategy_messages 
FOR INSERT TO authenticated 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = strategy_messages.session_id 
    AND s.user_id = auth.uid()
  )
);

CREATE POLICY "strategy_messages_update_own" ON public.strategy_messages 
FOR UPDATE TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = strategy_messages.session_id 
    AND s.user_id = auth.uid()
  )
) 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = strategy_messages.session_id 
    AND s.user_id = auth.uid()
  )
);

CREATE POLICY "strategy_messages_delete_own" ON public.strategy_messages 
FOR DELETE TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.strategy_sessions s 
    WHERE s.session_id = strategy_messages.session_id 
    AND s.user_id = auth.uid()
  )
);

-- 3. Ensure RLS is enabled
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strategy_messages ENABLE ROW LEVEL SECURITY;
```

### **Step 3: Execute the SQL**
1. Click "Run" to execute the SQL
2. You should see "Success. No rows returned" or similar success message

### **Step 4: Test the Fix**
After running the SQL, refresh your browser and try logging in again. The Projects page should now load properly.

---

## 🔍 **What This Fixes:**

1. **RLS Policies** - Ensures users can only access their own data
2. **Authentication** - Properly integrates with Supabase Auth
3. **Data Access** - Allows authenticated users to read/write their projects
4. **Security** - Blocks unauthorized access to user data

---

## ⚠️ **Important Notes:**

- This must be run in the Supabase dashboard, not in the application
- Make sure you're logged into the correct Supabase project
- The SQL will drop and recreate all RLS policies
- This is safe to run - it won't delete any data, only policies

---

**After running this SQL, the application should work correctly!**
