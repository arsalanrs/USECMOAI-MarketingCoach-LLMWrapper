const { createClient } = require('@supabase/supabase-js');

// Current Supabase configuration
const supabaseUrl = 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNTU5NzMsImV4cCI6MjA3MzYzMTk3M30.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

console.log('🧪 TESTING REAL USER CREATION');
console.log('=============================');
console.log('');

const supabase = createClient(supabaseUrl, supabaseKey);

async function testRealUserCreation() {
  console.log('1. Checking if users table exists...');
  
  try {
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (error) {
      console.log('❌ Users table does not exist:', error.message);
      console.log('');
      console.log('🔧 SOLUTION: Create the users table first!');
      console.log('Run this SQL in your Supabase SQL Editor:');
      console.log('');
      console.log('CREATE TABLE users (');
      console.log('  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,');
      console.log('  email VARCHAR(255) UNIQUE NOT NULL,');
      console.log('  password_hash VARCHAR(255) NOT NULL,');
      console.log('  name VARCHAR(255) NOT NULL,');
      console.log('  created_at TIMESTAMP DEFAULT NOW(),');
      console.log('  updated_at TIMESTAMP DEFAULT NOW()');
      console.log(');');
      console.log('');
      return;
    }
    
    console.log('✅ Users table exists!');
    console.log('Current user count:', data[0]?.count || 0);
    
  } catch (error) {
    console.log('❌ Error checking users table:', error.message);
  }
  
  console.log('');
  console.log('2. Testing auth signup with real email...');
  
  try {
    const testEmail = `testuser${Date.now()}@gmail.com`;
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: testEmail,
      password: 'testpassword123',
      options: {
        data: {
          name: 'Test User',
        },
      },
    });

    if (authError) {
      console.log('❌ Auth signup failed:', authError.message);
      return;
    }

    console.log('✅ Auth signup successful!');
    console.log('User ID:', authData.user?.id);
    console.log('Email:', authData.user?.email);
    
  } catch (error) {
    console.log('❌ Unexpected error:', error.message);
  }
}

testRealUserCreation();
