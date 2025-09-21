# OpenAI Node Quick Reference

## Credentials Setup
```
Name: OpenAI API
API Key: your-openai-api-key-here
```

## Node Configuration

### Basic Settings
- **Model**: `gpt-4`
- **Temperature**: `0.7`
- **Max Tokens**: `200`
- **Operation**: `Chat`

### System Message (Role: system)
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

### User Message (Role: user)
```
{{ $json.action === 'create_session' ? 'Hello, I need help with my marketing strategy. Please start by welcoming me and asking about my biggest marketing challenge.' : $json.message }}
```

## Advanced Options
- **Stop Sequences**: (empty)
- **User**: (empty)
- **Function Calling**: Disabled
- **Response Format**: Auto

## Testing Checklist

- [ ] OpenAI credentials configured
- [ ] Model set to GPT-4
- [ ] Temperature set to 0.7
- [ ] Max tokens set to 200
- [ ] System message configured
- [ ] User message template set
- [ ] Test connection successful
- [ ] Sample response generated
- [ ] Response quality verified

## Common Issues & Solutions

### "Invalid API key"
- Check API key is correct
- Verify key has GPT-4 access
- Check OpenAI account credits

### "Rate limit exceeded"
- Check OpenAI usage limits
- Implement rate limiting
- Consider upgrading plan

### "Model not found"
- Verify GPT-4 access
- Check model name
- Ensure proper permissions

### "Token limit exceeded"
- Reduce max_tokens to 150-200
- Shorten conversation history
- Optimize system message

### "Response too long"
- Reduce max_tokens
- Add concise instruction
- Check system message length

## Expected Response Format

### Good Response:
```
**Why this matters**: Understanding your target audience is crucial for effective marketing.

**Quick actionable solution**: Let's use the Customer Clarity Canvas to map your ideal customer profile.

**Next step**: Who is your primary target customer? Describe them in detail.

**Tool recommendation**: Customer Clarity Canvas - This tool will help you define your ideal customer profile.
```

### Quality Checks:
- ✅ Under 100 words
- ✅ Includes "Why this matters"
- ✅ Provides actionable solution
- ✅ Asks forward question
- ✅ Suggests relevant tool
- ✅ Warm, coaching tone
- ✅ No re-asking previous questions

