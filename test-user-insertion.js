#!/usr/bin/env node

/**
 * Test User Insertion
 * This script tests if users can be inserted into the database
 */

const supabaseUrl = 'https://qqlzfiskzjmehtmlkjnt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE';

async function testUserInsertion() {
  console.log('🧪 Testing User Insertion...');
  console.log('============================\n');

  // Test 1: Check if we can insert a user directly
  console.log('📋 Test 1: Direct User Insertion');
  try {
    const testUser = {
      id: '00000000-0000-0000-0000-000000000000',
      email: 'test@example.com',
      name: 'Test User',
      password_hash: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const response = await fetch(`${supabaseUrl}/rest/v1/users`, {
      method: 'POST',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(testUser)
    });

    console.log('User insertion response status:', response.status);
    const responseText = await response.text();
    console.log('User insertion response:', responseText);

    if (response.ok) {
      console.log('✅ User insertion successful!');
      
      // Clean up
      await fetch(`${supabaseUrl}/rest/v1/users?id=eq.00000000-0000-0000-0000-000000000000`, {
        method: 'DELETE',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Test user cleaned up');
    } else {
      console.log('❌ User insertion failed');
      console.log('This confirms the RLS policy issue');
    }
  } catch (error) {
    console.log('❌ User insertion error:', error.message);
  }

  // Test 2: Check if we can create a user project
  console.log('\n📋 Test 2: User Project Creation');
  try {
    const testProject = {
      user_id: '00000000-0000-0000-0000-000000000000',
      project_name: 'Test Project',
      project_description: 'Test project description',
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
      body: JSON.stringify(testProject)
    });

    console.log('Project creation response status:', response.status);
    const responseText = await response.text();
    console.log('Project creation response:', responseText);

    if (response.ok) {
      console.log('✅ Project creation successful!');
      
      // Clean up
      await fetch(`${supabaseUrl}/rest/v1/user_projects?user_id=eq.00000000-0000-0000-0000-000000000000`, {
        method: 'DELETE',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Test project cleaned up');
    } else {
      console.log('❌ Project creation failed');
      console.log('This confirms the foreign key constraint issue');
    }
  } catch (error) {
    console.log('❌ Project creation error:', error.message);
  }

  // Test 3: Check if we can create a strategy session
  console.log('\n📋 Test 3: Strategy Session Creation');
  try {
    const testSession = {
      session_id: 'test-session-' + Date.now(),
      user_id: '00000000-0000-0000-0000-000000000000',
      project_id: null,
      status: 'active',
      phase: 'discovery',
      progress: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const response = await fetch(`${supabaseUrl}/rest/v1/strategy_sessions`, {
      method: 'POST',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(testSession)
    });

    console.log('Session creation response status:', response.status);
    const responseText = await response.text();
    console.log('Session creation response:', responseText);

    if (response.ok) {
      console.log('✅ Session creation successful!');
      
      // Clean up
      await fetch(`${supabaseUrl}/rest/v1/strategy_sessions?session_id=eq.${testSession.session_id}`, {
        method: 'DELETE',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Test session cleaned up');
    } else {
      console.log('❌ Session creation failed');
    }
  } catch (error) {
    console.log('❌ Session creation error:', error.message);
  }

  console.log('\n🔧 Test Summary:');
  console.log('================');
  console.log('If user insertion fails:');
  console.log('  - Run the fix-user-insertion-issue.sql script');
  console.log('  - This will fix the missing INSERT policy for users');
  console.log('');
  console.log('If project creation fails:');
  console.log('  - This confirms the foreign key constraint issue');
  console.log('  - The user must exist before creating projects');
  console.log('');
  console.log('If session creation fails:');
  console.log('  - This confirms the RLS policy issue');
  console.log('  - The user must be authenticated to create sessions');
}

testUserInsertion().catch(console.error);
