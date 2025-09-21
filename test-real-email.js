#!/usr/bin/env node

/**
 * Test Real Email Registration
 * This script tests registration with a real email format
 */

const supabaseUrl = 'https://qqlzfiskzjmehtmlkjnt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE';

async function testRealEmail() {
  console.log('🧪 Testing Real Email Registration...');
  console.log('====================================\n');

  // Test with a real email format
  const testEmail = `testuser${Date.now()}@gmail.com`;
  const testPassword = 'testpassword123';
  
  console.log('📋 Testing with email:', testEmail);
  
  try {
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
      console.log('✅ Registration successful!');
      console.log('User ID:', responseData.user?.id);
      console.log('Email confirmed:', responseData.user?.email_confirmed_at);
      console.log('Needs verification:', !responseData.user?.email_confirmed_at);
      
      if (!responseData.user?.email_confirmed_at) {
        console.log('📧 Email verification required - this is expected!');
        console.log('   The user should receive a verification email');
      }
    } else {
      console.log('❌ Registration failed');
      console.log('Error code:', responseData.error_code);
      console.log('Error message:', responseData.msg);
    }
  } catch (error) {
    console.log('❌ Registration error:', error.message);
  }

  console.log('\n🔧 Test Summary:');
  console.log('================');
  console.log('If registration is successful:');
  console.log('  - The frontend should work with real email addresses');
  console.log('  - Check if the issue is with the email format validation');
  console.log('');
  console.log('If registration fails:');
  console.log('  - Check Supabase project settings');
  console.log('  - Check if email confirmation is enabled');
  console.log('  - Check if there are domain restrictions');
}

testRealEmail().catch(console.error);
