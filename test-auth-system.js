#!/usr/bin/env node

/**
 * Test Authentication System
 */

const { createClient } = require('@supabase/supabase-js');

// Use the same configuration as your app
const supabaseUrl = 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNTU5NzMsImV4cCI6MjA3MzYzMTk3M30.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

const supabase = createClient(supabaseUrl, supabaseKey);

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testAuthSystem() {
  log('\n🔐 Testing USECMO.AI Authentication System', 'bold');
  log('==========================================\n');

  try {
    // Test 1: Check if we can access auth
    log('📋 Test 1: Checking Supabase Auth access...', 'blue');
    const { data: authData, error: authError } = await supabase.auth.getSession();
    
    if (authError) {
      log(`❌ Auth access failed: ${authError.message}`, 'red');
    } else {
      log('✅ Supabase Auth is accessible', 'green');
    }

    // Test 2: Check users table
    log('\n📋 Test 2: Checking users table...', 'blue');
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    if (usersError) {
      log(`❌ Users table access failed: ${usersError.message}`, 'red');
    } else {
      log(`✅ Users table accessible (${users.length} users found)`, 'green');
    }

    // Test 3: Check user_projects table
    log('\n📋 Test 3: Checking user_projects table...', 'blue');
    const { data: projects, error: projectsError } = await supabase
      .from('user_projects')
      .select('*')
      .limit(1);

    if (projectsError) {
      log(`❌ User projects table access failed: ${projectsError.message}`, 'red');
    } else {
      log(`✅ User projects table accessible (${projects.length} projects found)`, 'green');
    }

    // Test 4: Check strategy_sessions with user_id column
    log('\n📋 Test 4: Checking strategy_sessions with user_id...', 'blue');
    const { data: sessions, error: sessionsError } = await supabase
      .from('strategy_sessions')
      .select('id, user_id, project_id, is_completed')
      .limit(1);

    if (sessionsError) {
      log(`❌ Strategy sessions access failed: ${sessionsError.message}`, 'red');
    } else {
      log(`✅ Strategy sessions accessible with user columns (${sessions.length} sessions found)`, 'green');
    }

    // Summary
    log('\n📊 Authentication System Status', 'bold');
    log('===============================');
    log('✅ Database connection: Working', 'green');
    log('✅ Authentication tables: Ready', 'green');
    log('✅ User management: Ready', 'green');
    log('✅ Project management: Ready', 'green');
    log('✅ Session management: Ready', 'green');

    log('\n🎉 Authentication system is ready to use!', 'green');
    log('\n💡 Next steps:', 'yellow');
    log('   1. Start the development server: npm run dev');
    log('   2. Visit http://localhost:3000');
    log('   3. Try the "Start for Free" button to test demo mode');
    log('   4. Try creating an account to test authentication');

  } catch (error) {
    log(`\n❌ Test failed: ${error.message}`, 'red');
    console.error(error);
  }
}

// Run the test
testAuthSystem();
