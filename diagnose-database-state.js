#!/usr/bin/env node

/**
 * Diagnose Database State
 * This script checks the current state of your database to understand the issue
 */

const supabaseUrl = 'https://htutxkjczmvoqjvnyipz.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0dXR4a2pjem12b3Fqdm55aXB6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1Nzk0NDY2NywiZXhwIjoyMDczNTIwNjY3fQ.S-fYrRo5SQs1Xj462VEbxKvCk7aCwy-RYc4bm4Q5k8w';

async function diagnoseDatabaseState() {
  console.log('🔍 Diagnosing Database State...');
  console.log('===============================\n');

  // Check 1: List all tables in public schema
  console.log('📋 Check 1: List All Tables in Public Schema');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/get_tables`, {
      method: 'POST',
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({})
    });

    if (response.ok) {
      const tables = await response.json();
      console.log('Tables in public schema:', tables);
    } else {
      console.log('Could not fetch tables list');
    }
  } catch (error) {
    console.log('Error fetching tables:', error.message);
  }

  // Check 2: Try to access profiles table directly
  console.log('\n📋 Check 2: Check Profiles Table Access');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/profiles?select=*&limit=1`, {
      method: 'GET',
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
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

  // Check 3: Check if there's a users table
  console.log('\n📋 Check 3: Check Users Table');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/users?select=*&limit=1`, {
      method: 'GET',
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Users table response status:', response.status);
    
    if (response.ok) {
      const users = await response.json();
      console.log(`✅ Users table exists with ${users.length} records`);
    } else {
      const error = await response.text();
      console.log('❌ Users table error:', error);
    }
  } catch (error) {
    console.log('❌ Users table error:', error.message);
  }

  // Check 4: Check auth.users
  console.log('\n📋 Check 4: Check Auth Users');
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
      console.log(`✅ Auth users table exists with ${users.users ? users.users.length : 0} users`);
    } else {
      const error = await response.text();
      console.log('❌ Auth users error:', error);
    }
  } catch (error) {
    console.log('❌ Auth users error:', error.message);
  }

  // Check 5: Check other tables
  console.log('\n📋 Check 5: Check Other Tables');
  const tables = ['user_projects', 'strategy_sessions', 'strategy_messages', 'session_exports'];
  
  for (const table of tables) {
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/${table}?select=*&limit=1`, {
        method: 'GET',
        headers: {
          'apikey': supabaseServiceKey,
          'Authorization': `Bearer ${supabaseServiceKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log(`${table} table:`, response.status === 200 ? '✅ Exists' : `❌ Error (${response.status})`);
    } catch (error) {
      console.log(`${table} table: ❌ Error - ${error.message}`);
    }
  }

  console.log('\n🎯 Database State Diagnosis Complete!');
  console.log('=====================================');
  console.log('This will help us understand what tables exist and what might be causing the error.');
}

diagnoseDatabaseState().catch(console.error);
