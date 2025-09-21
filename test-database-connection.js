#!/usr/bin/env node

/**
 * Test database connection using your existing app configuration
 */

// Import your existing Supabase configuration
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

async function testDatabase() {
  log('🔍 Testing USECMO.AI Database Connection', 'bold');
  log('========================================', 'bold');
  
  const tables = [
    'strategy_tools',
    'tool_steps', 
    'strategy_sessions',
    'session_messages',
    'session_exports',
    'users',
    'user_projects'
  ];
  
  log('\n📊 Checking database tables...', 'blue');
  
  let existingTables = [];
  let missingTables = [];
  
  for (const table of tables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (error) {
        if (error.code === 'PGRST116') {
          log(`❌ ${table} - TABLE DOES NOT EXIST`, 'red');
          missingTables.push(table);
        } else {
          log(`⚠️  ${table} - ERROR: ${error.message}`, 'yellow');
        }
      } else {
        log(`✅ ${table} - EXISTS (${data.length} rows checked)`, 'green');
        existingTables.push(table);
      }
    } catch (error) {
      log(`❌ ${table} - CONNECTION ERROR: ${error.message}`, 'red');
      missingTables.push(table);
    }
  }
  
  // Check strategy_sessions columns if it exists
  if (existingTables.includes('strategy_sessions')) {
    log('\n🔍 Checking strategy_sessions columns...', 'blue');
    
    try {
      const { data, error } = await supabase
        .from('strategy_sessions')
        .select('*')
        .limit(1);
      
      if (!error && data.length > 0) {
        const columns = Object.keys(data[0]);
        
        const requiredColumns = ['user_id', 'project_id', 'is_completed', 'completion_summary', 'final_output'];
        const missingColumns = requiredColumns.filter(col => !columns.includes(col));
        
        if (missingColumns.length === 0) {
          log('✅ All required columns exist in strategy_sessions', 'green');
        } else {
          log(`⚠️  Missing columns in strategy_sessions: ${missingColumns.join(', ')}`, 'yellow');
          log('   Run create_missing_tables.sql to add these columns', 'yellow');
        }
      } else {
        log('⚠️  strategy_sessions table is empty, cannot check columns', 'yellow');
      }
    } catch (error) {
      log(`❌ Error checking strategy_sessions columns: ${error.message}`, 'red');
    }
  }
  
  // Summary
  log('\n📋 Database Status Summary', 'bold');
  log('==========================', 'bold');
  
  log(`✅ Existing tables: ${existingTables.length}/${tables.length}`, 'green');
  if (existingTables.length > 0) {
    log(`   Tables: ${existingTables.join(', ')}`, 'blue');
  }
  
  if (missingTables.length > 0) {
    log(`❌ Missing tables: ${missingTables.length}`, 'red');
    log(`   Tables: ${missingTables.join(', ')}`, 'red');
  }
  
  // Recommendations
  log('\n💡 Recommendations:', 'bold');
  
  if (missingTables.length === 0) {
    log('🎉 All tables exist! Your database is ready.', 'green');
  } else if (missingTables.includes('users') || missingTables.includes('user_projects')) {
    log('⚠️  You need to create the authentication tables.', 'yellow');
    log('   Run create_missing_tables.sql in Supabase SQL Editor', 'blue');
  } else {
    log('⚠️  Some tables are missing. Check your database setup.', 'yellow');
  }
  
  // Test basic functionality
  if (existingTables.includes('strategy_sessions')) {
    log('\n🧪 Testing basic functionality...', 'blue');
    
    try {
      // Test creating a session
      const { data: sessionData, error: sessionError } = await supabase
        .from('strategy_sessions')
        .insert([{
          session_name: 'Test Session',
          status: 'active',
          progress_percentage: 0
        }])
        .select()
        .single();
      
      if (sessionError) {
        log(`❌ Cannot create sessions: ${sessionError.message}`, 'red');
      } else {
        log('✅ Can create new sessions', 'green');
        
        // Clean up test session
        await supabase
          .from('strategy_sessions')
          .delete()
          .eq('id', sessionData.id);
      }
    } catch (error) {
      log(`❌ Session creation test failed: ${error.message}`, 'red');
    }
  }
}

// Run the test
testDatabase().catch(console.error);
