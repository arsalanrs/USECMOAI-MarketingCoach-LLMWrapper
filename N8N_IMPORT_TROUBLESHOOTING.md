# n8n Workflow Import Troubleshooting Guide

## Common Import Issues & Solutions

### 1. **Try the Simplified Workflow First**
Use `n8n_workflow_simple.json` - it's a minimal version that's more likely to import successfully.

### 2. **Import Methods**

#### Method A: Direct File Import
1. Go to your n8n instance
2. Click the **"+"** button to create a new workflow
3. Click **"Import from File"**
4. Select `n8n_workflow_simple.json`
5. Click **"Import"**

#### Method B: Copy-Paste Method
1. Open `n8n_workflow_simple.json` in a text editor
2. Copy the entire JSON content
3. In n8n, click **"+"** to create new workflow
4. Click the **"..."** menu (three dots)
5. Select **"Import from Clipboard"**
6. Paste the JSON content

#### Method C: Manual Creation
If import still fails, create manually:

1. **Create New Workflow**
2. **Add Webhook Trigger**:
   - Drag "Webhook" node
   - Set HTTP Method: POST
   - Set Path: `strategybot`
   - Set Response Mode: "Respond to Webhook"

3. **Add Code Node**:
   - Drag "Code" node
   - Copy the JavaScript code from the simple workflow
   - Paste into the Code node

4. **Add Response Node**:
   - Drag "Respond to Webhook" node
   - Set Response Body: `={{ $json }}`

5. **Connect Nodes**:
   - Webhook → Code → Response

### 3. **Common Import Errors & Fixes**

#### Error: "Invalid JSON format"
- **Fix**: Ensure the JSON file is valid
- **Check**: Use a JSON validator online
- **Solution**: Use the simplified version

#### Error: "Node type not found"
- **Fix**: Your n8n version might be different
- **Solution**: Update n8n or use manual creation

#### Error: "Workflow too complex"
- **Fix**: Use the simplified version first
- **Solution**: Start with basic workflow, then add complexity

### 4. **Alternative: Create Workflow from Scratch**

If all else fails, create a basic workflow:

```javascript
// Webhook Trigger Node
{
  "httpMethod": "POST",
  "path": "strategybot",
  "responseMode": "responseNode"
}

// Code Node (AI Coach Logic)
const input = $input.first().json;
const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

let aiMessage = '';
let sessionInfo = {};

if (input.action === 'create_session' || !input.session_id) {
  aiMessage = `Hello! I'm your AI Marketing Strategy Coach. I'm here to help you build a winning marketing strategy.

**Quick Solution First:** Start by clearly defining your target customer's biggest pain point.

**Two paths forward:**
(A) Let's act on this quick solution now
(B) Let's dive deeper with structured tools

What would you prefer?`;

  sessionInfo = {
    phase: 'discovery',
    progress: 0,
    step_info: 'AI Marketing Strategy Coach',
    tool_recommendation: null,
    tool_execution: false
  };
} else {
  const userMessage = input.message || input.user_message || '';
  
  if (userMessage.toLowerCase().includes('quick solve') || userMessage.toLowerCase().includes('just tell me')) {
    aiMessage = `Perfect! Let's focus on quick, actionable solutions.

**Quick Solution:** Focus on your highest-converting marketing channel and double down on it.

**7-Day Action Plan:**
1. Analyze your top-performing channel - Today
2. Identify 3 optimization opportunities - Tomorrow  
3. Implement the highest-impact change - This week

What's your biggest challenge right now?`;

    sessionInfo = {
      phase: 'quick_solve',
      progress: 35,
      step_info: 'Quick Solve Mode',
      tool_recommendation: null,
      tool_execution: false
    };
  } else {
    aiMessage = `I understand. Let me help you with that.

**Quick Solution:** Start by clearly defining what success looks like for this challenge.

**Two paths forward:**
(A) Let's act on this quick solution now
(B) Let's dive deeper with structured tools

What would you prefer?`;

    sessionInfo = {
      phase: 'discovery',
      progress: 25,
      step_info: 'AI Marketing Strategy Coach',
      tool_recommendation: null,
      tool_execution: false
    };
  }
}

return {
  session_id: sessionId,
  message: aiMessage,
  status: 'success',
  session_info: sessionInfo
};

// Response Node
{
  "respondWith": "json",
  "responseBody": "={{ $json }}"
}
```

### 5. **Testing the Workflow**

Once imported/created:

1. **Activate the workflow**
2. **Test with curl**:
```bash
curl -X POST https://your-n8n-instance.com/webhook/strategybot \
  -H "Content-Type: application/json" \
  -d '{"action": "create_session", "message": "Hello"}'
```

3. **Test with your frontend**:
   - Update `VITE_N8N_WEBHOOK_URL` in your `.env` file
   - Test the chat interface

### 6. **If Still Having Issues**

1. **Check n8n version** - ensure it's up to date
2. **Check node types** - some nodes might not be available
3. **Use manual creation** - most reliable method
4. **Start simple** - build complexity gradually

### 7. **Production Deployment**

Once the basic workflow works:

1. **Add database integration** (Supabase nodes)
2. **Add error handling**
3. **Add logging**
4. **Test thoroughly**
5. **Deploy to production**

The simplified workflow should work in most n8n instances. If you're still having issues, let me know the specific error message and I can help troubleshoot further!

