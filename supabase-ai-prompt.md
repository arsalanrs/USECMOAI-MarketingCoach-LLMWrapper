# Supabase AI Prompt for Profiles Table Setup

## **Context:**
I'm building a React application with Supabase authentication. I need to set up a `public.profiles` table that references `auth.users` following Supabase's recommended approach.

## **Current Issue:**
I'm getting this error when trying to create the profiles table:
```
ERROR: 42703: column "user_id" referenced in foreign key constraint does not exist
```

## **What I Need:**
1. Create a `public.profiles` table that references `auth.users(id)`
2. Set up proper RLS policies
3. Create a trigger to automatically create profiles when users sign up
4. Update existing tables to reference `auth.users` instead of a custom users table

## **Current Database State:**
- ✅ `auth.users` table exists (Supabase built-in)
- ✅ `user_projects`, `strategy_sessions`, `strategy_messages`, `session_exports` tables exist
- ❌ `public.profiles` table doesn't exist yet
- ❌ Old `public.users` table exists (needs to be removed)

## **Requirements:**
- Use the profiles table approach (Supabase recommended)
- Enable RLS with proper policies
- Automatic profile creation via trigger
- Foreign key constraints to `auth.users(id)`
- Support for full_name and avatar_url fields
- 20 project limit per user
- Soft delete functionality

## **Please Provide:**
1. Complete SQL script to create the profiles table
2. RLS policies for all tables
3. Trigger for automatic profile creation
4. Update existing tables to reference auth.users
5. Any additional setup needed

## **Expected Result:**
- Clean profiles table setup
- No foreign key constraint errors
- Proper RLS policies
- Automatic profile creation
- All tables referencing auth.users correctly

Please provide a complete, working SQL script that I can run in my Supabase SQL editor.
