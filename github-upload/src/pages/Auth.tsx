import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';
import PasswordResetForm from '../components/PasswordResetForm';

type AuthMode = 'login' | 'register' | 'reset';

const Auth: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('login');
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  // Redirect if user is already authenticated (but not if they need email verification)
  useEffect(() => {
    console.log('🔐 Auth page - checking auth state:', { isAuthenticated, user, userNeedsVerification: user?.needsVerification });
    if (isAuthenticated && user && !user.needsVerification) {
      console.log('🔐 User is authenticated, redirecting to /projects');
      navigate('/projects');
    }
  }, [isAuthenticated, user, navigate]);

  const switchToLogin = () => setMode('login');
  const switchToRegister = () => setMode('register');
  const switchToReset = () => setMode('reset');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-100 to-cyan-100 flex items-center justify-center p-4">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            x: [0, 100, 0],
            y: [0, -100, 0],
            scale: [1, 1.1, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-300 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            x: [0, -100, 0],
            y: [0, 100, 0],
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-300 rounded-full blur-3xl"
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-md">
        <AnimatePresence mode="wait">
          {mode === 'login' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <LoginForm
                onSwitchToRegister={switchToRegister}
                onForgotPassword={switchToReset}
              />
            </motion.div>
          )}

          {mode === 'register' && (
            <motion.div
              key="register"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <RegisterForm onSwitchToLogin={switchToLogin} />
            </motion.div>
          )}

          {mode === 'reset' && (
            <motion.div
              key="reset"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <PasswordResetForm onBackToLogin={switchToLogin} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Branding */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center"
      >
        <div className="text-gray-600 text-sm">
          Powered by <span className="font-semibold text-blue-600">USECMO.AI</span>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
