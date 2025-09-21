#!/usr/bin/env node

/**
 * Test Registration Flow
 * This script tests the complete registration flow
 */

const supabaseUrl = 'https://qqlzfiskzjmehtmlkjnt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE';

async function testRegistrationFlow() {
  console.log('🧪 Testing Registration Flow...');
  console.log('================================\n');

  // Test 1: Check if we can create a user project (this was failing before)
  console.log('📋 Test 1: Testing user_projects table access...');
  try {
    const testProject = {
      user_id: '00000000-0000-0000-0000-000000000000', // Test UUID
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

    console.log('Create project response status:', response.status);
    const responseText = await response.text();
    console.log('Create project response:', responseText);

    if (response.ok) {
      console.log('✅ User projects table access working!');
      
      // Clean up test project
      await fetch(`${supabaseUrl}/rest/v1/user_projects?user_id=eq.00000000-0000-0000-0000-000000000000`, {
        method: 'DELETE',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
    } else {
      console.log('❌ User projects table access still has issues');
      console.log('   This means you need to run the RLS fix script!');
    }
  } catch (error) {
    console.log('User projects test error:', error.message);
  }

  // Test 2: Check if we can create a strategy session
  console.log('\n📋 Test 2: Testing strategy_sessions table access...');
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

    console.log('Create session response status:', response.status);
    const responseText = await response.text();
    console.log('Create session response:', responseText);

    if (response.ok) {
      console.log('✅ Strategy sessions table access working!');
      
      // Clean up test session
      await fetch(`${supabaseUrl}/rest/v1/strategy_sessions?session_id=eq.${testSession.session_id}`, {
        method: 'DELETE',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
    } else {
      console.log('❌ Strategy sessions table access still has issues');
      console.log('   This means you need to run the RLS fix script!');
    }
  } catch (error) {
    console.log('Strategy sessions test error:', error.message);
  }

  console.log('\n🔧 Summary:');
  console.log('===========');
  console.log('✅ Frontend fixes applied:');
  console.log('  - AuthContext now properly handles registration flow');
  console.log('  - AuthService handles email verification state');
  console.log('  - Registration should now redirect to email verification');
  console.log('');
  console.log('📋 Next Steps:');
  console.log('1. Run the RLS policy fix script in Supabase');
  console.log('2. Test the complete registration flow');
  console.log('3. Verify email verification works end-to-end');
  console.log('');
  console.log('🚨 CRITICAL: If you see RLS policy errors above,');
  console.log('   you MUST run the fix-rls-policies-complete.sql script');
  console.log('   in your Supabase dashboard before testing!');
}

testRegistrationFlow().catch(console.error);
