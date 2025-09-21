const { createClient } = require('@supabase/supabase-js');

// Current Supabase configuration
const supabaseUrl = 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNTU5NzMsImV4cCI6MjA3MzYzMTk3M30.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

console.log('🧪 TESTING USER CREATION PROCESS');
console.log('================================');
console.log('');

const supabase = createClient(supabaseUrl, supabaseKey);

async function testUserCreation() {
  console.log('1. Testing Supabase Auth signup...');
  
  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: 'test@example.com',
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
    
    if (authData.user) {
      console.log('');
      console.log('2. Testing custom users table insert...');
      
      const userData = {
        id: authData.user.id,
        email: 'test@example.com',
        name: 'Test User',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { error: dbError } = await supabase
        .from('users')
        .insert([userData]);

      if (dbError) {
        console.log('❌ Custom users table insert failed:', dbError.message);
        console.log('');
        console.log('🔧 SOLUTION: The users table needs to be created!');
        console.log('Run the database setup script to create the required tables.');
      } else {
        console.log('✅ Custom users table insert successful!');
      }
    }
    
  } catch (error) {
    console.log('❌ Unexpected error:', error.message);
  }
}

testUserCreation();
