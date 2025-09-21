#!/usr/bin/env node

/**
 * Setup New Supabase Credentials
 * This script creates the new environment file with updated credentials
 */

const fs = require('fs');
const path = require('path');

// New credentials
const newCredentials = {
  supabaseUrl: 'https://htutxkjczmvoqjvnyipz.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0dXR4a2pjem12b3Fqdm55aXB6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5NDQ2NjcsImV4cCI6MjA3MzUyMDY2N30.ZhoLuufSLd0LUyGUbNnUHAdnm3ZT3pA-UjK6kmvHNaQ',
  supabaseServiceKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0dXR4a2pjem12b3Fqdm55aXB6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1Nzk0NDY2NywiZXhwIjoyMDczNTIwNjY3fQ.S-fYrRo5SQs1Xj462VEbxKvCk7aCwy-RYc4bm4Q5k8w',
  n8nWebhookUrl: 'https://n8n.srv1016809.hstgr.cloud/webhook/strategybot'
};

// Environment file content
const envContent = `# Supabase Configuration
VITE_SUPABASE_URL=${newCredentials.supabaseUrl}
VITE_SUPABASE_ANON_KEY=${newCredentials.supabaseAnonKey}

# N8N Integration
VITE_N8N_WEBHOOK_URL=${newCredentials.n8nWebhookUrl}

# Development
NODE_ENV=development
`;

// Service environment file content (for backend services)
const serviceEnvContent = `# Supabase Configuration
SUPABASE_URL=${newCredentials.supabaseUrl}
SUPABASE_ANON_KEY=${newCredentials.supabaseAnonKey}
SUPABASE_SERVICE_KEY=${newCredentials.supabaseServiceKey}

# N8N Integration
N8N_WEBHOOK_URL=${newCredentials.n8nWebhookUrl}

# Development
NODE_ENV=development
`;

async function setupCredentials() {
  console.log('🔧 Setting up new Supabase credentials...');
  console.log('=====================================\n');

  try {
    // Create .env.local file
    fs.writeFileSync('.env.local', envContent);
    console.log('✅ Created .env.local file');

    // Create .env file for services
    fs.writeFileSync('.env', serviceEnvContent);
    console.log('✅ Created .env file');

    // Update src/lib/supabase.ts
    const supabaseConfig = `import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '${newCredentials.supabaseUrl}';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '${newCredentials.supabaseAnonKey}';

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Database table names (simplified schema)
export const TABLES = {
  USERS: 'users',
  USER_PROJECTS: 'user_projects',
  STRATEGY_SESSIONS: 'strategy_sessions',
  STRATEGY_MESSAGES: 'strategy_messages',
  SESSION_EXPORTS: 'session_exports',
} as const;

// Helper function to generate a unique user ID (for demo purposes)
export const generateUserId = (): string => {
  // In a real app, this would come from authentication
  let userId = localStorage.getItem('strategybot_user_id');
  if (!userId) {
    userId = \`user_\${Date.now()}_\${Math.random().toString(36).substr(2, 9)}\`;
    localStorage.setItem('strategybot_user_id', userId);
  }
  return userId;
};

// Helper function to check if we're online
export const isOnline = (): boolean => {
  return navigator.onLine;
};

// Helper function to get cached data
export const getCachedData = <T>(key: string): T | null => {
  try {
    const cached = localStorage.getItem(\`strategybot_cache_\${key}\`);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      // Cache expires after 1 hour
      if (Date.now() - timestamp < 3600000) {
        return data;
      }
    }
  } catch (error) {
    console.warn('Failed to get cached data:', error);
  }
  return null;
};

// Helper function to set cached data
export const setCachedData = <T>(key: string, data: T): void => {
  try {
    const cacheData = {
      data,
      timestamp: Date.now(),
    };
    localStorage.setItem(\`strategybot_cache_\${key}\`, JSON.stringify(cacheData));
  } catch (error) {
    console.warn('Failed to cache data:', error);
  }
};
`;

    fs.writeFileSync('src/lib/supabase.ts', supabaseConfig);
    console.log('✅ Updated src/lib/supabase.ts');

    console.log('\n🎉 Credentials setup complete!');
    console.log('=============================');
    console.log('✅ Supabase URL:', newCredentials.supabaseUrl);
    console.log('✅ N8N Webhook URL:', newCredentials.n8nWebhookUrl);
    console.log('✅ Environment files created');
    console.log('✅ Supabase client updated');
    console.log('');
    console.log('📋 Next steps:');
    console.log('1. Run the complete-supabase-schema.sql in your new Supabase project');
    console.log('2. Test the frontend registration flow');
    console.log('3. Test the N8N integration');

  } catch (error) {
    console.error('❌ Error setting up credentials:', error);
  }
}

setupCredentials();
