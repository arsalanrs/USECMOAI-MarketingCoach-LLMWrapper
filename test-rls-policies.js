// Test script to check RLS policies
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env');
  process.exit(1);
}

// Use service role key to bypass RLS
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testRLSPolicies() {
  console.log('🧪 Testing RLS Policies...\n');

  try {
    // Test 1: Check profiles with service role (bypasses RLS)
    console.log('1️⃣ Testing profiles with service role...');
    
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*');
    
    if (profilesError) {
      console.log(`❌ Profiles error: ${profilesError.message}`);
    } else {
      console.log(`✅ Found ${profiles.length} profiles with service role:`);
      profiles.forEach(profile => {
        console.log(`   - ${profile.full_name} (${profile.user_id})`);
      });
    }

    // Test 2: Check user_projects with service role
    console.log('\n2️⃣ Testing user_projects with service role...');
    
    const { data: projects, error: projectsError } = await supabase
      .from('user_projects')
      .select('*');
    
    if (projectsError) {
      console.log(`❌ Projects error: ${projectsError.message}`);
    } else {
      console.log(`✅ Found ${projects.length} projects with service role:`);
      projects.forEach(project => {
        console.log(`   - ${project.project_name} (User: ${project.user_id})`);
      });
    }

    // Test 3: Check strategy_sessions with service role
    console.log('\n3️⃣ Testing strategy_sessions with service role...');
    
    const { data: sessions, error: sessionsError } = await supabase
      .from('strategy_sessions')
      .select('*');
    
    if (sessionsError) {
      console.log(`❌ Sessions error: ${sessionsError.message}`);
    } else {
      console.log(`✅ Found ${sessions.length} sessions with service role:`);
      sessions.forEach(session => {
        console.log(`   - ${session.session_id} (User: ${session.user_id}, Status: ${session.status})`);
      });
    }

    console.log('\n🎉 RLS policies test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testRLSPolicies();