# Supabase Nodes Quick Reference

## Credentials Setup
```
Name: Supabase API
Host: https://weyqmsplesgbqsldkpjd.supabase.co
Service Role Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODA1NTk3MywiZXhwIjoyMDczNjMxOTczfQ.mLm70kIirZClPwBRkb6skoWaoezlB5PThsW0MlPXiXs
```

## Node Configurations

### 1. Find Session
- **Operation**: Get Many Rows
- **Table**: `strategy_sessions`
- **Filter**: `session_id = {{ $json.body.session_id || 'new_session_' + Date.now() }}`

### 2. Fetch Context
- **Operation**: Get Many Rows
- **Table**: `strategy_messages`
- **Filter**: `session_id = {{ $json.session_id }}`
- **Sort**: `created_at DESC`
- **Limit**: `10`

### 3. Get Tools
- **Operation**: Get Many Rows
- **Table**: `strategy_tools`
- **Filter**: `is_active = true`
- **Sort**: `sort_order ASC`

### 4. Upsert Session
- **Operation**: Create Row
- **Table**: `strategy_sessions`
- **Columns**:
  - `session_id`: `{{ $json.session_id }}`
  - `user_id`: `{{ $json.user_id }}`
  - `session_name`: `{{ $json.session_data.session_name }}`
  - `current_step`: `{{ $json.session_info.step_info }}`
  - `progress_percentage`: `{{ $json.session_info.progress }}`
  - `session_data`: `{{ JSON.stringify($json.session_data) }}`
  - `status`: `{{ $json.session_data.status }}`
  - `phase`: `{{ $json.session_info.phase }}`
  - `step_info`: `{{ $json.session_info.step_info }}`
  - `tool_id`: `{{ $json.recommended_tool?.id }}`

### 5. Log User Message
- **Operation**: Create Row
- **Table**: `strategy_messages`
- **Columns**:
  - `session_id`: `{{ $json.session_id }}`
  - `message_type`: `user_message`
  - `message_content`: `{{ $json.message }}`
  - `sender`: `user`
  - `metadata`: `{{ JSON.stringify({ action: $json.action, timestamp: new Date().toISOString() }) }}`

### 6. Log AI Response
- **Operation**: Create Row
- **Table**: `strategy_messages`
- **Columns**:
  - `session_id`: `{{ $json.session_id }}`
  - `message_type`: `ai_response`
  - `message_content`: `{{ $json.message }}`
  - `sender`: `ai`
  - `metadata`: `{{ JSON.stringify({ tool_recommendation: $json.recommended_tool?.name, tool_match: $json.tool_match, phase: $json.session_info.phase, progress: $json.session_info.progress }) }}`

### 7. Log Analytics
- **Operation**: Create Row
- **Table**: `strategy_analytics`
- **Columns**:
  - `session_id`: `{{ $json.session_id }}`
  - `event_type`: `message_sent`
  - `event_data`: `{{ JSON.stringify({ user_message: $json.message, ai_response: $json.message, tool_selected: $json.recommended_tool?.name, phase: $json.session_info.phase, progress: $json.session_info.progress, timestamp: new Date().toISOString() }) }}`

### 8. Log Error
- **Operation**: Create Row
- **Table**: `strategy_messages`
- **Columns**:
  - `session_id`: `{{ $json.session_id || 'error_session' }}`
  - `message_type`: `system_message`
  - `message_content`: `System error occurred: {{ $json.error || 'Unknown error' }}`
  - `sender`: `system`
  - `metadata`: `{{ JSON.stringify({ error: $json.error, timestamp: new Date().toISOString() }) }}`

## Testing Checklist

- [ ] Supabase credentials configured
- [ ] All 8 Supabase nodes configured
- [ ] Database schema verified
- [ ] Test connection successful
- [ ] Workflow activated
- [ ] Test request sent
- [ ] Data inserted correctly
- [ ] No errors in execution logs

## Common Issues & Solutions

### "Invalid credentials"
- Check service role key is correct
- Verify host URL matches your project
- Test connection in credentials

### "Table not found"
- Run `complete_database_setup.sql`
- Check table names match exactly
- Verify RLS policies

### "Permission denied"
- Check RLS policies allow operations
- Verify service role key permissions
- Ensure tables exist and accessible

### "Invalid column"
- Check column names match schema
- Verify data types are correct
- Ensure required fields provided

