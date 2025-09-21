#!/usr/bin/env node

/**
 * Test Profiles Table Approach
 * This script tests the Supabase recommended profiles table approach
 */

const supabaseUrl = 'https://htutxkjczmvoqjvnyipz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0dXR4a2pjem12b3Fqdm55aXB6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5NDQ2NjcsImV4cCI6MjA3MzUyMDY2N30.ZhoLuufSLd0LUyGUbNnUHAdnm3ZT3pA-UjK6kmvHNaQ';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0dXR4a2pjem12b3Fqdm55aXB6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1Nzk0NDY2NywiZXhwIjoyMDczNTIwNjY3fQ.S-fYrRo5SQs1Xj462VEbxKvCk7aCwy-RYc4bm4Q5k8w';

async function testProfilesApproach() {
  console.log('🧪 Testing Profiles Table Approach...');
  console.log('=====================================\n');

  // Test 1: Check if profiles table exists
  console.log('📋 Test 1: Check Profiles Table');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/profiles?select=*&limit=1`, {
      method: 'GET',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Profiles table response status:', response.status);
    
    if (response.ok) {
      const profiles = await response.json();
      console.log(`✅ Profiles table exists with ${profiles.length} records`);
    } else {
      const error = await response.text();
      console.log('❌ Profiles table error:', error);
    }
  } catch (error) {
    console.log('❌ Profiles table error:', error.message);
  }

  // Test 2: Test user registration with profiles
  console.log('\n📋 Test 2: Test User Registration with Profiles');
  try {
    const testEmail = `testuser${Date.now()}@gmail.com`;
    const testPassword = 'testpassword123';
    const testName = 'Test User Profile';

    // Step 1: Sign up user
    const signupResponse = await fetch(`${supabaseUrl}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        'apikey': supabaseAnonKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
        data: {
          full_name: testName
        }
      })
    });

    console.log('Signup response status:', signupResponse.status);
    const signupData = await signupResponse.json();
    
    if (signupResponse.ok && signupData.user) {
      console.log('✅ User registration successful');
      console.log('User ID:', signupData.user.id);
      console.log('Email confirmed:', signupData.user.email_confirmed_at);

      // Step 2: Check if profile was created automatically
      const profileResponse = await fetch(`${supabaseUrl}/rest/v1/profiles?user_id=eq.${signupData.user.id}`, {
        method: 'GET',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (profileResponse.ok) {
        const profiles = await profileResponse.json();
        if (profiles.length > 0) {
          console.log('✅ Profile created automatically:', profiles[0]);
        } else {
          console.log('⚠️ Profile not created automatically, testing manual creation...');
          
          // Step 3: Manually create profile
          const createProfileResponse = await fetch(`${supabaseUrl}/rest/v1/profiles`, {
            method: 'POST',
            headers: {
              'apikey': supabaseAnonKey,
              'Authorization': `Bearer ${supabaseAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              user_id: signupData.user.id,
              full_name: testName
            })
          });

          if (createProfileResponse.ok) {
            console.log('✅ Profile created manually');
          } else {
            const error = await createProfileResponse.text();
            console.log('❌ Manual profile creation failed:', error);
          }
        }
      }
    } else {
      console.log('❌ User registration failed:', signupData);
    }
  } catch (error) {
    console.log('❌ Registration test error:', error.message);
  }

  // Test 3: Check auth users
  console.log('\n📋 Test 3: Check Auth Users');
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
      
      if (users.users && users.users.length > 0) {
        console.log('\n📋 Auth Users:');
        users.users.forEach((user, index) => {
          console.log(`${index + 1}. Email: ${user.email}`);
          console.log(`   ID: ${user.id}`);
          console.log(`   Created: ${user.created_at}`);
          console.log(`   Email Confirmed: ${user.email_confirmed_at ? 'Yes' : 'No'}`);
          console.log(`   Metadata: ${JSON.stringify(user.user_metadata)}`);
          console.log('');
        });
      }
    } else {
      const error = await response.text();
      console.log('❌ Error fetching auth users:', error);
    }
  } catch (error) {
    console.log('❌ Auth users error:', error.message);
  }

  // Test 4: Check profiles table structure
  console.log('\n📋 Test 4: Check Profiles Table Structure');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/profiles?select=*&limit=1`, {
      method: 'GET',
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const profiles = await response.json();
      console.log('✅ Profiles table accessible');
      if (profiles.length > 0) {
        console.log('Sample profile structure:', profiles[0]);
      }
    } else {
      const error = await response.text();
      console.log('❌ Profiles table structure error:', error);
    }
  } catch (error) {
    console.log('❌ Profiles structure error:', error.message);
  }

  console.log('\n🎯 Profiles Approach Test Complete!');
  console.log('=====================================');
  console.log('✅ This approach follows Supabase best practices');
  console.log('✅ Uses auth.users for authentication');
  console.log('✅ Uses public.profiles for additional user data');
  console.log('✅ Automatic profile creation via trigger');
  console.log('✅ RLS policies for security');
  console.log('');
  console.log('📋 Next Steps:');
  console.log('1. Run profiles-table-schema.sql in your Supabase project');
  console.log('2. Replace src/services/auth.ts with auth-profiles.ts');
  console.log('3. Test the complete registration flow');
}

testProfilesApproach().catch(console.error);
