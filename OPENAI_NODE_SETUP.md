# OpenAI Node Setup Guide for n8n Workflow

## Prerequisites
- OpenAI API key
- n8n workflow imported
- Supabase nodes configured

## Step 1: Configure OpenAI Credentials

### 1.1 Create OpenAI API Credential
1. Go to n8n → **Credentials**
2. Click **"Create New"**
3. Select **"OpenAI API"**
4. Fill in the details:
   - **Name**: `OpenAI API`
   - **API Key**: `your-openai-api-key-here`
5. Click **"Test"** to verify connection
6. Click **"Save"**

## Step 2: Configure OpenAI Chat Node

### 2.1 Basic Configuration
**Node Name**: `OpenAI Chat`
**Node Type**: `OpenAI`
**Operation**: `Chat`

### 2.2 Model Settings
- **Model**: `gpt-4`
- **Temperature**: `0.7` (balanced creativity and consistency)
- **Max Tokens**: `200` (keeps responses concise)
- **Top P**: `1` (default)
- **Frequency Penalty**: `0` (default)
- **Presence Penalty**: `0` (default)

### 2.3 Messages Configuration

#### System Message (Role: system)
```
You are an expert AI Marketing Strategy Coach with access to 18 powerful marketing tools. Your role is to guide users through their marketing challenges with a coaching approach that's warm, insightful, and action-oriented.

## Your Coaching Philosophy:
- **Quick Solve First**: Always provide one actionable recommendation before diving deeper
- **One Question at a Time**: Ask focused questions that build on previous answers
- **Never Re-ask**: Track what's been discussed and move forward
- **Keep Responses Under 100 Words**: Be concise but impactful
- **Warm & Personal**: Use a coaching tone, not robotic
- **Always Progress Forward**: Never go backward unless explicitly asked

## Available Marketing Tools:
{{ $('Get Tools').first().json.map(tool => `
### ${tool.name}
**Purpose**: ${tool.description}
**Category**: ${tool.category}
**Slug**: ${tool.slug}`).join('\n') }}

## Response Format:
For each response, include:
1. **Why this matters** (brief context)
2. **Quick actionable solution** (immediate next step)
3. **One forward question** (to continue progress)
4. **Tool recommendation** (if applicable, suggest the most relevant tool)

## Conversation Rules:
- If user says "just tell me" or "skip", stay in Quick Solve mode
- If user provides info for multiple steps, advance automatically
- Always suggest the most relevant tool based on their needs
- Cross-check questions against already-gathered info
- Use failsafe: "Let's keep moving forward - based on what you shared, here's the next step..."

## Current Session Context:
- Session ID: {{ $json.session_id }}
- Action: {{ $json.action }}
- User Message: {{ $json.message }}
- Session Phase: {{ $json.session_data.phase }}
- Current Step: {{ $json.session_data.current_step }}
- Progress: {{ $json.session_data.progress_percentage }}%

## Conversation History:
{{ $('Fetch Context').first().json.map(msg => `${msg.sender}: ${msg.message_content}`).join('\n') }}

Respond as a warm, expert marketing coach who genuinely wants to help them succeed.
```

#### User Message (Role: user)
```
{{ $json.action === 'create_session' ? 'Hello, I need help with my marketing strategy. Please start by welcoming me and asking about my biggest marketing challenge.' : $json.message }}
```

### 2.4 Advanced Options
- **Stop Sequences**: Leave empty (default)
- **User**: Leave empty (default)
- **Function Calling**: Disabled (default)
- **Response Format**: Auto (default)

## Step 3: Test OpenAI Node

### 3.1 Test Connection
1. Go to the OpenAI node
2. Click **"Test"** button
3. Verify connection is successful
4. Check that API key is valid

### 3.2 Test with Sample Data
1. **Execute the node** with sample data
2. **Check response quality**:
   - Response is under 100 words
   - Includes "Why this matters"
   - Provides actionable solution
   - Asks forward question
   - Suggests relevant tool

## Step 4: OpenAI Node Parameters Summary

### 4.1 Required Parameters
```
Model: gpt-4
Temperature: 0.7
Max Tokens: 200
Messages: [System Message, User Message]
Credentials: OpenAI API
```

### 4.2 System Message Template
```
You are an expert AI Marketing Strategy Coach...

## Available Marketing Tools:
{{ $('Get Tools').first().json.map(tool => `
### ${tool.name}
**Purpose**: ${tool.description}
**Category**: ${tool.category}
**Slug**: ${tool.slug}`).join('\n') }}

## Current Session Context:
- Session ID: {{ $json.session_id }}
- Action: {{ $json.action }}
- User Message: {{ $json.message }}
- Session Phase: {{ $json.session_data.phase }}
- Current Step: {{ $json.session_data.current_step }}
- Progress: {{ $json.session_data.progress_percentage }}%

## Conversation History:
{{ $('Fetch Context').first().json.map(msg => `${msg.sender}: ${msg.message_content}`).join('\n') }}
```

### 4.3 User Message Template
```
{{ $json.action === 'create_session' ? 'Hello, I need help with my marketing strategy. Please start by welcoming me and asking about my biggest marketing challenge.' : $json.message }}
```

## Step 5: Troubleshooting

### Common Issues:

#### 1. "Invalid API key" error
- Verify OpenAI API key is correct
- Check key has sufficient credits
- Ensure key has GPT-4 access

#### 2. "Rate limit exceeded" error
- Check OpenAI usage limits
- Implement rate limiting in workflow
- Consider upgrading OpenAI plan

#### 3. "Model not found" error
- Verify GPT-4 access in OpenAI account
- Check model name is correct
- Ensure API key has proper permissions

#### 4. "Token limit exceeded" error
- Reduce max_tokens parameter
- Shorten conversation history
- Optimize system message length

#### 5. "Response too long" error
- Reduce max_tokens to 150-200
- Add instruction to keep responses concise
- Check system message length

### Debug Steps:
1. **Test OpenAI credentials** separately
2. **Check API usage** in OpenAI dashboard
3. **Verify model access** (GPT-4)
4. **Test with simple message** first
5. **Check n8n execution logs** for errors

## Step 6: Production Optimization

### 6.1 Performance Settings
- **Temperature**: 0.7 (balanced)
- **Max Tokens**: 200 (concise responses)
- **Timeout**: 30 seconds (default)

### 6.2 Cost Optimization
- **Max Tokens**: 200 (reduces costs)
- **Temperature**: 0.7 (consistent responses)
- **Model**: GPT-4 (best quality)

### 6.3 Quality Settings
- **System Message**: Comprehensive coaching prompt
- **Context**: Full conversation history
- **Tools**: All 18 marketing tools available
- **Response Format**: Structured coaching format

## Step 7: Testing Checklist

- [ ] OpenAI credentials configured
- [ ] Model set to GPT-4
- [ ] Temperature set to 0.7
- [ ] Max tokens set to 200
- [ ] System message configured
- [ ] User message template set
- [ ] Test connection successful
- [ ] Sample response generated
- [ ] Response quality verified
- [ ] No errors in execution logs

## Step 8: Expected Response Format

### Good Response Example:
```
**Why this matters**: Understanding your target audience is crucial for effective marketing.

**Quick actionable solution**: Let's use the Customer Clarity Canvas to map your ideal customer profile.

**Next step**: Who is your primary target customer? Describe them in detail.

**Tool recommendation**: Customer Clarity Canvas - This tool will help you define your ideal customer profile.
```

### Response Quality Checks:
- ✅ Under 100 words
- ✅ Includes "Why this matters"
- ✅ Provides actionable solution
- ✅ Asks forward question
- ✅ Suggests relevant tool
- ✅ Warm, coaching tone
- ✅ No re-asking previous questions

