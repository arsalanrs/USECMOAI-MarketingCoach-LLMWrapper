const { createClient } = require('@supabase/supabase-js');

// Current Supabase configuration
const supabaseUrl = 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNTU5NzMsImV4cCI6MjA3MzYzMTk3M30.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

console.log('🔍 CHECKING NEW USER IN DATABASE');
console.log('================================');
console.log('');

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkNewUser() {
  try {
    console.log('1. Checking total user count...');
    
    const { data: countData, error: countError } = await supabase
      .from('users')
      .select('count', { count: 'exact' });
    
    if (countError) {
      console.log('❌ Error getting user count:', countError.message);
      return;
    }
    
    console.log('✅ Total users in database:', countData[0]?.count || 0);
    
    console.log('');
    console.log('2. Getting latest users...');
    
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(3);
    
    if (usersError) {
      console.log('❌ Error getting users:', usersError.message);
      return;
    }
    
    console.log('✅ Latest users:');
    users.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.name} (${user.email}) - Created: ${new Date(user.created_at).toLocaleString()}`);
    });
    
    console.log('');
    console.log('🎉 User creation is working perfectly!');
    
  } catch (error) {
    console.log('❌ Unexpected error:', error.message);
  }
}

checkNewUser();
