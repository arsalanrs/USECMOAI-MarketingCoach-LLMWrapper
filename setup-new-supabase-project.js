#!/usr/bin/env node

/**
 * Setup Script for New Supabase Project
 * This script helps you set up the new simplified architecture
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up New Supabase Project for StrategyBot');
console.log('================================================\n');

// Your new Supabase credentials
const supabaseConfig = {
  url: 'https://qqlzfiskzjmehtmlkjnt.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNzg4NDUsImV4cCI6MjA3Mzg1NDg0NX0.xIWWCvTmpaG3e2r6vp0HfatwPF3h8l4D1hSnreBaMeE',
  serviceRoleKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHpmaXNremptZWh0bWxram50Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODI3ODg0NSwiZXhwIjoyMDczODU0ODQ1fQ.QNDeMGKAoM6NL0H2Ikj4uOKCEb09Et4r3MojCuC4BvQ'
};

// Step 1: Create .env.local file
console.log('📝 Step 1: Creating .env.local file...');
const envContent = `# Supabase Configuration
VITE_SUPABASE_URL=${supabaseConfig.url}
VITE_SUPABASE_ANON_KEY=${supabaseConfig.anonKey}

# Service Role Key (for server-side operations)
SUPABASE_SERVICE_ROLE_KEY=${supabaseConfig.serviceRoleKey}

# OpenAI Configuration (update with your actual key)
OPENAI_API_KEY=your-openai-api-key-here

# N8N Webhook URL (update with your actual N8N instance)
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/strategybot
`;

try {
  fs.writeFileSync('.env.local', envContent);
  console.log('✅ .env.local file created successfully!\n');
} catch (error) {
  console.log('❌ Error creating .env.local file:', error.message);
  console.log('Please create the file manually with the following content:\n');
  console.log(envContent);
  console.log('\n');
}

// Step 2: Test Supabase connection
console.log('🔗 Step 2: Testing Supabase connection...');
async function testSupabaseConnection() {
  try {
    const response = await fetch(`${supabaseConfig.url}/rest/v1/`, {
      headers: {
        'apikey': supabaseConfig.anonKey,
        'Authorization': `Bearer ${supabaseConfig.anonKey}`
      }
    });
    
    if (response.ok) {
      console.log('✅ Supabase connection successful!\n');
      return true;
    } else {
      console.log('❌ Supabase connection failed:', response.status, response.statusText);
      return false;
    }
  } catch (error) {
    console.log('❌ Supabase connection error:', error.message);
    return false;
  }
}

// Step 3: Instructions for database setup
console.log('📋 Step 3: Database Setup Instructions');
console.log('=====================================');
console.log('1. Go to your Supabase dashboard: https://supabase.com/dashboard');
console.log('2. Open your project: qqlzfiskzjmehtmlkjnt');
console.log('3. Go to SQL Editor');
console.log('4. Copy and paste the contents of new-supabase-schema.sql');
console.log('5. Click "Run" to execute the schema\n');

// Step 4: N8N Workflow setup
console.log('🔧 Step 4: N8N Workflow Setup');
console.log('=============================');
console.log('1. Import the new workflow: n8n-workflows/ai-agent-with-tool-knowledge.json');
console.log('2. Update Supabase credentials in the workflow:');
console.log(`   - URL: ${supabaseConfig.url}`);
console.log(`   - Service Role Key: ${supabaseConfig.serviceRoleKey}`);
console.log('3. Update OpenAI API key in the workflow');
console.log('4. Activate the workflow\n');

// Step 5: Test the system
console.log('🧪 Step 5: Testing the New Architecture');
console.log('======================================');
console.log('After completing the above steps, test with:');
console.log('1. Start your development server: npm run dev');
console.log('2. Open http://localhost:3000');
console.log('3. Try creating an account and starting a conversation');
console.log('4. Check that tools display without loading delays\n');

// Run the connection test
testSupabaseConnection().then(success => {
  if (success) {
    console.log('🎉 Setup instructions completed!');
    console.log('Follow the steps above to complete your new architecture setup.');
  } else {
    console.log('⚠️  Please check your Supabase credentials and try again.');
  }
});

console.log('\n📚 For detailed instructions, see: NEW_ARCHITECTURE_SETUP_GUIDE.md');
