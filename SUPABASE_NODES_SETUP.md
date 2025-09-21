# Supabase Nodes Setup Guide for n8n Workflow

## Prerequisites
- n8n workflow imported (`workflow.json`)
- Supabase credentials configured in n8n
- Database schema already set up

## Step 1: Configure Supabase Credentials

### 1.1 Create Supabase API Credential
1. Go to n8n → **Credentials**
2. Click **"Create New"**
3. Select **"Supabase API"**
4. Fill in the details:
   - **Name**: `Supabase API`
   - **Host**: `https://weyqmsplesgbqsldkpjd.supabase.co`
   - **Service Role Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODA1NTk3MywiZXhwIjoyMDczNjMxOTczfQ.mLm70kIirZClPwBRkb6skoWaoezlB5PThsW0MlPXiXs`
5. Click **"Test"** to verify connection
6. Click **"Save"**

## Step 2: Configure Each Supabase Node

### 2.1 "Find Session" Node
**Purpose**: Check if session exists in database

**Configuration**:
1. **Operation**: `Get Many Rows`
2. **Table**: `strategy_sessions`
3. **Filter Type**: `Manual`
4. **Match Any**: `false`
5. **Conditions**:
   - **Key Name**: `session_id`
   - **Condition**: `equals`
   - **Key Value**: `={{ $json.body.session_id || 'new_session_' + Date.now() }}`
6. **Credentials**: Select `Supabase API`

### 2.2 "Fetch Context" Node
**Purpose**: Get conversation history for context

**Configuration**:
1. **Operation**: `Get Many Rows`
2. **Table**: `strategy_messages`
3. **Filter Type**: `Manual`
4. **Match Any**: `false`
5. **Conditions**:
   - **Key Name**: `session_id`
   - **Condition**: `equals`
   - **Key Value**: `={{ $json.session_id }}`
6. **Sort**:
   - **Field Name**: `created_at`
   - **Order**: `desc`
7. **Options**:
   - **Limit**: `10`
8. **Credentials**: Select `Supabase API`

### 2.3 "Get Tools" Node
**Purpose**: Fetch all active marketing tools

**Configuration**:
1. **Operation**: `Get Many Rows`
2. **Table**: `strategy_tools`
3. **Filter Type**: `Manual`
4. **Match Any**: `false`
5. **Conditions**:
   - **Key Name**: `is_active`
   - **Condition**: `equals`
   - **Key Value**: `true`
6. **Sort**:
   - **Field Name**: `sort_order`
   - **Order**: `asc`
7. **Credentials**: Select `Supabase API`

### 2.4 "Upsert Session" Node
**Purpose**: Create or update session data

**Configuration**:
1. **Operation**: `Create Row`
2. **Table**: `strategy_sessions`
3. **Columns**:
   - **Mapping Mode**: `Define Below`
   - **Values**:
     - `session_id`: `={{ $json.session_id }}`
     - `user_id`: `={{ $json.user_id }}`
     - `session_name`: `={{ $json.session_data.session_name }}`
     - `current_step`: `={{ $json.session_info.step_info }}`
     - `progress_percentage`: `={{ $json.session_info.progress }}`
     - `session_data`: `={{ JSON.stringify($json.session_data) }}`
     - `status`: `={{ $json.session_data.status }}`
     - `phase`: `={{ $json.session_info.phase }}`
     - `step_info`: `={{ $json.session_info.step_info }}`
     - `tool_id`: `={{ $json.recommended_tool?.id }}`
4. **Credentials**: Select `Supabase API`

### 2.5 "Log User Message" Node
**Purpose**: Log user message to database

**Configuration**:
1. **Operation**: `Create Row`
2. **Table**: `strategy_messages`
3. **Columns**:
   - **Mapping Mode**: `Define Below`
   - **Values**:
     - `session_id`: `={{ $json.session_id }}`
     - `message_type`: `user_message`
     - `message_content`: `={{ $json.message }}`
     - `sender`: `user`
     - `metadata`: `={{ JSON.stringify({ action: $json.action, timestamp: new Date().toISOString() }) }}`
4. **Credentials**: Select `Supabase API`

### 2.6 "Log AI Response" Node
**Purpose**: Log AI response to database

**Configuration**:
1. **Operation**: `Create Row`
2. **Table**: `strategy_messages`
3. **Columns**:
   - **Mapping Mode**: `Define Below`
   - **Values**:
     - `session_id`: `={{ $json.session_id }}`
     - `message_type`: `ai_response`
     - `message_content`: `={{ $json.message }}`
     - `sender`: `ai`
     - `metadata`: `={{ JSON.stringify({ tool_recommendation: $json.recommended_tool?.name, tool_match: $json.tool_match, phase: $json.session_info.phase, progress: $json.session_info.progress }) }}`
4. **Credentials**: Select `Supabase API`

### 2.7 "Log Analytics" Node
**Purpose**: Log analytics events

**Configuration**:
1. **Operation**: `Create Row`
2. **Table**: `strategy_analytics`
3. **Columns**:
   - **Mapping Mode**: `Define Below`
   - **Values**:
     - `session_id`: `={{ $json.session_id }}`
     - `event_type`: `message_sent`
     - `event_data`: `={{ JSON.stringify({ user_message: $json.message, ai_response: $json.message, tool_selected: $json.recommended_tool?.name, phase: $json.session_info.phase, progress: $json.session_info.progress, timestamp: new Date().toISOString() }) }}`
4. **Credentials**: Select `Supabase API`

### 2.8 "Log Error" Node
**Purpose**: Log system errors

**Configuration**:
1. **Operation**: `Create Row`
2. **Table**: `strategy_messages`
3. **Columns**:
   - **Mapping Mode**: `Define Below`
   - **Values**:
     - `session_id`: `={{ $json.session_id || 'error_session' }}`
     - `message_type`: `system_message`
     - `message_content`: `System error occurred: {{ $json.error || 'Unknown error' }}`
     - `sender`: `system`
     - `metadata`: `={{ JSON.stringify({ error: $json.error, timestamp: new Date().toISOString() }) }}`
4. **Credentials**: Select `Supabase API`

## Step 3: Test Each Node

### 3.1 Test Database Connection
1. Go to any Supabase node
2. Click **"Test"** button
3. Verify connection is successful

### 3.2 Test Individual Operations
1. **Find Session**: Should return empty array for new sessions
2. **Get Tools**: Should return 18 marketing tools
3. **Fetch Context**: Should return empty array for new sessions

## Step 4: Verify Workflow Connections

### 4.1 Check Node Connections
Ensure all nodes are connected in this order:
```
Webhook Trigger → IF Nodes → Find Session → Process Session → Fetch Context → Get Tools → OpenAI Chat → Process Response → Database Nodes → Success Response
```

### 4.2 Test Complete Workflow
1. **Activate** the workflow
2. **Send test request** to webhook
3. **Check execution logs** for any errors
4. **Verify data** is inserted into Supabase

## Step 5: Troubleshooting

### Common Issues:

#### 1. "Invalid credentials" error
- Verify Supabase credentials are correct
- Check service role key has proper permissions
- Ensure host URL is correct

#### 2. "Table not found" error
- Verify database schema is set up
- Check table names match exactly
- Ensure RLS policies allow operations

#### 3. "Permission denied" error
- Check RLS policies
- Verify service role key permissions
- Ensure tables exist and are accessible

#### 4. "Invalid column" error
- Verify column names match database schema
- Check data types are correct
- Ensure required fields are provided

### Debug Steps:
1. **Check n8n execution logs**
2. **Verify Supabase dashboard** for data
3. **Test individual nodes** separately
4. **Check browser console** for frontend errors

## Step 6: Production Checklist

- [ ] All Supabase nodes configured
- [ ] Credentials tested and working
- [ ] Database schema verified
- [ ] RLS policies configured
- [ ] Workflow activated
- [ ] Test requests successful
- [ ] Data being inserted correctly
- [ ] Error handling working
- [ ] Analytics logging active

## Support

If you encounter issues:
1. Check the troubleshooting section
2. Review n8n execution logs
3. Verify Supabase dashboard
4. Test individual nodes
5. Check database permissions

