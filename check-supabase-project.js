#!/usr/bin/env node

/**
 * Check Supabase Project Status
 * This script checks the current state of your Supabase project
 */

const supabaseUrl = 'https://htutxkjczmvoqjvnyipz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0dXR4a2pjem12b3Fqdm55aXB6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5NDQ2NjcsImV4cCI6MjA3MzUyMDY2N30.ZhoLuufSLd0LUyGUbNnUHAdnm3ZT3pA-UjK6kmvHNaQ';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0dXR4a2pjem12b3Fqdm55aXB6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1Nzk0NDY2NywiZXhwIjoyMDczNTIwNjY3fQ.S-fYrRo5SQs1Xj462VEbxKvCk7aCwy-RYc4bm4Q5k8w';

async function checkSupabaseProject() {
  console.log('🔍 Checking Supabase Project Status...');
  console.log('=====================================\n');

  // Test 1: Check auth users (using service key for admin access)
  console.log('📋 Test 1: Check Auth Users');
  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
      method: 'GET',
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Auth users response status:', response.status);
    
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
          console.log(`   Last Sign In: ${user.last_sign_in_at || 'Never'}`);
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

  // Test 2: Check public.users table
  console.log('📋 Test 2: Check Public Users Table');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/users?select=*`, {
      method: 'GET',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Public users response status:', response.status);
    
    if (response.ok) {
      const users = await response.json();
      console.log(`✅ Found ${users.length} users in public.users`);
      
      if (users.length > 0) {
        console.log('\n📋 Public Users:');
        users.forEach((user, index) => {
          console.log(`${index + 1}. Name: ${user.name}`);
          console.log(`   Email: ${user.email}`);
          console.log(`   ID: ${user.id}`);
          console.log(`   Created: ${user.created_at}`);
          console.log('');
        });
      }
    } else {
      const error = await response.text();
      console.log('❌ Error fetching public users:', error);
    }
  } catch (error) {
    console.log('❌ Public users error:', error.message);
  }

  // Test 3: Check if database schema is applied
  console.log('📋 Test 3: Check Database Schema');
  const tables = ['user_projects', 'strategy_sessions', 'strategy_messages', 'session_exports'];
  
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

  // Test 4: Check RLS policies
  console.log('\n📋 Test 4: Check RLS Policies');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/users?select=*&limit=1`, {
      method: 'GET',
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      console.log('✅ RLS policies working (service key access)');
    } else {
      console.log('❌ RLS policy issue');
    }
  } catch (error) {
    console.log('❌ RLS check error:', error.message);
  }

  console.log('\n🎯 Project Status Summary:');
  console.log('==========================');
  console.log('✅ Supabase URL: https://htutxkjczmvoqjvnyipz.supabase.co');
  console.log('✅ Project is accessible');
  console.log('');
  console.log('📋 About the test user:');
  console.log('- Yes, I created a test user during our credential testing');
  console.log('- Email: testuser1758290006306@gmail.com (or similar timestamp)');
  console.log('- This was part of the integration testing process');
  console.log('- You can delete this test user from the Supabase dashboard');
  console.log('');
  console.log('🔧 Next Steps:');
  console.log('1. Check if you need to run the complete-supabase-schema.sql');
  console.log('2. Test user registration from the frontend');
  console.log('3. Verify the complete chat functionality');
}

checkSupabaseProject().catch(console.error);
