#!/usr/bin/env node

/**
 * Backend Setup Helper Script
 * This script helps you set up the backend step by step
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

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

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function setupEnvironment() {
  log('🚀 USECMO.AI Backend Setup Helper', 'bold');
  log('==================================', 'bold');
  log('\nThis script will help you create your .env file with the necessary configuration.', 'blue');
  log('Make sure you have your Supabase, OpenAI, and N8N credentials ready.\n', 'yellow');
  
  const envPath = path.join(process.cwd(), '.env');
  
  if (fs.existsSync(envPath)) {
    const overwrite = await question('⚠️  .env file already exists. Overwrite? (y/N): ');
    if (overwrite.toLowerCase() !== 'y') {
      log('Setup cancelled.', 'yellow');
      rl.close();
      return;
    }
  }
  
  log('\n📋 Let\'s gather your configuration...\n', 'blue');
  
  // Supabase Configuration
  log('🗄️  SUPABASE CONFIGURATION', 'bold');
  log('Go to: https://app.supabase.com → Your Project → Settings → API\n', 'yellow');
  
  const supabaseUrl = await question('Supabase Project URL (e.g., https://xyz.supabase.co): ');
  const supabaseAnonKey = await question('Supabase Anon Key: ');
  const supabaseServiceKey = await question('Supabase Service Role Key: ');
  
  // OpenAI Configuration
  log('\n🤖 OPENAI CONFIGURATION', 'bold');
  log('Go to: https://platform.openai.com → API Keys\n', 'yellow');
  
  const openaiKey = await question('OpenAI API Key (starts with sk-): ');
  
  // N8N Configuration
  log('\n⚡ N8N CONFIGURATION', 'bold');
  log('Go to: https://app.n8n.cloud → Your Workflow → Copy Webhook URL\n', 'yellow');
  
  const n8nWebhookUrl = await question('N8N Webhook URL: ');
  const n8nApiKey = await question('N8N API Key (optional, press Enter to skip): ');
  
  // Create .env file
  const envContent = `# Supabase Configuration
VITE_SUPABASE_URL=${supabaseUrl}
VITE_SUPABASE_ANON_KEY=${supabaseAnonKey}
SUPABASE_SERVICE_ROLE_KEY=${supabaseServiceKey}

# N8N Configuration
N8N_WEBHOOK_URL=${n8nWebhookUrl}
N8N_API_KEY=${n8nApiKey || 'your_n8n_api_key'}

# OpenAI Configuration
OPENAI_API_KEY=${openaiKey}

# Application Configuration
VITE_APP_NAME=USECMO.AI
VITE_APP_VERSION=1.0.0
`;

  fs.writeFileSync(envPath, envContent);
  
  log('\n✅ .env file created successfully!', 'green');
  
  // Next steps
  log('\n📋 NEXT STEPS:', 'bold');
  log('1. Run the database schema: Copy database_schema.sql to Supabase SQL Editor', 'blue');
  log('2. Import N8N workflow: Upload n8n-workflows/conversation-completion.json', 'blue');
  log('3. Test your setup: node test-backend-setup.js', 'blue');
  log('4. Start your app: npm run dev', 'blue');
  
  log('\n📖 For detailed instructions, see: BACKEND_SETUP_GUIDE.md', 'yellow');
  
  rl.close();
}

// Run the setup
setupEnvironment().catch(console.error);
