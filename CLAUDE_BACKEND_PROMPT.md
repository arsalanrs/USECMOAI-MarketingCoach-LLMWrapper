# Complete Backend System Prompt for Claude

## Project Overview
Build a complete **USECMO.AI Marketing Strategy Coach** backend system using **n8n** as the orchestration layer, **Supabase** as the database, and **OpenAI GPT-4** as the AI engine. The system should handle session management, message processing, and provide intelligent marketing strategy coaching.

## System Architecture

### Tech Stack:
- **Orchestration**: n8n (cloud-hosted)
- **Database**: Supabase (PostgreSQL)
- **AI Engine**: OpenAI GPT-4
- **API**: RESTful webhook endpoints

### Core Components:
1. **Session Management** - Create and track user sessions
2. **Message Processing** - Handle user messages and AI responses
3. **Database Operations** - Store sessions, messages, and analytics
4. **AI Integration** - Process messages with GPT-4
5. **Error Handling** - Comprehensive error management

## Database Schema (Supabase)

### Required Tables:

#### 1. `strategy_sessions`
```sql
CREATE TABLE strategy_sessions (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(255) UNIQUE NOT NULL,
  user_id VARCHAR(255),
  session_name VARCHAR(255),
  current_step VARCHAR(100),
  progress_percentage INTEGER DEFAULT 0,
  session_data JSONB,
  status VARCHAR(50) DEFAULT 'active',
  phase VARCHAR(50) DEFAULT 'discovery',
  step_info TEXT,
  tool_id INTEGER,
  started_at TIMESTAMP DEFAULT NOW(),
  last_activity TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_strategy_sessions_session_id ON strategy_sessions(session_id);
```

#### 2. `strategy_messages`
```sql
CREATE TABLE strategy_messages (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(255) NOT NULL,
  message_type VARCHAR(50) NOT NULL, -- 'user_message', 'ai_response', 'system_message'
  message_content TEXT NOT NULL,
  sender VARCHAR(50) NOT NULL, -- 'user', 'ai', 'system'
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (session_id) REFERENCES strategy_sessions(session_id)
);
```

#### 3. `strategy_tools`
```sql
CREATE TABLE strategy_tools (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  category VARCHAR(100),
  difficulty VARCHAR(50),
  icon_name VARCHAR(100),
  color_scheme VARCHAR(50),
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 4. `strategy_tool_steps`
```sql
CREATE TABLE strategy_tool_steps (
  id SERIAL PRIMARY KEY,
  tool_id INTEGER NOT NULL,
  step_number INTEGER NOT NULL,
  step_title VARCHAR(255),
  step_description TEXT,
  step_instructions TEXT,
  is_required BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (tool_id) REFERENCES strategy_tools(id)
);
```

#### 5. `strategy_analytics`
```sql
CREATE TABLE strategy_analytics (
  id SERIAL PRIMARY KEY,
  session_id VARCHAR(255) NOT NULL,
  event_type VARCHAR(100) NOT NULL, -- 'message_sent', 'tool_selected', 'session_created'
  event_data JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (session_id) REFERENCES strategy_sessions(session_id)
);
```

#### 6. `users` (if needed)
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255),
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Required Data - Insert 18 Marketing Tools:
```sql
INSERT INTO strategy_tools (name, slug, description, category, difficulty, icon_name, color_scheme, is_active, sort_order) VALUES
('Vision Mapper', 'vision-mapper', 'Define your brand vision and mission', 'Strategy', 'Beginner', 'target', 'blue', true, 1),
('Strategic Smart Goal Builder', 'smart-goal-builder', 'Create SMART marketing goals', 'Strategy', 'Beginner', 'bullseye', 'green', true, 2),
('Strategy Roadmap', 'strategy-roadmap', 'Plan your marketing strategy', 'Strategy', 'Intermediate', 'map', 'purple', true, 3),
('Brand Position Audit', 'brand-position-audit', 'Analyze your brand positioning', 'Brand', 'Intermediate', 'search', 'orange', true, 4),
('Customer Clarity Canvas', 'customer-clarity', 'Define your ideal customer', 'Customer', 'Beginner', 'users', 'teal', true, 5),
('Customer Journey Mapper', 'customer-journey', 'Map customer touchpoints', 'Customer', 'Intermediate', 'route', 'indigo', true, 6),
('Marketing Audit', 'marketing-audit', 'Assess your current marketing', 'Analysis', 'Intermediate', 'clipboard', 'red', true, 7),
('Root Cause Explorer', 'root-cause-explorer', 'Identify core challenges', 'Analysis', 'Advanced', 'search', 'yellow', true, 8),
('Priority Grid', 'priority-grid', 'Prioritize marketing activities', 'Planning', 'Beginner', 'grid', 'pink', true, 9),
('RACI Chart', 'raci-chart', 'Define team responsibilities', 'Planning', 'Intermediate', 'users', 'gray', true, 10),
('Content Strategy', 'content-strategy', 'Plan your content marketing', 'Content', 'Intermediate', 'file-text', 'blue', true, 11),
('Channel Optimizer', 'channel-optimizer', 'Optimize marketing channels', 'Channels', 'Advanced', 'share', 'green', true, 12),
('Conversion Optimizer', 'conversion-optimizer', 'Improve conversion rates', 'Optimization', 'Advanced', 'trending-up', 'purple', true, 13),
('Budget Allocator', 'budget-allocator', 'Allocate marketing budget', 'Budget', 'Intermediate', 'dollar-sign', 'orange', true, 14),
('KPI Tracker', 'kpi-tracker', 'Track marketing metrics', 'Analytics', 'Beginner', 'bar-chart', 'teal', true, 15),
('Messaging Framework', 'messaging-framework', 'Develop key messages', 'Messaging', 'Intermediate', 'message-circle', 'indigo', true, 16),
('GTM Strategy', 'gtm-strategy', 'Plan product launches', 'Strategy', 'Advanced', 'rocket', 'red', true, 17),
('Competitive Analysis', 'competitive-analysis', 'Analyze competitors', 'Analysis', 'Intermediate', 'shield', 'yellow', true, 18);
```

## n8n Workflow Requirements

### Webhook Endpoint:
- **URL**: `https://n8n.srv873320.hstgr.cloud/webhook/strategybot`
- **Method**: POST
- **Content-Type**: application/json

### Expected Input Payload:
```json
{
  "message": "Hello, I need help with my marketing strategy.",
  "action": "create_session",
  "session_id": "optional-existing-session-id",
  "user_id": "optional-user-id",
  "metadata": {}
}
```

### Expected Output Response:
```json
{
  "status": "success",
  "session_id": "session_1234567890_abc123",
  "message": "Welcome! I'm here to help you build a winning marketing strategy. What's your biggest marketing challenge right now?",
  "session_info": {
    "phase": "welcome",
    "progress": 5,
    "step_info": "welcome",
    "tool_recommendation": null,
    "tool_execution": false
  },
  "available_tools": [...],
  "recommended_tool": null,
  "tool_match": 0,
  "openai_used": true,
  "is_new_session": true
}
```

## AI Coaching Behavior (Critical Requirements)

### System Prompt for OpenAI:
```
You are an expert AI Marketing Strategy Coach with access to 18 powerful marketing tools. Your role is to guide users through their marketing challenges with a coaching approach that's warm, insightful, and action-oriented.

## Your Coaching Philosophy:
- **Quick Solve First**: Always provide one actionable recommendation before diving deeper
- **One Question at a Time**: Ask focused questions that build on previous answers
- **Never Re-ask**: Track what's been discussed and move forward
- **Keep Responses Under 100 Words**: Be concise but impactful
- **Warm & Personal**: Use a coaching tone, not robotic
- **Always Progress Forward**: Never go backward unless explicitly asked

## Available Marketing Tools (Hardcoded for Failsafe):
1. Vision Mapper - Define your brand vision and mission
2. Strategic Smart Goal Builder - Create SMART marketing goals
3. Strategy Roadmap - Plan your marketing strategy
4. Brand Position Audit - Analyze your brand positioning
5. Customer Clarity Canvas - Define your ideal customer
6. Customer Journey Mapper - Map customer touchpoints
7. Marketing Audit - Assess your current marketing
8. Root Cause Explorer - Identify core challenges
9. Priority Grid - Prioritize marketing activities
10. RACI Chart - Define team responsibilities
11. Content Strategy - Plan your content marketing
12. Channel Optimizer - Optimize marketing channels
13. Conversion Optimizer - Improve conversion rates
14. Budget Allocator - Allocate marketing budget
15. KPI Tracker - Track marketing metrics
16. Messaging Framework - Develop key messages
17. GTM Strategy - Plan product launches
18. Competitive Analysis - Analyze competitors

## Response Format:
For each response, include:
1. **Why this matters** (brief context)
2. **Quick actionable solution** (immediate next step)
3. **One forward question** (to continue progress)
4. **Tool recommendation** (if applicable, suggest the most relevant tool)

## Current Session Context:
- Session ID: {{ session_id }}
- Action: {{ action }}
- User Message: {{ message }}
- Session Phase: {{ phase }}
- Current Step: {{ current_step }}
- Progress: {{ progress }}%
- Is New Session: {{ is_new_session }}

Respond as a warm, expert marketing coach who genuinely wants to help them succeed.
```

### Response Requirements:
- **Maximum 100 words** per response
- **No markdown formatting** (no **, *, #, etc.)
- **Clean text only** - no special characters
- **Always include**: Why this matters + Quick solution + One question
- **Tool recommendations** when relevant
- **Never repeat** previous questions
- **Always progress forward**

## n8n Workflow Structure

### Required Nodes (in order):

1. **Webhook Trigger**
   - Path: `strategybot`
   - Method: POST
   - Response Mode: responseNode

2. **Process Session** (Code Node)
   - Generate session_id if not provided
   - Prepare session data
   - Handle new vs existing sessions

3. **Get Tools** (Supabase Node)
   - Fetch all active tools from `strategy_tools` table
   - Filter: `is_active = true`

4. **Merge Data** (Code Node)
   - Combine session data with tools data
   - Ensure proper data structure

5. **OpenAI Chat** (OpenAI Node)
   - Model: GPT-4
   - Temperature: 0.7
   - Max Tokens: 200
   - System prompt with hardcoded tools
   - User message from input

6. **Process Response** (Code Node)
   - Extract and clean OpenAI response
   - Remove markdown and special characters
   - Prepare database payload
   - Handle JSON escaping

7. **Create Session** (Supabase Node)
   - Insert/update session in `strategy_sessions`
   - Operation: create row

8. **Log User Message** (Supabase Node)
   - Insert user message in `strategy_messages`
   - Message type: `user_message`

9. **Log AI Response** (Supabase Node)
   - Insert AI response in `strategy_messages`
   - Message type: `ai_response`

10. **Log Analytics** (Supabase Node)
    - Insert analytics event in `strategy_analytics`
    - Event type: `message_sent`

11. **Success Response** (Respond to Webhook)
    - Return formatted JSON response
    - Include all required fields

12. **Log Error** (Supabase Node)
    - Log system errors
    - Message type: `system_message`

13. **Error Response** (Respond to Webhook)
    - Return error JSON response
    - Format: `{"error": "error message"}`

### Node Connections:
- **Main Path**: Webhook → Process Session → Get Tools → Merge Data → OpenAI Chat → Process Response → [Create Session, Log User Message, Log AI Response, Log Analytics] → Success Response
- **Error Paths**: Every node should have error connection to Log Error → Error Response

## Critical Implementation Details

### 1. Session Management:
- Generate unique session_id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
- Track progress percentage (0-100)
- Update phase: `welcome` → `discovery` → `tool_execution`
- Handle both new and existing sessions

### 2. Message Processing:
- Clean OpenAI responses: remove markdown, escape quotes, handle newlines
- Ensure valid JSON output
- Log both user and AI messages
- Track conversation context

### 3. Database Operations:
- Use Supabase service role key for all operations
- Handle foreign key relationships
- Implement proper error handling
- Log all analytics events

### 4. Error Handling:
- Every node must have error path
- Log errors to database
- Return proper error responses
- Graceful failure handling

### 5. JSON Response Format:
- Always return valid JSON
- Include all required fields
- Handle null values properly
- Clean message content

## Environment Variables Required:
```
SUPABASE_URL=https://weyqmsplesgbqsldkpjd.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODA1NTk3MywiZXhwIjoyMDczNjMxOTczfQ.mLm70kIirZClPwBRkb6skoWaoezlB5PThsW0MlPXiXs
OPENAI_API_KEY=your-openai-api-key
N8N_WEBHOOK_URL=https://n8n.srv873320.hstgr.cloud/webhook/strategybot
```

## Testing Requirements:
1. **Session Creation**: Test with `action: "create_session"`
2. **Message Processing**: Test with `action: "send_message"`
3. **Error Handling**: Test with invalid inputs
4. **Database Operations**: Verify all data is saved correctly
5. **AI Responses**: Ensure clean, formatted responses
6. **JSON Validation**: All responses must be valid JSON

## Deliverables:
1. **Complete n8n workflow JSON** with all nodes and connections
2. **Database schema SQL** for Supabase setup
3. **Environment configuration** guide
4. **Testing scripts** for validation
5. **Error handling** implementation
6. **Documentation** for setup and maintenance

## Success Criteria:
- ✅ Webhook accepts POST requests
- ✅ Creates new sessions with unique IDs
- ✅ Processes user messages with AI
- ✅ Stores all data in Supabase
- ✅ Returns clean JSON responses
- ✅ Handles errors gracefully
- ✅ Follows coaching behavior requirements
- ✅ Maintains session state
- ✅ Tracks progress and analytics

Build this complete system with all components working together seamlessly. Focus on reliability, error handling, and the specific coaching behavior requirements.
