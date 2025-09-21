import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://htutxkjczmvoqjvnyipz.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0dXR4a2pjem12b3Fqdm55aXB6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5NDQ2NjcsImV4cCI6MjA3MzUyMDY2N30.ZhoLuufSLd0LUyGUbNnUHAdnm3ZT3pA-UjK6kmvHNaQ';

// Debug environment variables
console.log('🔍 Supabase Config:', {
  url: supabaseUrl,
  hasAnonKey: !!supabaseAnonKey,
  envUrl: import.meta.env.VITE_SUPABASE_URL,
  envKey: import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Present' : 'Missing'
});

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

// Database table names (profiles table approach)
export const TABLES = {
  PROFILES: 'profiles',
  USER_PROFILES: 'user_profiles', // View combining profiles and auth.users
  USER_PROJECTS: 'user_projects',
  STRATEGY_SESSIONS: 'strategy_sessions',
  STRATEGY_MESSAGES: 'strategy_messages',
  SESSION_EXPORTS: 'session_exports',
  USERS: 'users', // Legacy table (if still exists)
} as const;

// Helper function to generate a unique user ID (for demo purposes)
export const generateUserId = (): string => {
  // In a real app, this would come from authentication
  let userId = localStorage.getItem('strategybot_user_id');
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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
    const cached = localStorage.getItem(`strategybot_cache_${key}`);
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
    localStorage.setItem(`strategybot_cache_${key}`, JSON.stringify(cacheData));
  } catch (error) {
    console.warn('Failed to cache data:', error);
  }
};
