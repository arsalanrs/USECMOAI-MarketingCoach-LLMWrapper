#!/usr/bin/env node

/**
 * Diagnose Loading Issues
 * This script checks what's not loading and why
 */

const supabaseUrl = 'https://qqlzfiskzjmehtmlkjnt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE';

async function diagnoseLoadingIssues() {
  console.log('🔍 Diagnosing Loading Issues...');
  console.log('================================\n');

  // Test 1: Basic Supabase Connection
  console.log('📋 Test 1: Basic Supabase Connection');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: 'GET',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Connection status:', response.status);
    if (response.ok) {
      console.log('✅ Supabase connection working');
    } else {
      console.log('❌ Supabase connection failed');
    }
  } catch (error) {
    console.log('❌ Connection error:', error.message);
  }

  // Test 2: Check if tables exist
  console.log('\n📋 Test 2: Check Table Existence');
  const tables = ['users', 'user_projects', 'strategy_sessions', 'strategy_messages'];
  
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
      
      if (!response.ok) {
        const errorText = await response.text();
        console.log(`  Error details: ${errorText}`);
      }
    } catch (error) {
      console.log(`${table} table: ❌ Error - ${error.message}`);
    }
  }

  // Test 3: Check RLS policies
  console.log('\n📋 Test 3: Check RLS Policy Status');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/user_projects?select=*&limit=1`, {
      method: 'GET',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('RLS test status:', response.status);
    const responseText = await response.text();
    console.log('RLS test response:', responseText);
    
    if (response.status === 200) {
      console.log('✅ RLS policies allow read access');
    } else if (response.status === 401) {
      console.log('❌ RLS policies blocking access - need to run fix script');
    } else {
      console.log('⚠️ Unexpected RLS response');
    }
  } catch (error) {
    console.log('RLS test error:', error.message);
  }

  // Test 4: Check if we can create a simple record
  console.log('\n📋 Test 4: Test Record Creation');
  try {
    const testData = {
      user_id: '00000000-0000-0000-0000-000000000000',
      project_name: 'Test Project',
      project_description: 'Test description',
      session_ids: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const response = await fetch(`${supabaseUrl}/rest/v1/user_projects`, {
      method: 'POST',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(testData)
    });

    console.log('Create test status:', response.status);
    const responseText = await response.text();
    console.log('Create test response:', responseText);

    if (response.ok) {
      console.log('✅ Can create records - RLS policies working');
      
      // Clean up
      await fetch(`${supabaseUrl}/rest/v1/user_projects?user_id=eq.00000000-0000-0000-0000-000000000000`, {
        method: 'DELETE',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
    } else {
      console.log('❌ Cannot create records - RLS policies need fixing');
    }
  } catch (error) {
    console.log('Create test error:', error.message);
  }

  // Test 5: Check frontend server
  console.log('\n📋 Test 5: Check Frontend Server');
  try {
    const response = await fetch('http://localhost:3003', {
      method: 'GET',
      timeout: 5000
    });
    
    console.log('Frontend server status:', response.status);
    if (response.ok) {
      console.log('✅ Frontend server is running');
    } else {
      console.log('❌ Frontend server not responding properly');
    }
  } catch (error) {
    console.log('❌ Frontend server error:', error.message);
    console.log('   Make sure to run: npm run dev');
  }

  // Test 6: Check environment variables
  console.log('\n📋 Test 6: Environment Variables Check');
  console.log('Supabase URL:', supabaseUrl);
  console.log('Supabase Key (first 20 chars):', supabaseAnonKey.substring(0, 20) + '...');
  console.log('Frontend URL: http://localhost:3003');

  console.log('\n🔧 Diagnosis Summary:');
  console.log('=====================');
  console.log('If you see RLS policy errors (401/403), run the fix script:');
  console.log('1. Go to Supabase Dashboard → SQL Editor');
  console.log('2. Copy/paste contents of fix-rls-policies-complete.sql');
  console.log('3. Click "Run"');
  console.log('');
  console.log('If frontend server is not running:');
  console.log('1. Run: npm run dev');
  console.log('2. Check if port 3003 is available');
  console.log('');
  console.log('If tables don\'t exist:');
  console.log('1. Run the new-supabase-schema.sql script first');
  console.log('2. Then run the RLS fix script');
}

diagnoseLoadingIssues().catch(console.error);
