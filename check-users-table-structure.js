#!/usr/bin/env node

/**
 * Check Users Table Structure
 * This script checks the actual structure of the users table
 */

const supabaseUrl = 'https://qqlzfiskzjmehtmlkjnt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE';

async function checkUsersTableStructure() {
  console.log('🔍 Checking Users Table Structure...');
  console.log('====================================\n');

  // Test 1: Try to get table schema info
  console.log('📋 Test 1: Getting table schema...');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/users?select=*&limit=0`, {
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
  } catch (error) {
    console.log('Error:', error.message);
  }

  // Test 2: Try to insert with proper UUID
  console.log('\n📋 Test 2: Trying to insert with proper UUID...');
  try {
    // Generate a proper UUID
    const crypto = require('crypto');
    const testUserId = crypto.randomUUID();
    
    const testUser = {
      id: testUserId,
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
      console.log('✅ User insertion successful with UUID!');
      
      // Clean up
      await fetch(`${supabaseUrl}/rest/v1/users?id=eq.${testUserId}`, {
        method: 'DELETE',
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
    } else {
      console.log('❌ User insertion still failed');
    }
  } catch (error) {
    console.log('Error:', error.message);
  }

  // Test 3: Try without id field (let database generate it)
  console.log('\n📋 Test 3: Trying without id field...');
  try {
    const testUser = {
      email: 'test2@example.com',
      name: 'Test User 2',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('Test user data (no id):', testUser);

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
      console.log('✅ User insertion successful without id!');
    } else {
      console.log('❌ User insertion failed without id');
    }
  } catch (error) {
    console.log('Error:', error.message);
  }

  console.log('\n🔧 Diagnosis:');
  console.log('=============');
  console.log('The issue is likely that the users table expects:');
  console.log('1. A proper UUID format for the id field');
  console.log('2. Or the id field should be auto-generated');
  console.log('3. Or there might be missing required fields like password_hash');
}

checkUsersTableStructure().catch(console.error);
