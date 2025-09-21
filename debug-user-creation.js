#!/usr/bin/env node

/**
 * Debug User Creation Issue
 * This script tests user creation in the new Supabase project
 */

const supabaseUrl = 'https://qqlzfiskzjmehtmlkjnt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE';

async function debugUserCreation() {
  console.log('🔍 Debugging User Creation Issue...');
  console.log('=====================================\n');

  // Test 1: Check users table structure
  console.log('📋 Test 1: Checking users table structure...');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/users?select=*&limit=1`, {
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Response status:', response.status);
    const data = await response.text();
    console.log('Response data:', data);
  } catch (error) {
    console.log('Error:', error.message);
  }

  // Test 2: Try to insert a test user
  console.log('\n📋 Test 2: Trying to insert a test user...');
  try {
    const testUser = {
      id: 'test-user-' + Date.now(),
      email: 'test@example.com',
      name: 'Test User',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('Test user data:', testUser);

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

    console.log('Insert response status:', response.status);
    const responseText = await response.text();
    console.log('Insert response:', responseText);

    if (response.ok) {
      console.log('✅ User insertion successful!');
      
      // Clean up
      await fetch(`${supabaseUrl}/rest/v1/users?id=eq.${testUser.id}`, {
        method: 'DELETE',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
    } else {
      console.log('❌ User insertion failed');
    }
  } catch (error) {
    console.log('Error:', error.message);
  }

  // Test 3: Check RLS policies
  console.log('\n📋 Test 3: Checking RLS policies...');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/get_table_info`, {
      method: 'POST',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ table_name: 'users' })
    });

    console.log('RLS check status:', response.status);
    const rlsData = await response.text();
    console.log('RLS data:', rlsData);
  } catch (error) {
    console.log('RLS check error:', error.message);
  }

  // Test 4: Check if we can read existing users
  console.log('\n📋 Test 4: Checking if we can read existing users...');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/users?select=id,email,name&limit=5`, {
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Read users status:', response.status);
    const usersData = await response.text();
    console.log('Existing users:', usersData);
  } catch (error) {
    console.log('Read users error:', error.message);
  }

  console.log('\n🔧 Possible Solutions:');
  console.log('=====================');
  console.log('1. Check if users table has the correct columns');
  console.log('2. Verify RLS policies allow INSERT operations');
  console.log('3. Check if password_hash column is required');
  console.log('4. Verify the table structure matches the schema');
}

debugUserCreation().catch(console.error);
