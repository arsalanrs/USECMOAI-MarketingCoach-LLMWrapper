# n8n Integration Guide for StrategyBot

## 🎯 Overview

Your n8n workflow is perfectly designed to connect your StrategyBot website to your Supabase database. This guide will help you complete the integration.

## 📋 Setup Checklist

### 1. n8n Workflow Setup ✅
Your workflow is already well-structured with:
- Webhook trigger at `/webhook/strategybot`
- Supabase integration for database operations
- Comprehensive AI conversation logic
- Session management and progress tracking

### 2. Environment Configuration

Create a `.env.local` file in your project root with:

```bash
# Supabase Configuration (already configured)
VITE_SUPABASE_URL=https://bhvbmwdsityamxnatrxl.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJodmJtd2RzaXR5YW14bmF0cnhsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NDUwMDQsImV4cCI6MjA3MzQyMTAwNH0.cUcDEeLndxu4t25I066prXWVB9DU8ZZMhpWdXr5UDXs

# n8n Configuration
VITE_N8N_BASE_URL=http://localhost:5678
VITE_N8N_WEBHOOK_URL=http://localhost:5678/webhook/strategybot
VITE_N8N_API_KEY=your_n8n_api_key_here
VITE_N8N_ENABLED=true
```

### 3. n8n Instance Setup

1. **Install n8n** (if not already done):
   ```bash
   npm install -g n8n
   ```

2. **Start n8n**:
   ```bash
   n8n start
   ```

3. **Import your workflow**:
   - Go to http://localhost:5678
   - Click "Import from file" or "Import from URL"
   - Paste your workflow JSON

4. **Configure Supabase credentials** in n8n:
   - Go to Settings → Credentials
   - Add Supabase API credentials
   - Use your project URL and anon key

### 4. Webhook URL Configuration

Your workflow webhook will be available at:
```
http://localhost:5678/webhook/strategybot
```

Update your website configuration to use this URL.

## 🔄 Workflow Flow Analysis

Your workflow handles these actions perfectly:

### **Action Router Logic**
- `create_session` → Creates new session in Supabase
- `send_message` → Processes user message and generates AI response
- `get_tools` → Retrieves available marketing tools
- `get_session` → Gets existing session data

### **AI Conversation Flow**
1. **Welcome Phase** - Initial greeting and challenge identification
2. **Success Metrics** - Understanding desired outcomes
3. **Baseline** - Current situation assessment
4. **Audience** - Target market identification
5. **Constraints** - Resource and limitation awareness
6. **Assets** - Available advantages and resources
7. **Tool Recommendation** - Suggests appropriate marketing framework
8. **Tool Execution** - Guides through selected framework
9. **Completion** - Summary and action plan generation

### **Database Operations**
- ✅ Session creation and management
- ✅ Message storage (user and bot)
- ✅ Progress tracking
- ✅ Tool recommendations
- ✅ Status updates

## 🧪 Testing Your Integration

### 1. Test Webhook Endpoint
```bash
curl -X POST http://localhost:5678/webhook/strategybot \
  -H "Content-Type: application/json" \
  -d '{
    "action": "create_session",
    "message": "I need help with my marketing strategy",
    "timestamp": "2024-01-20T10:00:00Z"
  }'
```

### 2. Test Message Flow
```bash
curl -X POST http://localhost:5678/webhook/strategybot \
  -H "Content-Type: application/json" \
  -d '{
    "action": "send_message",
    "session_id": "your-session-id",
    "message": "I want to launch a new product",
    "timestamp": "2024-01-20T10:00:00Z"
  }'
```

### 3. Test Tools Retrieval
```bash
curl -X POST http://localhost:5678/webhook/strategybot \
  -H "Content-Type: application/json" \
  -d '{
    "action": "get_tools",
    "timestamp": "2024-01-20T10:00:00Z"
  }'
```

## 🚀 Integration Benefits

Your workflow provides:

1. **Intelligent Conversation Management**
   - Multi-phase discovery process
   - Context-aware responses
   - Progress tracking

2. **Comprehensive Tool Integration**
   - 8 different marketing frameworks
   - Smart tool recommendation
   - Step-by-step guidance

3. **Robust Data Management**
   - Session persistence
   - Message history
   - Progress tracking
   - Completion status

4. **Scalable Architecture**
   - Webhook-based communication
   - Database-driven state management
   - Offline capability support

## 🔧 Customization Options

### Adding New Tools
1. Update the `getToolQuestions()` function in your workflow
2. Add new tool descriptions
3. Update the tool recommendation logic

### Modifying Conversation Flow
1. Adjust the phase transitions in `generateResponse()`
2. Add new conversation phases
3. Customize the AI prompts

### Adding Integrations
1. Add new n8n nodes for external services
2. Configure email notifications
3. Set up Slack/Discord integration
4. Add analytics tracking

## 📊 Monitoring and Analytics

Your workflow includes:
- Session creation tracking
- Message flow monitoring
- Progress percentage tracking
- Completion status updates

## 🎉 Next Steps

1. **Import your workflow** into n8n
2. **Configure environment variables** in your website
3. **Test the integration** with the provided curl commands
4. **Customize the conversation flow** as needed
5. **Add additional automations** (email, Slack, etc.)

Your workflow is excellently designed and will provide a robust foundation for your StrategyBot chatbot integration!


