const { createClient } = require('@supabase/supabase-js');

// Test the current Supabase connection
const supabaseUrl = 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNTU5NzMsImV4cCI6MjA3MzYzMTk3M30.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

console.log('Testing Supabase connection...');
console.log('URL:', supabaseUrl);

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  try {
    console.log('Testing auth signup...');
    
    // Test with a timeout
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Connection timeout after 5 seconds')), 5000)
    );
    
    const authPromise = supabase.auth.signUp({
      email: 'test@example.com',
      password: 'testpassword123'
    });
    
    const result = await Promise.race([authPromise, timeoutPromise);
    console.log('✅ Connection successful!');
    console.log('Result:', result);
    
  } catch (error) {
    console.log('❌ Connection failed:');
    console.log('Error:', error.message);
    
    if (error.message.includes('timeout')) {
      console.log('\n🔧 SOLUTION: The Supabase project is not responding.');
      console.log('You need to create a new Supabase project.');
      console.log('\nSteps:');
      console.log('1. Go to https://supabase.com');
      console.log('2. Create a new project');
      console.log('3. Get the new URL and API key');
      console.log('4. Update your env.local file');
    }
  }
}

testConnection();
