# n8n Chatbot Integration Guide

## 🎯 **Integration Complete!**

Your StrategyBot frontend is now fully connected to your n8n webhook backend. Here's what has been implemented:

## ✅ **What's Been Connected:**

### **1. n8n API Utility (`src/utils/n8nApi.ts`)**
- `sendMessageToBot()` - Sends messages to your n8n webhook
- `createSession()` - Creates new chat sessions via n8n
- `getToolsFromN8n()` - Fetches tools from n8n
- `getSessionFromN8n()` - Retrieves session status from n8n

### **2. Updated Chat Component (`src/pages/Chat.tsx`)**
- **Session Creation**: Now uses n8n webhook instead of direct Supabase
- **Message Sending**: All messages go through n8n webhook
- **Tool Selection**: Integrated with n8n tool retrieval
- **Fallback Support**: Falls back to local AI if n8n is unavailable

### **3. Updated Tool Selector (`src/components/ToolSelector.tsx`)**
- **Tool Loading**: Tries n8n first, falls back to Supabase
- **Real-time Data**: Tools are fetched from your n8n workflow

## 🔧 **Configuration Required:**

### **Environment Variables**
Create a `.env.local` file with:
```bash
# n8n Configuration
VITE_N8N_WEBHOOK_URL=http://localhost:5678/webhook/strategybot
VITE_N8N_BASE_URL=http://localhost:5678
VITE_N8N_ENABLED=true
```

### **n8n Workflow Setup**
1. **Import your workflow** into n8n at `http://localhost:5678`
2. **Start n8n**: `n8n start`
3. **Verify webhook**: Your webhook should be available at `http://localhost:5678/webhook/strategybot`

## 🧪 **Testing the Integration:**

### **1. Run the Test Script**
```bash
node test-n8n-integration.js
```

### **2. Manual Testing**
1. Start your StrategyBot: `node simple-server.js`
2. Visit: `http://localhost:3000`
3. Go to Chat page
4. Send a message - it should go through n8n
5. Click "Change Tool" - tools should load from n8n

## 📡 **How It Works:**

### **Message Flow:**
1. **User sends message** → Frontend
2. **Frontend calls** → `sendMessageToBot(sessionId, message)`
3. **n8n API sends** → `POST http://localhost:5678/webhook/strategybot`
4. **n8n processes** → Your workflow logic
5. **n8n responds** → Bot message + session data
6. **Frontend displays** → Response in chat

### **Session Management:**
- **New sessions**: Created via n8n webhook
- **Existing sessions**: Retrieved via n8n webhook
- **Progress tracking**: Updated by n8n responses
- **Tool switching**: Handled by n8n workflow

## 🔄 **API Endpoints Used:**

### **Your n8n Webhook:**
```
POST http://localhost:5678/webhook/strategybot
```

### **Request Format:**
```json
{
  "action": "create_session" | "send_message" | "get_tools" | "get_session",
  "session_id": "optional-session-id",
  "message": "user message or empty for tools/session",
  "timestamp": "2024-01-20T10:00:00Z"
}
```

### **Response Format:**
```json
{
  "status": "session_created" | "message_processed" | "tools_retrieved",
  "session_id": "session-id",
  "bot_message": "AI response",
  "phase": "conversation phase",
  "progress": 25,
  "step_info": "current step",
  "tools": [...]
}
```

## 🚀 **Benefits of n8n Integration:**

1. **Centralized Logic**: All AI logic in your n8n workflow
2. **Easy Modifications**: Change conversation flow in n8n UI
3. **Database Integration**: n8n handles Supabase operations
4. **Scalability**: n8n can handle multiple users and sessions
5. **Monitoring**: Track conversations and performance in n8n
6. **Automation**: Trigger other workflows based on chat events

## 🔧 **Troubleshooting:**

### **Common Issues:**

1. **"Failed to create session"**
   - Check if n8n is running on port 5678
   - Verify webhook URL is correct
   - Check n8n workflow is active

2. **"No response from bot"**
   - Check n8n workflow logs
   - Verify Supabase credentials in n8n
   - Test webhook manually with curl

3. **"Tools not loading"**
   - Check n8n workflow has tools endpoint
   - Verify Supabase connection in n8n
   - Check browser console for errors

### **Debug Steps:**
1. **Check n8n logs**: Look for error messages
2. **Test webhook manually**: Use curl or Postman
3. **Check browser console**: Look for JavaScript errors
4. **Verify environment variables**: Make sure URLs are correct

## 📊 **Monitoring:**

### **n8n Dashboard:**
- View execution history
- Monitor webhook performance
- Check error logs
- Track conversation flows

### **Browser Console:**
- Check for API errors
- Monitor message flow
- Verify session creation

## 🎉 **Ready to Use!**

Your StrategyBot is now fully integrated with n8n! The chatbot will:
- ✅ Send all messages through your n8n workflow
- ✅ Use your AI logic and conversation flow
- ✅ Store data in Supabase via n8n
- ✅ Handle tool selection and switching
- ✅ Fall back gracefully if n8n is unavailable

The integration is complete and ready for production use! 🚀


