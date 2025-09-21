// Direct authentication utility to bypass complex AuthContext issues
import { supabase } from '../lib/supabase';

export interface DirectAuthUser {
  id: string;
  email: string;
  name: string;
}

export class DirectAuth {
  static async login(email: string, password: string): Promise<{ success: boolean; user?: DirectAuthUser; error?: string }> {
    try {
      console.log('🔐 DirectAuth: Starting direct login for:', email);
      console.log('🔐 DirectAuth: Supabase client:', !!supabase);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      console.log('🔐 DirectAuth: Login response:', { 
        hasData: !!data, 
        hasError: !!error,
        user: data?.user ? { id: data.user.id, email: data.user.email } : null,
        error: error?.message 
      });
      
      if (error) {
        console.error('🔐 DirectAuth: Login error:', error.message);
        return { success: false, error: error.message };
      }
      
      if (!data.user) {
        console.error('🔐 DirectAuth: No user in response');
        return { success: false, error: 'Login failed - no user data' };
      }
      
      console.log('🔐 DirectAuth: Login successful!');
      
      // Create user object with basic data
      const userData = {
        id: data.user.id,
        email: data.user.email || '',
        name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'User',
      };
      
      console.log('🔐 DirectAuth: Returning user data:', userData);
      
      return {
        success: true,
        user: userData
      };
      
    } catch (error) {
      console.error('🔐 DirectAuth: Exception:', error);
      return { success: false, error: 'Login failed' };
    }
  }
  
  static async getCurrentUser(): Promise<{ success: boolean; user?: DirectAuthUser; error?: string }> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error) {
        return { success: false, error: error.message };
      }
      
      if (!user) {
        return { success: true }; // No user, but not an error
      }
      
      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      if (profileError) {
        return {
          success: true,
          user: {
            id: user.id,
            email: user.email || '',
            name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
          }
        };
      }
      
      return {
        success: true,
        user: {
          id: user.id,
          email: user.email || '',
          name: profile.full_name,
        }
      };
      
    } catch (error) {
      console.error('🔐 DirectAuth: getCurrentUser error:', error);
      return { success: false, error: 'Failed to get current user' };
    }
  }

  static async register(email: string, password: string): Promise<{ success: boolean; user?: DirectAuthUser; error?: string }> {
    try {
      console.log('🔐 DirectAuth: Starting direct registration for:', email);
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });
      
      console.log('🔐 DirectAuth: Registration response:', { hasData: !!data, hasError: !!error });
      
      if (error) {
        console.error('🔐 DirectAuth: Registration error:', error.message);
        return { success: false, error: error.message };
      }
      
      if (!data.user) {
        console.error('🔐 DirectAuth: No user in registration response');
        return { success: false, error: 'Registration failed - no user data' };
      }
      
      console.log('🔐 DirectAuth: Registration successful!');
      
      return {
        success: true,
        user: {
          id: data.user.id,
          email: data.user.email || '',
          name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'User',
        }
      };
      
    } catch (error) {
      console.error('🔐 DirectAuth: Registration error:', error);
      return { success: false, error: 'Registration failed' };
    }
  }

  static async resetPassword(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('🔐 DirectAuth: Starting password reset for:', email);
      
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      
      if (error) {
        console.error('🔐 DirectAuth: Password reset error:', error.message);
        return { success: false, error: error.message };
      }
      
      console.log('🔐 DirectAuth: Password reset email sent!');
      return { success: true };
      
    } catch (error) {
      console.error('🔐 DirectAuth: Password reset error:', error);
      return { success: false, error: 'Password reset failed' };
    }
  }
}
