// Test script to check frontend authentication
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testFrontendAuth() {
  console.log('🧪 Testing Frontend Authentication...\n');

  try {
    // Test 1: Check current auth state
    console.log('1️⃣ Checking current auth state...');
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      console.log(`❌ User error: ${userError.message}`);
    } else if (user) {
      console.log(`✅ User authenticated: ${user.email} (${user.id})`);
    } else {
      console.log('❌ No user authenticated');
    }

    // Test 2: Try to access profiles table
    console.log('\n2️⃣ Testing profiles table access...');
    
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*');
    
    if (profilesError) {
      console.log(`❌ Profiles error: ${profilesError.message}`);
    } else {
      console.log(`✅ Profiles accessible: ${profiles.length} profiles found`);
      profiles.forEach(profile => {
        console.log(`   - ${profile.full_name} (${profile.user_id})`);
      });
    }

    // Test 3: Try to access user_projects table
    console.log('\n3️⃣ Testing user_projects table access...');
    
    const { data: projects, error: projectsError } = await supabase
      .from('user_projects')
      .select('*');
    
    if (projectsError) {
      console.log(`❌ Projects error: ${projectsError.message}`);
    } else {
      console.log(`✅ Projects accessible: ${projects.length} projects found`);
      projects.forEach(project => {
        console.log(`   - ${project.project_name} (User: ${project.user_id})`);
      });
    }

    console.log('\n🎉 Frontend auth test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testFrontendAuth();
