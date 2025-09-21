import { supabase } from '../lib/supabase';
import {
  AuthUser,
  LoginRequest,
  RegisterRequest,
  PasswordResetRequest,
  ApiResponse,
} from '../types/supabase';

export class AuthServiceSimple {
  // Register a new user (simplified version)
  static async register(request: RegisterRequest): Promise<ApiResponse<AuthUser>> {
    try {
      console.log('🔐 Starting registration for:', request.email);
      
      // Use Supabase Auth directly - this will create the user in auth.users
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: request.email,
        password: request.password,
        options: {
          data: {
            name: request.name,
          },
        },
      });
      
      console.log('🔐 Auth signup result:', { authData, authError });

      if (authError) {
        return { data: null, error: authError.message, success: false };
      }

      if (!authData.user) {
        return { data: null, error: 'Failed to create user account', success: false };
      }

      // Return the user data from Supabase Auth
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
      console.error('Registration error:', error);
      return { data: null, error: 'Registration failed', success: false };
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
          name: data.user.user_metadata?.name || 'User',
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

      return {
        data: {
          id: user.id,
          email: user.email || '',
          name: user.user_metadata?.name || 'User',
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
      if (session?.user) {
        callback({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || 'User',
        });
      } else {
        callback(null);
      }
    });
  }
}
