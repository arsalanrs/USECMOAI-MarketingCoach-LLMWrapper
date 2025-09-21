# 🚀 USECMO.AI Backend Setup Guide

This guide will help you set up the complete backend infrastructure for your USECMO.AI application, including database, authentication, and AI-powered conversation completion.

## 📋 Prerequisites

- [Supabase Account](https://supabase.com) (Free tier available)
- [OpenAI API Key](https://platform.openai.com) (for AI features)
- [N8N Account](https://n8n.io) (Free tier available)
- Node.js 18+ installed

## 🗄️ Step 1: Supabase Database Setup

### 1.1 Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: `usecmo-ai`
   - **Database Password**: Generate a strong password
   - **Region**: Choose closest to your users
5. Click "Create new project"

### 1.2 Run Database Schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `database_schema.sql` from your project
3. Paste and run the SQL script
4. Verify tables are created:
   - `users`
   - `user_projects` 
   - `strategy_sessions` (updated with new columns)

### 1.3 Get Supabase Credentials

1. Go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (e.g., `https://xyz.supabase.co`)
   - **anon public** key
   - **service_role** key (keep this secret!)

## 🤖 Step 2: OpenAI Setup

### 2.1 Get OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com)
2. Sign up or log in
3. Go to **API Keys**
4. Click "Create new secret key"
5. Copy the key (starts with `sk-`)

### 2.2 Add Credits

1. Go to **Billing** → **Usage limits**
2. Add payment method and credits ($5-10 is enough for testing)

## ⚡ Step 3: N8N Workflow Setup

### 3.1 Create N8N Account

1. Go to [N8N Cloud](https://app.n8n.cloud) or [self-host](https://docs.n8n.io/hosting/)
2. Sign up for free account
3. Create a new workflow

### 3.2 Import Conversation Completion Workflow

1. In N8N, click **Import from File**
2. Upload `n8n-workflows/conversation-completion.json`
3. The workflow will be imported with all nodes

### 3.3 Configure N8N Credentials

1. Go to **Credentials** in N8N
2. Add **OpenAI** credential:
   - **API Key**: Your OpenAI API key
3. Add **Supabase** credential:
   - **Host**: Your Supabase URL
   - **Service Role Key**: Your Supabase service role key

### 3.4 Activate Workflow

1. Click the **Active** toggle in your workflow
2. Copy the webhook URL (e.g., `https://your-n8n.app/webhook/conversation-complete`)

## 🔧 Step 4: Environment Configuration

### 4.1 Create Environment File

1. Copy `env.example` to `.env` in your project root
2. Fill in your actual values:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# N8N Configuration  
N8N_WEBHOOK_URL=https://your-n8n.app/webhook/conversation-complete
N8N_API_KEY=your_n8n_api_key

# OpenAI Configuration
OPENAI_API_KEY=sk-your_openai_key_here

# Application Configuration
VITE_APP_NAME=USECMO.AI
VITE_APP_VERSION=1.0.0
```

### 4.2 Update Supabase Client

Your `src/lib/supabase.ts` should already be configured correctly, but verify it matches your Supabase URL and anon key.

## 🧪 Step 5: Testing the Setup

### 5.1 Test Database Connection

```bash
npm run dev
```

1. Go to `http://localhost:3003`
2. Try to register a new user
3. Check Supabase **Authentication** → **Users** to see if user was created
4. Check **Table Editor** → **users** to see user data

### 5.2 Test Chat Functionality

1. Start a new chat session
2. Send a few messages
3. Check **Table Editor** → **strategy_sessions** to see session data
4. Check **Table Editor** → **session_messages** to see message data

### 5.3 Test Conversation Completion

1. Have a complete conversation with the AI
2. The system should automatically detect completion
3. Check if `is_completed` is set to `true` in `strategy_sessions`
4. Verify `completion_summary` and `final_output` are populated

## 🔐 Step 6: Security Configuration

### 6.1 Row Level Security (RLS)

The database schema includes RLS policies that ensure:
- Users can only see their own data
- Anonymous users can create sessions but not see other users' data
- All data is properly isolated by user

### 6.2 API Security

- Never expose your service role key in frontend code
- Use environment variables for all sensitive data
- The anon key is safe to use in frontend (it has limited permissions)

## 🚀 Step 7: Production Deployment

### 7.1 Environment Variables

Make sure to set these in your production environment:
- All Supabase credentials
- OpenAI API key
- N8N webhook URL
- Any other service credentials

### 7.2 Database Backups

1. In Supabase, go to **Settings** → **Database**
2. Enable **Point-in-time Recovery**
3. Set up regular backups

### 7.3 Monitoring

1. Set up monitoring for:
   - Database performance
   - API usage
   - Error rates
   - User authentication

## 🛠️ Troubleshooting

### Common Issues

**Database Connection Errors:**
- Verify Supabase URL and keys
- Check if RLS policies are blocking access
- Ensure tables exist and have correct schema

**Authentication Issues:**
- Verify Supabase auth is enabled
- Check email confirmation settings
- Ensure RLS policies allow user operations

**N8N Workflow Issues:**
- Check webhook URL is correct
- Verify OpenAI API key has credits
- Check N8N workflow is active
- Review N8N execution logs

**AI Completion Not Working:**
- Verify OpenAI API key is valid
- Check if conversation has enough content
- Review N8N workflow execution
- Check database for completion flags

### Getting Help

1. Check Supabase logs in **Logs** section
2. Review N8N execution history
3. Check browser console for frontend errors
4. Verify all environment variables are set

## 📊 Monitoring & Analytics

### Key Metrics to Track

1. **User Registration Rate**
2. **Chat Session Completion Rate** 
3. **AI Response Quality**
4. **Database Performance**
5. **API Usage Costs**

### Supabase Dashboard

Monitor these sections:
- **Authentication** → User signups and logins
- **Database** → Query performance and usage
- **API** → Request volume and errors
- **Logs** → System events and errors

## 🎉 You're Ready!

Your USECMO.AI backend is now fully configured with:

✅ **User Authentication** - Secure signup/login system  
✅ **Database Storage** - User data and conversation history  
✅ **AI Integration** - OpenAI-powered conversation completion  
✅ **Project Management** - Organize conversations into projects  
✅ **Security** - Row-level security and data isolation  

The system supports your demo-first user flow:
1. Users can try the chatbot without signing up
2. When they want to save, they're prompted to create an account
3. Their conversation is automatically linked to their account
4. They can organize conversations into projects

Happy coding! 🚀
