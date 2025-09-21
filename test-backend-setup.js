#!/usr/bin/env node

/**
 * Backend Setup Test Script
 * Run this to verify your backend configuration is working
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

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

function checkEnvFile() {
  log('\n🔍 Checking environment configuration...', 'blue');
  
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    log('❌ .env file not found', 'red');
    log('   Please copy env.example to .env and fill in your values', 'yellow');
    return false;
  }
  
  const envContent = fs.readFileSync(envPath, 'utf8');
  const requiredVars = [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'N8N_WEBHOOK_URL',
    'OPENAI_API_KEY'
  ];
  
  let allPresent = true;
  requiredVars.forEach(varName => {
    if (!envContent.includes(varName) || envContent.includes(`${varName}=your_`)) {
      log(`❌ ${varName} not configured`, 'red');
      allPresent = false;
    } else {
      log(`✅ ${varName} configured`, 'green');
    }
  });
  
  return allPresent;
}

async function testSupabaseConnection() {
  log('\n🔍 Testing Supabase connection...', 'blue');
  
  try {
    const envPath = path.join(process.cwd(), '.env');
    const envContent = fs.readFileSync(envPath, 'utf8');
    
    const supabaseUrl = envContent.match(/VITE_SUPABASE_URL=(.+)/)?.[1];
    const supabaseKey = envContent.match(/VITE_SUPABASE_ANON_KEY=(.+)/)?.[1];
    
    if (!supabaseUrl || !supabaseKey) {
      log('❌ Supabase credentials not found in .env', 'red');
      return false;
    }
    
    // Test basic connection
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });
    
    if (response.ok) {
      log('✅ Supabase connection successful', 'green');
      return true;
    } else {
      log(`❌ Supabase connection failed: ${response.status}`, 'red');
      return false;
    }
  } catch (error) {
    log(`❌ Supabase connection error: ${error.message}`, 'red');
    return false;
  }
}

async function testN8NWebhook() {
  log('\n🔍 Testing N8N webhook...', 'blue');
  
  try {
    const envPath = path.join(process.cwd(), '.env');
    const envContent = fs.readFileSync(envPath, 'utf8');
    
    const webhookUrl = envContent.match(/N8N_WEBHOOK_URL=(.+)/)?.[1];
    
    if (!webhookUrl) {
      log('❌ N8N webhook URL not found in .env', 'red');
      return false;
    }
    
    // Test webhook with a simple payload
    const testPayload = {
      sessionId: 'test-session',
      messages: [{ sender: 'user', message: 'Test message' }],
      sessionData: { progress: 50 }
    };
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testPayload)
    });
    
    if (response.ok) {
      log('✅ N8N webhook accessible', 'green');
      return true;
    } else {
      log(`❌ N8N webhook failed: ${response.status}`, 'red');
      return false;
    }
  } catch (error) {
    log(`❌ N8N webhook error: ${error.message}`, 'red');
    return false;
  }
}

async function testOpenAI() {
  log('\n🔍 Testing OpenAI API...', 'blue');
  
  try {
    const envPath = path.join(process.cwd(), '.env');
    const envContent = fs.readFileSync(envPath, 'utf8');
    
    const apiKey = envContent.match(/OPENAI_API_KEY=(.+)/)?.[1];
    
    if (!apiKey) {
      log('❌ OpenAI API key not found in .env', 'red');
      return false;
    }
    
    // Test with a simple completion
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'Hello' }],
        max_tokens: 10
      })
    });
    
    if (response.ok) {
      log('✅ OpenAI API connection successful', 'green');
      return true;
    } else {
      const error = await response.json();
      log(`❌ OpenAI API failed: ${error.error?.message || response.status}`, 'red');
      return false;
    }
  } catch (error) {
    log(`❌ OpenAI API error: ${error.message}`, 'red');
    return false;
  }
}

async function runTests() {
  log('🚀 USECMO.AI Backend Setup Test', 'bold');
  log('================================', 'bold');
  
  const results = {
    env: checkEnvFile(),
    supabase: false,
    n8n: false,
    openai: false
  };
  
  if (results.env) {
    results.supabase = await testSupabaseConnection();
    results.n8n = await testN8NWebhook();
    results.openai = await testOpenAI();
  }
  
  // Summary
  log('\n📊 Test Results Summary', 'bold');
  log('=======================', 'bold');
  
  Object.entries(results).forEach(([test, passed]) => {
    const status = passed ? '✅ PASS' : '❌ FAIL';
    const color = passed ? 'green' : 'red';
    log(`${test.toUpperCase()}: ${status}`, color);
  });
  
  const allPassed = Object.values(results).every(Boolean);
  
  if (allPassed) {
    log('\n🎉 All tests passed! Your backend is ready to go!', 'green');
    log('   You can now run: npm run dev', 'blue');
  } else {
    log('\n⚠️  Some tests failed. Please check the setup guide:', 'yellow');
    log('   📖 BACKEND_SETUP_GUIDE.md', 'blue');
  }
}

// Run the tests
runTests().catch(console.error);
