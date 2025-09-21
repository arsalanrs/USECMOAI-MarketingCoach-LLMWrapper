// Test script to check projects fetching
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

async function testProjectsFetch() {
  console.log('🧪 Testing Projects Fetch...\n');

  try {
    // Test 1: Check if we can access user_projects table
    console.log('1️⃣ Testing user_projects table access...');
    
    const { data: projects, error: projectsError } = await supabase
      .from('user_projects')
      .select('*');
    
    if (projectsError) {
      console.log(`❌ Projects error: ${projectsError.message}`);
    } else {
      console.log(`✅ Found ${projects.length} projects:`);
      projects.forEach(project => {
        console.log(`   - ${project.project_name} (User: ${project.user_id})`);
      });
    }

    // Test 2: Check if we can access profiles table
    console.log('\n2️⃣ Testing profiles table access...');
    
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*');
    
    if (profilesError) {
      console.log(`❌ Profiles error: ${profilesError.message}`);
    } else {
      console.log(`✅ Found ${profiles.length} profiles:`);
      profiles.forEach(profile => {
        console.log(`   - ${profile.full_name} (${profile.user_id})`);
      });
    }

    // Test 3: Try to simulate the exact query that the frontend is making
    console.log('\n3️⃣ Testing specific user query...');
    
    // Get the user ID from profiles
    const { data: userProfile, error: userError } = await supabase
      .from('profiles')
      .select('user_id')
      .single();
    
    if (userError) {
      console.log(`❌ User profile error: ${userError.message}`);
    } else {
      console.log(`✅ Found user: ${userProfile.user_id}`);
      
      // Try to fetch projects for this user
      const { data: userProjects, error: userProjectsError } = await supabase
        .from('user_projects')
        .select('*')
        .eq('user_id', userProfile.user_id);
      
      if (userProjectsError) {
        console.log(`❌ User projects error: ${userProjectsError.message}`);
      } else {
        console.log(`✅ Found ${userProjects.length} projects for user:`);
        userProjects.forEach(project => {
          console.log(`   - ${project.project_name}`);
        });
      }
    }

    console.log('\n🎉 Projects fetch test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testProjectsFetch();
