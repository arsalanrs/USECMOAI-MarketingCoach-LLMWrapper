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

-the irre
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
