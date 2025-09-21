// Test script to verify RLS policies are working correctly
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

async function testRLSPoliciesFixed() {
  console.log('🧪 Testing Fixed RLS Policies...\n');

  try {
    // Test 1: Check if we can access tables without authentication (should fail)
    console.log('1️⃣ Testing unauthenticated access (should fail)...');
    
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*');
    
    if (profilesError) {
      console.log(`✅ Profiles access blocked (expected): ${profilesError.message}`);
    } else {
      console.log(`❌ Profiles access allowed (unexpected): ${profiles.length} profiles found`);
    }

    const { data: projects, error: projectsError } = await supabase
      .from('user_projects')
      .select('*');
    
    if (projectsError) {
      console.log(`✅ Projects access blocked (expected): ${projectsError.message}`);
    } else {
      console.log(`❌ Projects access allowed (unexpected): ${projects.length} projects found`);
    }

    // Test 2: Check current auth state
    console.log('\n2️⃣ Checking current auth state...');
    
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError) {
      console.log(`❌ User error: ${userError.message}`);
    } else if (user) {
      console.log(`✅ User authenticated: ${user.email} (${user.id})`);
      
      // Test 3: Try to access data with authenticated user
      console.log('\n3️⃣ Testing authenticated access...');
      
      const { data: userProfiles, error: userProfilesError } = await supabase
        .from('profiles')
        .select('*');
      
      if (userProfilesError) {
        console.log(`❌ User profiles error: ${userProfilesError.message}`);
      } else {
        console.log(`✅ User profiles accessible: ${userProfiles.length} profiles found`);
        userProfiles.forEach(profile => {
          console.log(`   - ${profile.full_name} (${profile.user_id})`);
        });
      }

      const { data: userProjects, error: userProjectsError } = await supabase
        .from('user_projects')
        .select('*');
      
      if (userProjectsError) {
        console.log(`❌ User projects error: ${userProjectsError.message}`);
      } else {
        console.log(`✅ User projects accessible: ${userProjects.length} projects found`);
        userProjects.forEach(project => {
          console.log(`   - ${project.project_name} (User: ${project.user_id})`);
        });
      }
    } else {
      console.log('❌ No user authenticated');
    }

    console.log('\n🎉 RLS policies test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testRLSPoliciesFixed();
