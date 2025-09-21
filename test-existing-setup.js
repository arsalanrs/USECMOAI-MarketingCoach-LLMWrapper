#!/usr/bin/env node

/**
 * Test script for existing USECMO.AI database setup
 * This verifies your current database and shows what needs to be updated
 */

const https = require('https');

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

async function testExistingDatabase() {
  log('🔍 Testing Existing USECMO.AI Database Setup', 'bold');
  log('============================================', 'bold');
  
  const supabaseUrl = 'https://bhvbmwdsityamxnatrxl.supabase.co';
  const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJodmJtd2RzaXR5YW14bmF0cnhsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NDUwMDQsImV4cCI6MjA3MzQyMTAwNH0.cUcDEeLndxu4t25I066prXWVB9DU8ZZMhpWdXr5UDXs';
  
  const tables = [
    'strategy_tools',
    'tool_steps', 
    'strategy_sessions',
    'session_messages',
    'session_exports',
    'users',
    'user_projects'
  ];
  
  log('\n📊 Checking existing tables...', 'blue');
  
  let existingTables = [];
  let missingTables = [];
  
  for (const table of tables) {
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/${table}?select=*&limit=1`, {
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`
        }
      });
      
      if (response.ok) {
        log(`✅ ${table} - EXISTS`, 'green');
        existingTables.push(table);
      } else {
        log(`❌ ${table} - MISSING`, 'red');
        missingTables.push(table);
      }
    } catch (error) {
      log(`❌ ${table} - ERROR: ${error.message}`, 'red');
      missingTables.push(table);
    }
  }
  
  // Check strategy_sessions columns
  log('\n🔍 Checking strategy_sessions columns...', 'blue');
  
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/strategy_sessions?select=*&limit=1`, {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data.length > 0) {
        const columns = Object.keys(data[0]);
        
        const requiredColumns = ['user_id', 'project_id', 'is_completed', 'completion_summary', 'final_output'];
        const missingColumns = requiredColumns.filter(col => !columns.includes(col));
        
        if (missingColumns.length === 0) {
          log('✅ All required columns exist in strategy_sessions', 'green');
        } else {
          log(`⚠️  Missing columns in strategy_sessions: ${missingColumns.join(', ')}`, 'yellow');
          log('   Run update_existing_database.sql to add these columns', 'yellow');
        }
      } else {
        log('⚠️  strategy_sessions table is empty, cannot check columns', 'yellow');
      }
    }
  } catch (error) {
    log(`❌ Error checking strategy_sessions: ${error.message}`, 'red');
  }
  
  // Summary
  log('\n📋 Summary', 'bold');
  log('==========', 'bold');
  
  log(`✅ Existing tables: ${existingTables.length}/${tables.length}`, 'green');
  if (missingTables.length > 0) {
    log(`❌ Missing tables: ${missingTables.join(', ')}`, 'red');
  }
  
  if (existingTables.includes('users') && existingTables.includes('user_projects')) {
    log('\n🎉 Great! You already have the core authentication tables!', 'green');
    log('   You just need to run the update script to add the missing columns.', 'blue');
  } else {
    log('\n⚠️  You need to create the missing tables first.', 'yellow');
    log('   Run the full database_schema.sql script.', 'blue');
  }
  
  log('\n📖 Next Steps:', 'bold');
  log('1. Run update_existing_database.sql in Supabase SQL Editor', 'blue');
  log('2. Add your service role key to .env file', 'blue');
  log('3. Test the authentication system', 'blue');
  log('4. Set up N8N workflow (optional)', 'blue');
}

// Run the test
testExistingDatabase().catch(console.error);
