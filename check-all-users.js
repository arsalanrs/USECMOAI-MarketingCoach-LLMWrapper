const { createClient } = require('@supabase/supabase-js');

// Current Supabase configuration
const supabaseUrl = 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNTU5NzMsImV4cCI6MjA3MzYzMTk3M30.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

console.log('🔍 CHECKING ALL USERS IN DATABASE');
console.log('=================================');
console.log('');

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkAllUsers() {
  try {
    console.log('Getting all users...');
    
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (usersError) {
      console.log('❌ Error getting users:', usersError.message);
      return;
    }
    
    console.log(`✅ Found ${users.length} users:`);
    console.log('');
    
    users.forEach((user, index) => {
      const createdDate = new Date(user.created_at).toLocaleString();
      console.log(`${index + 1}. Name: ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Created: ${createdDate}`);
      console.log('');
    });
    
    // Also check Supabase Auth users
    console.log('🔍 Checking Supabase Auth users...');
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
    
    if (authError) {
      console.log('❌ Error getting auth users:', authError.message);
    } else {
      console.log(`✅ Found ${authUsers.users.length} auth users:`);
      authUsers.users.forEach((user, index) => {
        const createdDate = new Date(user.created_at).toLocaleString();
        console.log(`${index + 1}. Email: ${user.email}`);
        console.log(`   ID: ${user.id}`);
        console.log(`   Created: ${createdDate}`);
        console.log('');
      });
    }
    
  } catch (error) {
    console.log('❌ Unexpected error:', error.message);
  }
}

checkAllUsers();
