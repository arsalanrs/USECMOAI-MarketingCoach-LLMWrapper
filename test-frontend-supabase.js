#!/usr/bin/env node

/**
 * Test Frontend Supabase Client
 * This script tests if the frontend Supabase client is working
 */

// Simulate the frontend environment
const supabaseUrl = 'https://qqlzfiskzjmehtmlkjnt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE';

async function testFrontendSupabase() {
  console.log('🧪 Testing Frontend Supabase Client...');
  console.log('====================================\n');

  // Test 1: Check if we can create a Supabase client (simulate frontend)
  console.log('📋 Test 1: Supabase Client Configuration');
  console.log('Supabase URL:', supabaseUrl);
  console.log('Supabase Key (first 20 chars):', supabaseAnonKey.substring(0, 20) + '...');
  
  // Test 2: Test the exact same signup call the frontend makes
  console.log('\n📋 Test 2: Frontend Signup Call');
  const testEmail = `testuser${Date.now()}@gmail.com`;
  const testPassword = 'testpassword123';
  const testName = 'Test User';
  
  try {
    // This is the exact same call the frontend makes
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
          name: testName
        }
      })
    });

    console.log('Signup response status:', response.status);
    const responseData = await response.json();
    
    if (response.ok) {
      console.log('✅ Signup successful!');
      console.log('User ID:', responseData.id);
      console.log('Email:', responseData.email);
      console.log('Email confirmed:', responseData.email_confirmed_at);
      console.log('Confirmation sent at:', responseData.confirmation_sent_at);
      
      // Test 3: Check if we can access the user data
      console.log('\n📋 Test 3: User Data Access');
      const userResponse = await fetch(`${supabaseUrl}/rest/v1/users?id=eq.${responseData.id}`, {
        method: 'GET',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('User data access status:', userResponse.status);
      const userData = await userResponse.json();
      console.log('User data response:', JSON.stringify(userData, null, 2));
      
      if (userResponse.ok) {
        console.log('✅ User data accessible');
      } else {
        console.log('❌ User data not accessible');
      }
    } else {
      console.log('❌ Signup failed');
      console.log('Error:', responseData);
    }
  } catch (error) {
    console.log('❌ Signup error:', error.message);
  }

  console.log('\n🔧 Frontend Supabase Test Summary:');
  console.log('==================================');
  console.log('If signup is successful:');
  console.log('  - The frontend should work correctly');
  console.log('  - Check if there are CORS issues in the browser');
  console.log('  - Check if the timeout is working');
  console.log('');
  console.log('If signup hangs in the browser:');
  console.log('  - Check browser network tab for pending requests');
  console.log('  - Check if there are CORS issues');
  console.log('  - Check if the browser is blocking the request');
  console.log('');
  console.log('If user data is not accessible:');
  console.log('  - Check if the RLS policies are working');
  console.log('  - Check if the user table exists');
}

testFrontendSupabase().catch(console.error);
