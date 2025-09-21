#!/usr/bin/env node

/**
 * Setup script for new Supabase project
 */

const fs = require('fs');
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

async function setupNewSupabase() {
  log('🚀 USECMO.AI Supabase Setup', 'bold');
  log('============================', 'bold');
  log('\nYour current Supabase URL is not working. Let\'s set up a new one!\n', 'yellow');
  
  log('📋 Steps to get your new Supabase credentials:', 'blue');
  log('1. Go to: https://supabase.com', 'blue');
  log('2. Click "Start your project"', 'blue');
  log('3. Create a new project named "usecmo-ai"', 'blue');
  log('4. Go to Settings → API', 'blue');
  log('5. Copy the Project URL and anon key\n', 'blue');
  
  const supabaseUrl = await question('Enter your new Supabase Project URL (e.g., https://xyz.supabase.co): ');
  const supabaseKey = await question('Enter your new Supabase anon key: ');
  
  // Create .env file
  const envContent = `# Supabase Configuration
VITE_SUPABASE_URL=${supabaseUrl}
VITE_SUPABASE_ANON_KEY=${supabaseKey}

# Optional: Add these later for advanced features
# SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
# N8N_WEBHOOK_URL=your_n8n_webhook_url_here
# OPENAI_API_KEY=your_openai_api_key_here

# Application Configuration
VITE_APP_NAME=USECMO.AI
VITE_APP_VERSION=1.0.0
`;

  fs.writeFileSync('.env', envContent);
  
  log('\n✅ .env file created successfully!', 'green');
  
  log('\n📋 Next Steps:', 'bold');
  log('1. Go to your Supabase project → SQL Editor', 'blue');
  log('2. Copy and paste the contents of create_missing_tables.sql', 'blue');
  log('3. Click "Run" to create the database tables', 'blue');
  log('4. Restart your app: npm run dev', 'blue');
  log('5. Test the authentication system', 'blue');
  
  log('\n🎉 Your app should now work with the new Supabase project!', 'green');
  
  rl.close();
}

// Run the setup
setupNewSupabase().catch(console.error);
