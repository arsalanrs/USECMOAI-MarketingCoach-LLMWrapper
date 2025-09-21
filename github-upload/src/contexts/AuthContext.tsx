import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { AuthService } from '../services/auth';
import { AuthUser, LoginRequest, RegisterRequest, PasswordResetRequest } from '../types/supabase';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (request: LoginRequest) => Promise<{ success: boolean; error?: string }>;
  register: (request: RegisterRequest) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<{ success: boolean; error?: string }>;
  resetPassword: (request: PasswordResetRequest) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const checkUser = async () => {
      try {
        console.log('🔐 AuthContext: Checking current user...');
        const response = await AuthService.getCurrentUser();
        console.log('🔐 AuthContext: getCurrentUser response:', response);
        
        if (response.success && response.data) {
          console.log('🔐 AuthContext: Setting user from getCurrentUser:', response.data);
          setUser(response.data);
        } else {
          console.log('🔐 AuthContext: No user found or error:', response.error);
        }
      } catch (error) {
        console.error('🔐 AuthContext: Error checking user:', error);
        // Don't fail the app if auth check fails, just continue without user
      } finally {
        setLoading(false);
      }
    };

    checkUser();

    // Listen to auth state changes
    try {
      const { data: { subscription } } = AuthService.onAuthStateChange((user) => {
        console.log('🔐 Auth state changed:', user);
        setUser(user);
        setLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    } catch (error) {
      console.error('🔐 Error setting up auth listener:', error);
      setLoading(false);
    }
  }, []);

  // Fallback: ensure loading is always cleared after a reasonable time
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      if (loading) {
        console.log('🔐 Fallback: clearing loading state after timeout');
        setLoading(false);
      }
    }, 20000); // 20 second fallback (increased for registration)

    return () => clearTimeout(fallbackTimer);
  }, [loading]);

  const login = async (request: LoginRequest) => {
    try {
      setLoading(true);
      console.log('🔐 Starting login process...');
      const response = await AuthService.login(request);
      console.log('🔐 Login response:', response);
      
      if (response.success && response.data) {
        console.log('🔐 Login successful, setting user:', response.data);
        setUser(response.data);
        setLoading(false);
        console.log('🔐 User set in context, should trigger redirect...');
        return { success: true };
      } else {
        console.log('🔐 Login failed:', response.error);
        setLoading(false);
        return { success: false, error: response.error || 'Login failed' };
      }
    } catch (error) {
      console.error('🔐 Login error:', error);
      setLoading(false);
      return { success: false, error: 'Login failed' };
    }
  };

  const register = async (request: RegisterRequest) => {
    try {
      setLoading(true);
      const response = await AuthService.register(request);
      if (response.success) {
        // Only set user if email verification is not needed
        if (!response.data?.needsVerification) {
          setUser(response.data);
        }
        // Return the full response so RegisterForm can handle redirects
        return { success: true, data: response.data };
      } else {
        return { success: false, error: response.error || 'Registration failed' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'Registration failed' };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      const response = await AuthService.logout();
      if (response.success) {
        setUser(null);
        return { success: true };
      } else {
        return { success: false, error: response.error || 'Logout failed' };
      }
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: 'Logout failed' };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (request: PasswordResetRequest) => {
    try {
      const response = await AuthService.resetPassword(request);
      if (response.success) {
        return { success: true };
      } else {
        return { success: false, error: response.error || 'Password reset failed' };
      }
    } catch (error) {
      console.error('Password reset error:', error);
      return { success: false, error: 'Password reset failed' };
    }
  };

  const updatePassword = async (newPassword: string) => {
    try {
      const response = await AuthService.updatePassword(newPassword);
      if (response.success) {
        return { success: true };
      } else {
        return { success: false, error: response.error || 'Password update failed' };
      }
    } catch (error) {
      console.error('Password update error:', error);
      return { success: false, error: 'Password update failed' };
    }
  };

  const isAuthenticated = !!user;

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    resetPassword,
    updatePassword,
    isAuthenticated,
  };

  // Don't block the app with loading screen - let components handle their own loading states

  // Debug logging
  console.log('🔐 AuthContext render:', { user, loading, isAuthenticated: !!user });

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
