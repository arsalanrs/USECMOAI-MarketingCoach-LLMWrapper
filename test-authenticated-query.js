// Test script to check authenticated queries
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

async function testAuthenticatedQuery() {
  console.log('🧪 Testing Authenticated Query...\n');

  try {
    // First, let's try to sign in with the user credentials
    console.log('1️⃣ Attempting to sign in...');
    
    // You'll need to provide the actual password here
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'arsalanr839@gmail.com',
      password: 'your_password_here' // Replace with actual password
    });

    if (authError) {
      console.log(`❌ Auth error: ${authError.message}`);
      console.log('⚠️ Cannot test authenticated queries without proper login');
      return;
    }

    if (authData.user) {
      console.log(`✅ Signed in successfully: ${authData.user.email} (${authData.user.id})`);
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

    console.log('\n🎉 Authenticated query test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testAuthenticatedQuery();
