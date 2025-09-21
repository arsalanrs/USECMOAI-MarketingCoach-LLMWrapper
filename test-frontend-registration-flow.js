#!/usr/bin/env node

/**
 * Test Frontend Registration Flow
 * This script tests the actual registration process that the frontend uses
 */

const supabaseUrl = 'https://qqlzfiskzjmehtmlkjnt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE';

async function testFrontendRegistrationFlow() {
  console.log('🧪 Testing Frontend Registration Flow...');
  console.log('======================================\n');

  // Test the actual registration process
  const testEmail = `testuser${Date.now()}@gmail.com`;
  const testPassword = 'testpassword123';
  const testName = 'Test User';
  
  console.log('📋 Testing registration with email:', testEmail);
  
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

    console.log('Registration response status:', response.status);
    const responseData = await response.json();
    
    if (response.ok) {
      console.log('✅ Registration successful!');
      console.log('User ID:', responseData.id);
      console.log('Email:', responseData.email);
      console.log('Email confirmed:', responseData.email_confirmed_at);
      console.log('Confirmation sent at:', responseData.confirmation_sent_at);
      
      // Check if the user was created in the users table
      console.log('\n📋 Checking if user was created in users table...');
      
      // Wait a moment for the trigger to fire
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const userCheckResponse = await fetch(`${supabaseUrl}/rest/v1/users?id=eq.${responseData.id}`, {
        method: 'GET',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('User table check status:', userCheckResponse.status);
      const userData = await userCheckResponse.json();
      console.log('User table data:', JSON.stringify(userData, null, 2));
      
      if (userData && userData.length > 0) {
        console.log('✅ User was created in users table!');
        console.log('User name:', userData[0].name);
        console.log('User email:', userData[0].email);
      } else {
        console.log('❌ User was NOT created in users table');
        console.log('This means the database trigger is not working');
      }
      
    } else {
      console.log('❌ Registration failed');
      console.log('Error:', responseData);
    }
  } catch (error) {
    console.log('❌ Registration error:', error.message);
  }

  console.log('\n🔧 Frontend Registration Test Summary:');
  console.log('=====================================');
  console.log('If registration is successful:');
  console.log('  - The frontend should work correctly');
  console.log('  - Check if the user was created in the users table');
  console.log('');
  console.log('If user was not created in users table:');
  console.log('  - The database trigger is not working');
  console.log('  - Need to check the trigger setup');
  console.log('');
  console.log('If registration fails:');
  console.log('  - Check Supabase project settings');
  console.log('  - Check if email confirmation is enabled');
}

testFrontendRegistrationFlow().catch(console.error);
