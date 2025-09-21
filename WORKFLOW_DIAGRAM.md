# USECMO.AI Workflow Diagram

## Complete Workflow Structure

```
┌─────────────────┐
│  Webhook Trigger │
│  (strategybot)   │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│   IF Create     │
│   Session       │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│   IF Send       │
│   Message       │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│  Find Session   │ ←─── Supabase Node
│  (strategy_     │
│   sessions)     │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│ Process Session │
│   (Code Node)   │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│ Fetch Context   │ ←─── Supabase Node
│ (strategy_      │
│  messages)      │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│   Get Tools     │ ←─── Supabase Node
│ (strategy_      │
│  tools)         │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│  OpenAI Chat    │ ←─── OpenAI Node
│   (GPT-4)       │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│ Process Response│
│   (Code Node)   │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│ Upsert Session  │ ←─── Supabase Node
│ (strategy_      │
│  sessions)      │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│ Log User Message│ ←─── Supabase Node
│ (strategy_      │
│  messages)      │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│ Log AI Response │ ←─── Supabase Node
│ (strategy_      │
│  messages)      │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│ Log Analytics   │ ←─── Supabase Node
│ (strategy_      │
│  analytics)     │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│ Success Response│
│ (Webhook)       │
└─────────────────┘
```

## Supabase Nodes Breakdown

### 1. Find Session Node
- **Table**: `strategy_sessions`
- **Operation**: Get Many Rows
- **Purpose**: Check if session exists
- **Filter**: `session_id = {{ $json.body.session_id }}`

### 2. Fetch Context Node
- **Table**: `strategy_messages`
- **Operation**: Get Many Rows
- **Purpose**: Get conversation history
- **Filter**: `session_id = {{ $json.session_id }}`
- **Sort**: `created_at DESC`
- **Limit**: 10

### 3. Get Tools Node
- **Table**: `strategy_tools`
- **Operation**: Get Many Rows
- **Purpose**: Get all active tools
- **Filter**: `is_active = true`
- **Sort**: `sort_order ASC`

### 4. Upsert Session Node
- **Table**: `strategy_sessions`
- **Operation**: Create Row
- **Purpose**: Create/update session
- **Data**: Session info, progress, phase, tool_id

### 5. Log User Message Node
- **Table**: `strategy_messages`
- **Operation**: Create Row
- **Purpose**: Log user input
- **Data**: Message content, sender, metadata

### 6. Log AI Response Node
- **Table**: `strategy_messages`
- **Operation**: Create Row
- **Purpose**: Log AI response
- **Data**: AI message, tool recommendations, metadata

### 7. Log Analytics Node
- **Table**: `strategy_analytics`
- **Operation**: Create Row
- **Purpose**: Track usage analytics
- **Data**: Event type, session data, timestamps

### 8. Log Error Node
- **Table**: `strategy_messages`
- **Operation**: Create Row
- **Purpose**: Log system errors
- **Data**: Error message, system sender, metadata

## Data Flow

1. **Webhook receives** user request
2. **Find Session** checks if session exists
3. **Process Session** prepares session data
4. **Fetch Context** gets conversation history
5. **Get Tools** retrieves available tools
6. **OpenAI Chat** generates AI response
7. **Process Response** analyzes and structures response
8. **Database nodes** log all data:
   - Session updates
   - User messages
   - AI responses
   - Analytics events
9. **Success Response** returns to frontend

## Key Features

✅ **Session Management**: Persistent sessions with progress tracking  
✅ **Conversation History**: Complete message logging  
✅ **Tool Integration**: 18 marketing tools available  
✅ **AI Responses**: GPT-4 powered coaching  
✅ **Analytics**: Complete usage tracking  
✅ **Error Handling**: Graceful failure management  
✅ **Real-time**: Immediate responses to frontend  

