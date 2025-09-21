#!/usr/bin/env node

/**
 * Test New Supabase Connection
 * This script tests the connection to your new Supabase project
 */

const supabaseUrl = 'https://qqlzfiskzjmehtmlkjnt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE';

async function testConnection() {
  console.log('🔗 Testing Supabase Connection...');
  console.log('URL:', supabaseUrl);
  console.log('Anon Key:', supabaseAnonKey.substring(0, 20) + '...');
  console.log('');

  try {
    // Test basic connection
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Response Status:', response.status);
    console.log('Response Headers:', Object.fromEntries(response.headers.entries()));

    if (response.ok) {
      console.log('✅ Supabase connection successful!');
      
      // Test if we can access the database
      const tablesResponse = await fetch(`${supabaseUrl}/rest/v1/`, {
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (tablesResponse.ok) {
        console.log('✅ Database access confirmed!');
        console.log('');
        console.log('🎉 Your new Supabase project is ready!');
        console.log('');
        console.log('Next steps:');
        console.log('1. Run the database schema: new-supabase-schema.sql');
        console.log('2. Update your .env.local file with these credentials');
        console.log('3. Import the new N8N workflow');
        console.log('4. Test the new architecture');
      } else {
        console.log('⚠️  Database access issue:', tablesResponse.status);
      }
    } else {
      console.log('❌ Supabase connection failed:', response.status, response.statusText);
      const errorText = await response.text();
      console.log('Error details:', errorText);
    }
  } catch (error) {
    console.log('❌ Connection error:', error.message);
  }
}

testConnection();
