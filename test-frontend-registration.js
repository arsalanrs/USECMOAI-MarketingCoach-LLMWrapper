#!/usr/bin/env node

/**
 * Test Frontend Registration Flow
 * This script simulates the frontend registration process
 */

const supabaseUrl = 'https://qqlzfiskzjmehtmlkjnt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE';

async function testFrontendRegistration() {
  console.log('🧪 Testing Frontend Registration Flow...');
  console.log('======================================\n');

  // Simulate the exact same call the frontend makes
  const testEmail = `testuser${Date.now()}@gmail.com`;
  const testPassword = 'testpassword123';
  const testName = 'Test User';
  
  console.log('📋 Testing with email:', testEmail);
  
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
    console.log('Registration response:', JSON.stringify(responseData, null, 2));

    if (response.ok) {
      console.log('✅ Registration successful!');
      
      // Check if email confirmation is needed
      const needsVerification = !responseData.email_confirmed_at;
      console.log('Email confirmed:', responseData.email_confirmed_at);
      console.log('Needs verification:', needsVerification);
      
      if (needsVerification) {
        console.log('📧 Email verification required - this is expected!');
        console.log('   The user should be redirected to email verification page');
        
        // Simulate what the frontend should do
        const frontendResponse = {
          success: true,
          data: {
            id: responseData.id,
            email: responseData.email,
            name: testName,
            needsVerification: true
          }
        };
        
        console.log('Frontend should return:', JSON.stringify(frontendResponse, null, 2));
      }
    } else {
      console.log('❌ Registration failed');
      console.log('Error code:', responseData.error_code);
      console.log('Error message:', responseData.msg);
    }
  } catch (error) {
    console.log('❌ Registration error:', error.message);
  }

  console.log('\n🔧 Frontend Test Summary:');
  console.log('=========================');
  console.log('If registration is successful:');
  console.log('  - The frontend should redirect to email verification');
  console.log('  - Check browser console for the debug logs');
  console.log('  - The registration should not hang');
  console.log('');
  console.log('If registration hangs:');
  console.log('  - Check browser network tab for pending requests');
  console.log('  - Check if there are CORS issues');
  console.log('  - Check if the timeout is working');
}

testFrontendRegistration().catch(console.error);
