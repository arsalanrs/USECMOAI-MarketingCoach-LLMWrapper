// Test script to check existing users
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testExistingUsers() {
  console.log('🧪 Checking Existing Users...\n');

  try {
    // Check profiles table
    console.log('1️⃣ Checking profiles table...');
    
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

    // Check user_projects table
    console.log('\n2️⃣ Checking user_projects table...');
    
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

    // Check strategy_sessions table
    console.log('\n3️⃣ Checking strategy_sessions table...');
    
    const { data: sessions, error: sessionsError } = await supabase
      .from('strategy_sessions')
      .select('*');
    
    if (sessionsError) {
      console.log(`❌ Sessions error: ${sessionsError.message}`);
    } else {
      console.log(`✅ Found ${sessions.length} sessions:`);
      sessions.forEach(session => {
        console.log(`   - ${session.session_id} (User: ${session.user_id}, Status: ${session.status})`);
      });
    }

    console.log('\n🎉 User check completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testExistingUsers();
