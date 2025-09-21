#!/usr/bin/env node

/**
 * Test New Credentials Integration
 * This script tests the new Supabase and N8N credentials
 */

const supabaseUrl = 'https://htutxkjczmvoqjvnyipz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0dXR4a2pjem12b3Fqdm55aXB6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5NDQ2NjcsImV4cCI6MjA3MzUyMDY2N30.ZhoLuufSLd0LUyGUbNnUHAdnm3ZT3pA-UjK6kmvHNaQ';
const n8nWebhookUrl = 'https://n8n.srv1016809.hstgr.cloud/webhook/strategybot';

async function testNewCredentials() {
  console.log('🧪 Testing New Credentials Integration...');
  console.log('=======================================\n');

  // Test 1: Supabase Connection
  console.log('📋 Test 1: Supabase Connection');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: 'GET',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Supabase connection status:', response.status);
    if (response.ok) {
      console.log('✅ Supabase connection successful');
    } else {
      console.log('❌ Supabase connection failed');
    }
  } catch (error) {
    console.log('❌ Supabase connection error:', error.message);
  }

  // Test 2: Check if tables exist
  console.log('\n📋 Test 2: Check Database Tables');
  const tables = ['users', 'user_projects', 'strategy_sessions', 'strategy_messages', 'session_exports'];
  
  for (const table of tables) {
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/${table}?select=*&limit=1`, {
        method: 'GET',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log(`${table} table:`, response.status === 200 ? '✅ Exists' : `❌ Error (${response.status})`);
    } catch (error) {
      console.log(`${table} table: ❌ Error - ${error.message}`);
    }
  }

  // Test 3: N8N Webhook Connection
  console.log('\n📋 Test 3: N8N Webhook Connection');
  try {
    const testPayload = {
      message: 'Test connection',
      action: 'create_session'
    };

    const response = await fetch(n8nWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testPayload)
    });

    console.log('N8N webhook status:', response.status);
    const responseText = await response.text();
    console.log('N8N webhook response:', responseText.substring(0, 200) + '...');

    if (response.ok) {
      console.log('✅ N8N webhook connection successful');
    } else {
      console.log('❌ N8N webhook connection failed');
    }
  } catch (error) {
    console.log('❌ N8N webhook error:', error.message);
  }

  // Test 4: Check Auth Users (no new registration)
  console.log('\n📋 Test 4: Check Auth Users');
  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
      method: 'GET',
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const users = await response.json();
      console.log(`✅ Found ${users.users ? users.users.length : 0} users in auth.users`);
    } else {
      const error = await response.text();
      console.log('❌ Error fetching auth users:', error);
    }
  } catch (error) {
    console.log('❌ Auth users error:', error.message);
  }

  console.log('\n🎉 Credentials Test Complete!');
  console.log('=============================');
  console.log('✅ Supabase URL:', supabaseUrl);
  console.log('✅ N8N Webhook URL:', n8nWebhookUrl);
  console.log('');
  console.log('📋 Next Steps:');
  console.log('1. Run the complete-supabase-schema.sql in your Supabase project');
  console.log('2. Test the frontend registration flow');
  console.log('3. Test the complete chat functionality');
}

testNewCredentials().catch(console.error);
