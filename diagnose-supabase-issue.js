const { createClient } = require('@supabase/supabase-js');

// Current Supabase configuration
const supabaseUrl = 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNTU5NzMsImV4cCI6MjA3MzYzMTk3M30.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

console.log('🔍 DIAGNOSING SUPABASE CONNECTION ISSUE');
console.log('=====================================');
console.log('');

const supabase = createClient(supabaseUrl, supabaseKey);

async function diagnoseIssue() {
  console.log('1. Testing basic connection...');
  
  try {
    // Test 1: Basic connection with short timeout
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Connection timeout')), 3000)
    );
    
    const connectionPromise = supabase.from('strategy_tools').select('count').limit(1);
    const result = await Promise.race([connectionPromise, timeoutPromise]);
    
    console.log('✅ Basic connection works!');
    console.log('Result:', result);
    
  } catch (error) {
    console.log('❌ Basic connection failed:', error.message);
    
    if (error.message.includes('timeout')) {
      console.log('');
      console.log('🔧 POSSIBLE SOLUTIONS:');
      console.log('1. Check your internet connection');
      console.log('2. Try accessing https://weyqmsplesgbqsldkpjd.supabase.co in your browser');
      console.log('3. The project might be paused (check Supabase dashboard)');
      console.log('4. Try again in a few minutes (temporary server issue)');
      console.log('');
      console.log('💡 QUICK FIXES TO TRY:');
      console.log('- Restart your development server');
      console.log('- Clear browser cache');
      console.log('- Check if the project is active in Supabase dashboard');
    }
  }
  
  console.log('');
  console.log('2. Testing auth endpoint specifically...');
  
  try {
    const authTimeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Auth timeout')), 3000)
    );
    
    const authPromise = supabase.auth.getSession();
    const authResult = await Promise.race([authPromise, authTimeoutPromise]);
    
    console.log('✅ Auth endpoint works!');
    console.log('Auth result:', authResult);
    
  } catch (error) {
    console.log('❌ Auth endpoint failed:', error.message);
    console.log('');
    console.log('🔧 AUTH-SPECIFIC SOLUTIONS:');
    console.log('1. Check if Auth is enabled in your Supabase project');
    console.log('2. Verify the anon key is correct');
    console.log('3. Check if the project has been paused or deleted');
  }
}

diagnoseIssue();
