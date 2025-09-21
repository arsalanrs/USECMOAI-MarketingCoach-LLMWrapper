import { supabase } from '../lib/supabase';
import {
  AuthUser,
  LoginRequest,
  RegisterRequest,
  PasswordResetRequest,
  ApiResponse,
} from '../types/supabase';

export class AuthService {
  // Register a new user (using only auth.users)
  static async register(request: RegisterRequest): Promise<ApiResponse<AuthUser>> {
    try {
      console.log('🔐 Starting registration for:', request.email);
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Registration timeout')), 15000);
      });
      
      // Sign up with Supabase Auth
      const signupPromise = supabase.auth.signUp({
        email: request.email,
        password: request.password,
        options: {
          data: {
            name: request.name,
          },
        },
      });
      
      const { data: authData, error: authError } = await Promise.race([signupPromise, timeoutPromise]) as any;
      
      console.log('🔐 Auth signup result:', { authData, authError });

      if (authError) {
        console.log('🔐 Auth error details:', authError);
        return { data: null, error: authError.message, success: false };
      }

      if (!authData.user) {
        console.log('🔐 No user in authData:', authData);
        return { data: null, error: 'Failed to create user account', success: false };
      }

      console.log('🔐 User created successfully:', {
        id: authData.user.id,
        email: authData.user.email,
        email_confirmed_at: authData.user.email_confirmed_at
      });

      // Check if email confirmation is required
      if (authData.user && !authData.user.email_confirmed_at) {
        console.log('🔐 Email confirmation required for:', request.email);
        return {
          data: {
            id: authData.user.id,
            email: request.email,
            name: request.name,
            needsVerification: true,
          },
          error: null,
          success: true,
        };
      }

      return {
        data: {
          id: authData.user.id,
          email: request.email,
          name: request.name,
          created_at: authData.user.created_at,
          email_confirmed_at: authData.user.email_confirmed_at,
          last_sign_in_at: authData.user.last_sign_in_at
        },
        error: null,
        success: true,
      };
    } catch (error) {
      console.error('🔐 Registration error:', error);
      
      if (error instanceof Error) {
        if (error.message === 'Registration timeout') {
          return { data: null, error: 'Registration timed out. Please try again.', success: false };
        } else if (error.message.includes('fetch')) {
          return { data: null, error: 'Network error. Please check your connection.', success: false };
        } else if (error.message.includes('429')) {
          return { data: null, error: 'Too many attempts. Please wait a few minutes.', success: false };
        }
      }
      
      return { data: null, error: error instanceof Error ? error.message : 'Registration failed', success: false };
    }
  }

  // Login user
  static async login(request: LoginRequest): Promise<ApiResponse<AuthUser>> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: request.email,
        password: request.password,
      });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      if (!data.user) {
        return { data: null, error: 'Login failed', success: false };
      }

      return {
        data: {
          id: data.user.id,
          email: data.user.email || '',
          name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
          created_at: data.user.created_at,
          email_confirmed_at: data.user.email_confirmed_at,
          last_sign_in_at: data.user.last_sign_in_at
        },
        error: null,
        success: true,
      };
    } catch (error) {
      console.error('Login error:', error);
      return { data: null, error: 'Login failed', success: false };
    }
  }

  // Logout user
  static async logout(): Promise<ApiResponse<null>> {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        return { data: null, error: error.message, success: false };
      }
      return { data: null, error: null, success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { data: null, error: 'Logout failed', success: false };
    }
  }

  // Get current user from auth.users
  static async getCurrentUser(): Promise<ApiResponse<AuthUser>> {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (!authUser) {
        return { data: null, error: 'No authenticated user', success: false };
      }

      // Return user data directly from auth.users
      const userData: AuthUser = {
        id: authUser.id,
        email: authUser.email || '',
        name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User',
        created_at: authUser.created_at,
        email_confirmed_at: authUser.email_confirmed_at,
        last_sign_in_at: authUser.last_sign_in_at
      };

      return { data: userData, error: null, success: true };
    } catch (error) {
      console.error('Error getting current user:', error);
      return { data: null, error: 'Failed to get current user', success: false };
    }
  }

  // Reset password
  static async resetPassword(request: PasswordResetRequest): Promise<ApiResponse<null>> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(request.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: null, error: null, success: true };
    } catch (error) {
      console.error('Password reset error:', error);
      return { data: null, error: 'Password reset failed', success: false };
    }
  }

  // Update password
  static async updatePassword(newPassword: string): Promise<ApiResponse<null>> {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: null, error: null, success: true };
    } catch (error) {
      console.error('Password update error:', error);
      return { data: null, error: 'Password update failed', success: false };
    }
  }

  // Update user profile
  static async updateProfile(updates: { name?: string; avatar_url?: string }): Promise<ApiResponse<AuthUser>> {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: updates,
      });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      if (!data.user) {
        return { data: null, error: 'Profile update failed', success: false };
      }

      return {
        data: {
          id: data.user.id,
          email: data.user.email || '',
          name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
          created_at: data.user.created_at,
          email_confirmed_at: data.user.email_confirmed_at,
          last_sign_in_at: data.user.last_sign_in_at
        },
        error: null,
        success: true,
      };
    } catch (error) {
      console.error('Profile update error:', error);
      return { data: null, error: 'Profile update failed', success: false };
    }
  }

  // Listen to auth state changes
  static onAuthStateChange(callback: (user: AuthUser | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔐 Auth state change event:', event, session?.user?.email);
      
      if (session?.user) {
        // For new registrations, check if email is confirmed
        if (event === 'SIGNED_UP' && !session.user.email_confirmed_at) {
          console.log('🔐 User signed up but email not confirmed yet');
          callback(null); // Don't set user until email is confirmed
          return;
        }
        
        // Return user data from auth.users
        const userData: AuthUser = {
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
          created_at: session.user.created_at,
          email_confirmed_at: session.user.email_confirmed_at,
          last_sign_in_at: session.user.last_sign_in_at
        };
        
        callback(userData);
      } else {
        callback(null);
      }
    });
  }
}
