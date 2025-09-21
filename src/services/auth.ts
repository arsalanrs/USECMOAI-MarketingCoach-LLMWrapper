import { supabase, TABLES } from '../lib/supabase';
import {
  User,
  AuthUser,
  LoginRequest,
  RegisterRequest,
  PasswordResetRequest,
  ApiResponse,
} from '../types/supabase';

export class AuthService {
  // Register a new user
  static async register(request: RegisterRequest): Promise<ApiResponse<AuthUser>> {
    try {
      console.log('🔐 Starting registration for:', request.email);
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Registration timeout')), 15000); // 15 second timeout
      });
      
      // First, sign up with Supabase Auth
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

      // Profile will be created automatically by the database trigger when email is confirmed
      console.log('✅ User registration successful, profile will be created after email confirmation');

      // Check if email confirmation is required
      // Note: For new registrations, email_confirmed_at is usually null/undefined
      if (authData.user && !authData.user.email_confirmed_at) {
        console.log('🔐 Email confirmation required for:', request.email);
        console.log('🔐 User email_confirmed_at:', authData.user.email_confirmed_at);
        console.log('🔐 Confirmation sent at:', authData.user.confirmation_sent_at);
        // Email confirmation required - redirect to verification page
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
        },
        error: null,
        success: true,
      };
    } catch (error) {
      console.error('🔐 Registration error:', error);
      
      // Handle specific error types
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
      console.log('🔐 AuthService: Starting login for:', request.email);
      console.log('🔐 AuthService: Supabase client:', !!supabase);
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Login timeout')), 3000); // 3 second timeout
      });
      
      console.log('🔐 AuthService: Calling signInWithPassword...');
      const loginPromise = supabase.auth.signInWithPassword({
        email: request.email,
        password: request.password,
      });
      
      console.log('🔐 AuthService: Waiting for login response...');
      const { data, error } = await Promise.race([loginPromise, timeoutPromise]) as any;
      console.log('🔐 AuthService: Login response received:', { hasData: !!data, hasError: !!error });
      
      console.log('🔐 AuthService: Login response:', { data: !!data, error: error?.message });

      if (error) {
        console.log('🔐 AuthService: Login error:', error.message);
        return { data: null, error: error.message, success: false };
      }

      if (!data.user) {
        console.log('🔐 AuthService: No user in response');
        return { data: null, error: 'Login failed', success: false };
      }

      // Get user profile from profiles table
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', data.user.id)
        .single();

      if (profileError) {
        console.warn('Profile fetch error:', profileError.message);
        // If profile doesn't exist, create it
        const { error: createError } = await supabase
          .from('profiles')
          .insert([{
            user_id: data.user.id,
            full_name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'User'
          }]);
        
        if (createError) {
          console.warn('Profile creation error:', createError.message);
        }
        
        // Return auth data as fallback
        return {
          data: {
            id: data.user.id,
            email: data.user.email || '',
            name: data.user.user_metadata?.full_name || data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
          },
          error: null,
          success: true,
        };
      }

      return {
        data: {
          id: data.user.id,
          email: data.user.email || '',
          name: profile.full_name,
        },
        error: null,
        success: true,
      };
    } catch (error) {
      console.error('🔐 AuthService: Login error:', error);
      
      // Handle specific error types
      if (error instanceof Error) {
        if (error.message === 'Login timeout') {
          return { data: null, error: 'Login timed out. Please try again.', success: false };
        } else if (error.message.includes('fetch')) {
          return { data: null, error: 'Network error. Please check your connection.', success: false };
        }
      }
      
      return { data: null, error: 'Login failed', success: false };
    }
  }

  // Logout user
  static async logout(): Promise<ApiResponse<boolean>> {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        return { data: null, error: error.message, success: false };
      }
      return { data: true, error: null, success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { data: null, error: 'Logout failed', success: false };
    }
  }

  // Get current user
  static async getCurrentUser(): Promise<ApiResponse<AuthUser | null>> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      if (!user) {
        return { data: null, error: null, success: true };
      }

      // Get user profile from profiles table
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (profileError) {
        console.warn('Profile fetch error:', profileError.message);
        // If profile doesn't exist, create it
        const { error: createError } = await supabase
          .from('profiles')
          .insert([{
            user_id: user.id,
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
          }]);
        
        if (createError) {
          console.warn('Profile creation error:', createError.message);
        }
        
        // Return auth data as fallback
        return {
          data: {
            id: user.id,
            email: user.email || '',
            name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
          },
          error: null,
          success: true,
        };
      }

      return {
        data: {
          id: user.id,
          email: user.email || '',
          name: profile.full_name,
        },
        error: null,
        success: true,
      };
    } catch (error) {
      console.error('Get current user error:', error);
      return { data: null, error: 'Failed to get current user', success: false };
    }
  }

  // Reset password
  static async resetPassword(request: PasswordResetRequest): Promise<ApiResponse<boolean>> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(request.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: true, error: null, success: true };
    } catch (error) {
      console.error('Password reset error:', error);
      return { data: null, error: 'Password reset failed', success: false };
    }
  }

  // Update password
  static async updatePassword(newPassword: string): Promise<ApiResponse<boolean>> {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: true, error: null, success: true };
    } catch (error) {
      console.error('Update password error:', error);
      return { data: null, error: 'Password update failed', success: false };
    }
  }

  // Listen to auth state changes
  static onAuthStateChange(callback: (user: AuthUser | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔐 Auth state change event:', event, session?.user?.email, 'Session exists:', !!session);
      
      if (session?.user) {
        // For new registrations, check if email is confirmed
        if (event === 'SIGNED_UP' && !session.user.email_confirmed_at) {
          console.log('🔐 User signed up but email not confirmed yet');
          callback(null); // Don't set user until email is confirmed
          return;
        }
        
        // Try to get user from profiles table, but don't fail if it doesn't exist yet
        try {
          const userResponse = await this.getCurrentUser();
          if (userResponse.success && userResponse.data) {
            callback(userResponse.data);
          } else {
            // User exists in auth but not in profiles table yet
            console.log('🔐 User in auth but not in profiles table yet');
            callback(null);
          }
        } catch (error) {
          console.log('🔐 Error getting current user:', error);
          callback(null);
        }
      } else {
        callback(null);
      }
    });
  }
}
