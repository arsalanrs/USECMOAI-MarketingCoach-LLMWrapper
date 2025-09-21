# 🔌 USECMO.AI API Reference

Quick reference for all API endpoints and data structures used in the application.

## 🗄️ Database Tables

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### User Projects Table
```sql
CREATE TABLE user_projects (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  project_name VARCHAR(255) NOT NULL,
  project_description TEXT,
  session_ids TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Strategy Sessions Table (Updated)
```sql
-- Existing columns plus:
ALTER TABLE strategy_sessions ADD COLUMN user_id UUID REFERENCES users(id);
ALTER TABLE strategy_sessions ADD COLUMN project_id INTEGER REFERENCES user_projects(id);
ALTER TABLE strategy_sessions ADD COLUMN is_completed BOOLEAN DEFAULT FALSE;
ALTER TABLE strategy_sessions ADD COLUMN completion_summary JSONB;
ALTER TABLE strategy_sessions ADD COLUMN final_output JSONB;
```

## 🔐 Authentication Endpoints

### Register User
```typescript
POST /auth/v1/signup
{
  "email": "user@example.com",
  "password": "password123",
  "options": {
    "data": {
      "name": "John Doe"
    }
  }
}
```

### Login User
```typescript
POST /auth/v1/token?grant_type=password
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Get Current User
```typescript
GET /auth/v1/user
Headers: {
  "Authorization": "Bearer <access_token>"
}
```

## 📊 Supabase API Endpoints

### Create Strategy Session
```typescript
POST /rest/v1/strategy_sessions
Headers: {
  "apikey": "<anon_key>",
  "Authorization": "Bearer <anon_key>",
  "Content-Type": "application/json"
}
Body: {
  "session_name": "My Strategy Session",
  "user_id": "uuid-here", // Optional for demo users
  "project_id": 123 // Optional
}
```

### Get User Sessions
```typescript
GET /rest/v1/strategy_sessions?user_id=eq.<user_id>
Headers: {
  "apikey": "<anon_key>",
  "Authorization": "Bearer <anon_key>"
}
```

### Create User Project
```typescript
POST /rest/v1/user_projects
Headers: {
  "apikey": "<anon_key>",
  "Authorization": "Bearer <anon_key>",
  "Content-Type": "application/json"
}
Body: {
  "user_id": "uuid-here",
  "project_name": "My Project",
  "project_description": "Project description",
  "session_ids": ["session1", "session2"]
}
```

### Update Session (Mark as Complete)
```typescript
PATCH /rest/v1/strategy_sessions?id=eq.<session_id>
Headers: {
  "apikey": "<anon_key>",
  "Authorization": "Bearer <anon_key>",
  "Content-Type": "application/json"
}
Body: {
  "is_completed": true,
  "completion_summary": { /* summary object */ },
  "final_output": { /* output object */ },
  "progress_percentage": 100
}
```

## 🤖 N8N Webhook Endpoints

### Conversation Completion Check
```typescript
POST <n8n_webhook_url>/conversation-complete
Content-Type: application/json
{
  "sessionId": "session-uuid",
  "messages": [
    {
      "sender": "user",
      "message": "Hello",
      "timestamp": "2024-01-15T10:00:00Z"
    },
    {
      "sender": "bot", 
      "message": "Hi! How can I help?",
      "timestamp": "2024-01-15T10:00:01Z"
    }
  ],
  "sessionData": {
    "progress_percentage": 75,
    "step_info": "Analyzing market data",
    "session_name": "Marketing Strategy Session"
  },
  "supabaseUrl": "https://your-project.supabase.co",
  "supabaseAnonKey": "your-anon-key"
}
```

**Response (Complete):**
```typescript
{
  "success": true,
  "completed": true,
  "summary": {
    "title": "Marketing Strategy Summary",
    "overview": "Comprehensive strategy developed...",
    "keyInsights": ["Insight 1", "Insight 2"],
    "nextSteps": ["Step 1", "Step 2"]
  },
  "finalOutput": {
    "reportTitle": "Final Marketing Strategy Report",
    "executiveSummary": "Executive summary...",
    "recommendations": [
      {
        "title": "Recommendation 1",
        "detail": "Detailed explanation"
      }
    ]
  }
}
```

**Response (Not Complete):**
```typescript
{
  "success": false,
  "completed": false,
  "message": "Conversation not yet complete"
}
```

## 📱 Frontend Service Methods

### AuthService
```typescript
// Register new user
AuthService.register({
  email: "user@example.com",
  password: "password123",
  name: "John Doe"
})

// Login user
AuthService.login({
  email: "user@example.com", 
  password: "password123"
})

// Get current user
AuthService.getCurrentUser()

// Logout user
AuthService.logout()

// Reset password
AuthService.passwordReset({
  email: "user@example.com"
})
```

### UserProjectsService
```typescript
// Create project
UserProjectsService.createProject({
  project_name: "My Project",
  project_description: "Description",
  session_ids: ["session1"]
}, userId)

// Get user projects
UserProjectsService.getUserProjects(userId)

// Update project
UserProjectsService.updateProject(projectId, {
  project_name: "Updated Name"
}, userId)

// Delete project
UserProjectsService.deleteProject(projectId, userId)

// Add session to project
UserProjectsService.addSessionToProject(projectId, sessionId, userId)
```

### ConversationCompletionService
```typescript
// Check if conversation should complete
ConversationCompletionService.shouldCompleteConversation(session, messages)

// Generate summary
ConversationCompletionService.generateSummary(sessionId, messages)

// Generate final output
ConversationCompletionService.generateFinalOutput(sessionId, messages, session)

// Mark session as complete
ConversationCompletionService.completeSession(sessionId, userId)

// Save to project
ConversationCompletionService.saveToProject(sessionId, userId, projectId)
```

## 🔒 Security & Permissions

### Row Level Security (RLS) Policies

**Users Table:**
- Users can only view/update their own profile
- No public access

**User Projects Table:**
- Users can only access their own projects
- Full CRUD operations for own projects

**Strategy Sessions Table:**
- Users can access their own sessions
- Anonymous users can create sessions (user_id = NULL)
- Users can access sessions with user_id = NULL (demo sessions)

### Environment Variables Required

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
N8N_WEBHOOK_URL=https://your-n8n.app/webhook/conversation-complete
OPENAI_API_KEY=sk-your-openai-key
```

## 🧪 Testing Endpoints

### Test Database Connection
```bash
curl -H "apikey: <anon_key>" \
     -H "Authorization: Bearer <anon_key>" \
     https://your-project.supabase.co/rest/v1/
```

### Test N8N Webhook
```bash
curl -X POST <n8n_webhook_url>/conversation-complete \
     -H "Content-Type: application/json" \
     -d '{"sessionId":"test","messages":[],"sessionData":{}}'
```

### Test OpenAI API
```bash
curl -H "Authorization: Bearer <openai_key>" \
     -H "Content-Type: application/json" \
     -d '{"model":"gpt-3.5-turbo","messages":[{"role":"user","content":"Hello"}],"max_tokens":10}' \
     https://api.openai.com/v1/chat/completions
```

## 📊 Data Flow

1. **User Registration/Login** → Supabase Auth
2. **Chat Session Creation** → Supabase Database
3. **Message Storage** → Supabase Database  
4. **Completion Check** → N8N Webhook → OpenAI API
5. **Summary Generation** → OpenAI API → Supabase Database
6. **Project Organization** → Supabase Database

This reference covers all the key endpoints and data structures used in your USECMO.AI application! 🚀
