# 🤖 GPT Integration Setup Guide

## 🎯 **Why GPT Integration Will Fix the Workflow Issues:**

1. **Real AI Processing** - GPT nodes will execute properly (unlike our rule-based logic)
2. **External API Calls** - Forces n8n to make actual network requests
3. **Proper Error Handling** - GPT API provides clear success/failure responses
4. **Client Expectations** - Delivers the "GPT" experience the client requested

## 🚀 **Setup Steps:**

### **Step 1: Get OpenAI API Key**

1. **Go to [OpenAI Platform](https://platform.openai.com)**
2. **Sign up/Login** to your account
3. **Go to API Keys** section
4. **Create a new API key**
5. **Copy the key** (starts with `sk-`)

### **Step 2: Configure n8n Credentials**

1. **Go to your n8n instance**
2. **Navigate to Credentials → OpenAI API**
3. **Add new credentials:**
   - **Name:** `OpenAI API`
   - **API Key:** `[Your OpenAI API Key]`
4. **Save the credentials**

### **Step 3: Import GPT Workflow**

1. **Delete your current workflow** in n8n
2. **Import the new workflow:** `n8n_workflow_gpt_integrated.json`
3. **Make sure all nodes are connected:**
   - Webhook Trigger → Check Action
   - Check Action → Process Session Creation (for create_session)
   - Check Action → Check Send Message (for send_message)
   - Process Session Creation → GPT Welcome Message
   - Process Message → GPT Response
   - GPT Welcome Message → Format Response
   - GPT Response → Format Response
   - Format Response → Success Response

### **Step 4: Activate the Workflow**

1. **Toggle the workflow ON** (active)
2. **Test the webhook** to ensure it's working

## 🧪 **Testing the GPT Integration:**

### **Test Session Creation:**
```bash
curl -X POST https://n8n.srv873320.hstgr.cloud/webhook/strategybot \
  -H "Content-Type: application/json" \
  -d '{"action": "create_session", "message": "Hello"}'
```

### **Test Message Processing:**
```bash
curl -X POST https://n8n.srv873320.hstgr.cloud/webhook/strategybot \
  -H "Content-Type: application/json" \
  -d '{"action": "send_message", "session_id": "test_123", "message": "I need help with SMART goals"}'
```

## 💰 **Cost Considerations:**

### **OpenAI API Pricing:**
- **GPT-4:** $0.03 per 1K input tokens, $0.06 per 1K output tokens
- **Typical conversation:** ~$0.01-0.05 per interaction
- **Monthly estimate:** $10-50 for moderate usage

### **Cost Optimization:**
- Use GPT-3.5-turbo for lower costs ($0.001-0.002 per interaction)
- Implement conversation caching
- Set usage limits in OpenAI dashboard

## 🔧 **Workflow Features:**

### **GPT-Powered Intelligence:**
- **Natural Language Understanding** - Understands complex queries
- **Context Awareness** - Remembers conversation history
- **Dynamic Responses** - Generates unique, relevant content
- **Tool Recommendations** - Intelligently suggests marketing frameworks

### **All 18 Marketing Tools:**
1. Vision Mapper
2. Strategic Smart Goal Builder
3. Strategy-to-Action Roadmap
4. Brand Position Audit
5. Customer Clarity Canvas
6. Customer Journey Blueprint
7. Marketing Audit Checklist
8. Root Cause Explorer
9. Priority Focus Grid
10. RACI Clarity Chart
11. Go-to-Market Strategy
12. Competitive Analysis
13. Budget Allocator
14. Channel Optimizer
15. Messaging Framework
16. KPI Tracker
17. SWOT Analysis
18. Porters Five Forces

## 🚨 **Troubleshooting:**

### **Common Issues:**

1. **"Invalid API Key" Error:**
   - Check OpenAI API key is correct
   - Ensure API key has sufficient credits
   - Verify credentials are saved in n8n

2. **"Rate Limit Exceeded" Error:**
   - Check OpenAI usage limits
   - Implement request throttling
   - Consider upgrading OpenAI plan

3. **"Workflow Not Executing" Error:**
   - Ensure workflow is active
   - Check all nodes are connected
   - Verify webhook path is correct

### **Debug Steps:**

1. **Check n8n Execution Logs:**
   - Go to Executions tab
   - Look for error messages
   - Check GPT node responses

2. **Test OpenAI API Directly:**
   - Use OpenAI playground
   - Verify API key works
   - Check response format

3. **Verify Workflow Connections:**
   - Ensure all arrows are connected
   - Check node configurations
   - Test individual nodes

## 🎉 **Expected Results:**

### **Session Creation:**
```json
{
  "status": "success",
  "session_id": "session_1234567890_abc123",
  "message": "Hello! I'm your AI Marketing Strategy Coach...",
  "session_info": {
    "phase": "discovery",
    "progress": 0,
    "step_info": "AI Marketing Strategy Coach",
    "tool_recommendation": null,
    "tool_execution": false
  },
  "available_tools": [...]
}
```

### **Message Response:**
```json
{
  "status": "success",
  "session_id": "session_1234567890_abc123",
  "message": "Excellent! I can see you want to set up SMART goals...",
  "session_info": {
    "phase": "tool_execution",
    "progress": 15,
    "step_info": "Strategic Smart Goal Builder - Step 1",
    "tool_recommendation": "Strategic Smart Goal Builder",
    "tool_execution": true
  },
  "available_tools": [...]
}
```

## 🚀 **Next Steps:**

1. **Set up OpenAI API key**
2. **Import the GPT workflow**
3. **Test the integration**
4. **Monitor costs and usage**
5. **Optimize prompts for better responses**

**This GPT integration will deliver the intelligent, conversational AI experience your client expects!** 🎯

