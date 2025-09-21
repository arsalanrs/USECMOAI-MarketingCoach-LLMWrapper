#!/usr/bin/env node

/**
 * Test Registration Debug
 * This script tests the registration process step by step
 */

const supabaseUrl = 'https://qqlzfiskzjmehtmlkjnt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE';

async function testRegistrationDebug() {
  console.log('🧪 Testing Registration Debug...');
  console.log('================================\n');

  // Test 1: Try to register a user directly with Supabase Auth
  console.log('📋 Test 1: Direct Supabase Auth Registration');
  try {
    const testEmail = `test-${Date.now()}@example.com`;
    const testPassword = 'testpassword123';
    
    const response = await fetch(`${supabaseUrl}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        'apikey': supabaseAnonKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
        data: {
          name: 'Test User'
        }
      })
    });

    console.log('Registration response status:', response.status);
    const responseData = await response.json();
    console.log('Registration response:', JSON.stringify(responseData, null, 2));

    if (response.ok) {
      console.log('✅ Direct registration successful');
      console.log('Email confirmed:', responseData.user?.email_confirmed_at);
      console.log('Needs verification:', !responseData.user?.email_confirmed_at);
    } else {
      console.log('❌ Direct registration failed');
    }
  } catch (error) {
    console.log('❌ Registration error:', error.message);
  }

  // Test 2: Check if we can access the users table
  console.log('\n📋 Test 2: Check Users Table Access');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/users?select=*&limit=1`, {
      method: 'GET',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Users table access status:', response.status);
    const responseText = await response.text();
    console.log('Users table response:', responseText);

    if (response.ok) {
      console.log('✅ Users table accessible');
    } else {
      console.log('❌ Users table not accessible');
    }
  } catch (error) {
    console.log('❌ Users table error:', error.message);
  }

  // Test 3: Check if we can create a user record
  console.log('\n📋 Test 3: Test User Record Creation');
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

    console.log('Create user response status:', response.status);
    const responseText = await response.text();
    console.log('Create user response:', responseText);

    if (response.ok) {
      console.log('✅ Can create user records');
      
      // Clean up
      await fetch(`${supabaseUrl}/rest/v1/users?id=eq.00000000-0000-0000-0000-000000000000`, {
        method: 'DELETE',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
    } else {
      console.log('❌ Cannot create user records');
    }
  } catch (error) {
    console.log('❌ Create user error:', error.message);
  }

  console.log('\n🔧 Debug Summary:');
  console.log('=================');
  console.log('If direct registration works but frontend doesn\'t:');
  console.log('  - Check browser console for errors');
  console.log('  - Check if AuthContext is properly set up');
  console.log('  - Check if RegisterForm is calling the right function');
  console.log('');
  console.log('If user record creation fails:');
  console.log('  - Run the RLS fix script in Supabase');
  console.log('  - Check if the users table exists');
  console.log('');
  console.log('If everything fails:');
  console.log('  - Check Supabase project settings');
  console.log('  - Check if email confirmation is enabled');
  console.log('  - Check if rate limiting is blocking requests');
}

testRegistrationDebug().catch(console.error);
