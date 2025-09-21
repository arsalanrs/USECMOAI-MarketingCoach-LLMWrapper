#!/usr/bin/env node

/**
 * n8n Integration Setup Script
 * This script helps you configure the n8n webhook URL for StrategyBot
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🚀 StrategyBot n8n Integration Setup\n');

async function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function setupN8n() {
  try {
    console.log('Please provide your n8n configuration:\n');
    
    const n8nBaseUrl = await askQuestion('n8n Base URL (default: http://localhost:5678): ') || 'http://localhost:5678';
    const n8nWebhookUrl = await askQuestion('n8n Webhook URL (default: http://localhost:5678/webhook/strategybot): ') || 'http://localhost:5678/webhook/strategybot';
    const n8nApiKey = await askQuestion('n8n API Key (optional): ');
    const enableN8n = await askQuestion('Enable n8n integration? (y/n, default: y): ') || 'y';
    
    // Create .env.local content
    const envContent = `# Supabase Configuration (already configured)
VITE_SUPABASE_URL=https://bhvbmwdsityamxnatrxl.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJodmJtd2RzaXR5YW14bmF0cnhsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NDUwMDQsImV4cCI6MjA3MzQyMTAwNH0.cUcDEeLndxu4t25I066prXWVB9DU8ZZMhpWdXr5UDXs

# n8n Configuration
VITE_N8N_BASE_URL=${n8nBaseUrl}
VITE_N8N_WEBHOOK_URL=${n8nWebhookUrl}
VITE_N8N_API_KEY=${n8nApiKey}
VITE_N8N_ENABLED=${enableN8n.toLowerCase() === 'y' ? 'true' : 'false'}
`;

    // Write .env.local file
    const envPath = path.join(__dirname, '.env.local');
    fs.writeFileSync(envPath, envContent);
    
    console.log('\n✅ Configuration saved to .env.local');
    console.log('\n📋 Your n8n configuration:');
    console.log(`   Base URL: ${n8nBaseUrl}`);
    console.log(`   Webhook URL: ${n8nWebhookUrl}`);
    console.log(`   API Key: ${n8nApiKey ? '***configured***' : 'not set'}`);
    console.log(`   Enabled: ${enableN8n.toLowerCase() === 'y' ? 'Yes' : 'No'}`);
    
    console.log('\n🔧 Next steps:');
    console.log('1. Make sure n8n is running on your configured URL');
    console.log('2. Import your workflow into n8n');
    console.log('3. Test the webhook endpoint');
    console.log('4. Restart your StrategyBot server');
    
    console.log('\n🧪 Test your webhook:');
    console.log(`curl -X POST ${n8nWebhookUrl} \\`);
    console.log(`  -H "Content-Type: application/json" \\`);
    console.log(`  -d '{"action": "create_session", "message": "Hello", "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'"}'`);
    
  } catch (error) {
    console.error('❌ Error setting up n8n configuration:', error.message);
  } finally {
    rl.close();
  }
}

setupN8n();


