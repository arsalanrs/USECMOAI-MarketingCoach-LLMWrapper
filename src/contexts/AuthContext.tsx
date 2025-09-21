import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
  userDisplayName: string;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<{ error: any }>;
  resetPassword: (email: string) => Promise<{ error: any }>;
  updateUserProfile: (updates: { name?: string }) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper function to get display name from user metadata
  const getUserDisplayName = (user: User | null): string => {
    if (!user) return '';
    
    // Check user_metadata for name
    const name = user.user_metadata?.name || user.user_metadata?.full_name;
    if (name) return name;
    
    // Fall back to email
    return user.email || 'User';
  };

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        console.error('Error getting initial session:', error);
      } else {
        setSession(session);
        setUser(session?.user ?? null);
      }
      setLoading(false);
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔐 Auth state change:', event, session?.user?.email);
        console.log('🔐 Session exists:', !!session);
        console.log('🔐 User exists:', !!session?.user);
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });
    return { error };
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log('🔐 Attempting sign in for:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        console.log('🔐 Sign in error:', error.message);
        // Provide user-friendly error messages
        if (error.message.includes('Invalid login credentials')) {
          return { error: { message: 'Invalid email or password.' } };
        }
        if (error.message.includes('Email not confirmed')) {
          return { error: { message: 'Please check your email and click the confirmation link before signing in.' } };
        }
        return { error };
      }
      
      if (!data.user) {
        console.log('🔐 No user data returned');
        return { error: { message: 'Login failed. Please try again.' } };
      }
      
      console.log('🔐 Sign in successful for:', data.user.email);
      console.log('🔐 User metadata:', data.user.user_metadata);
      
      return { error: null };
    } catch (err) {
      console.error('🔐 Sign in exception:', err);
      return { error: { message: 'An unexpected error occurred. Please try again.' } };
    }
  };

  const signOut = async () => {
    try {
      console.log('🔐 Starting sign out...');
      console.log('🔐 Current user before sign out:', user?.email);
      
      // Immediately clear the local state
      setUser(null);
      setSession(null);
      console.log('🔐 Local state cleared');
      
      // Check if there's actually a session to sign out of
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        console.log('🔐 No active session to sign out of - already signed out');
        return { error: null };
      }
      
      // Only try to sign out if there's an active session
      console.log('🔐 Attempting server sign out...');
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) {
        console.warn('🔐 Server sign out failed, but continuing:', error.message);
      } else {
        console.log('🔐 Server sign out successful');
      }
      return { error: null };
    } catch (error) {
      console.warn('🔐 Sign out error, but continuing:', error);
      // Ensure state is cleared even if there's an error
      setUser(null);
      setSession(null);
      return { error: null };
    }
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return { error };
  };

  const updateUserProfile = async (updates: { name?: string }) => {
    try {
      if (!user) {
        return { error: { message: 'No user logged in' } };
      }

      const { error } = await supabase.auth.updateUser({
        data: {
          name: updates.name,
        }
      });

      if (error) {
        console.error('🔐 Profile update error:', error);
        return { error };
      }

      console.log('🔐 Profile updated successfully');
      return { error: null };
    } catch (err) {
      console.error('🔐 Profile update exception:', err);
      return { error: { message: 'Failed to update profile. Please try again.' } };
    }
  };

  const value = {
    user,
    session,
    loading,
    isAuthenticated: !!user,
    userDisplayName: getUserDisplayName(user),
    signUp,
    signIn,
    signOut,
    resetPassword,
    updateUserProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};