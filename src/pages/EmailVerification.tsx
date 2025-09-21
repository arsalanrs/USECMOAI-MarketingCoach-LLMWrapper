import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { supabase } from '../lib/supabase';

const EmailVerification: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'pending'>('loading');
  const [message, setMessage] = useState('');
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const handleEmailVerification = async () => {
      try {
        // Get the current session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('Session error:', sessionError);
          setStatus('error');
          setMessage('Failed to verify your email. Please try again.');
          return;
        }

        if (session?.user) {
          // User is authenticated, check if email is confirmed
          if (session.user.email_confirmed_at) {
            setStatus('success');
            setMessage('Email verified successfully! Redirecting to your dashboard...');
            setUser(session.user);
            
            // Wait a moment then redirect
            setTimeout(() => {
              navigate('/projects');
            }, 2000);
          } else {
            setStatus('pending');
            setMessage('Please check your email and click the verification link.');
          }
        } else {
          // Check if there are URL parameters for email confirmation
          const token = searchParams.get('token');
          const type = searchParams.get('type');
          
          if (token && type === 'signup') {
            // Handle email confirmation
            const { data, error } = await supabase.auth.verifyOtp({
              token_hash: token,
              type: 'signup'
            });

            if (error) {
              console.error('Verification error:', error);
              setStatus('error');
              setMessage('Email verification failed. Please try again or request a new verification email.');
            } else if (data.user) {
              setStatus('success');
              setMessage('Email verified successfully! Redirecting to your dashboard...');
              setUser(data.user);
              
              // Wait a moment then redirect
              setTimeout(() => {
                navigate('/projects');
              }, 2000);
            }
          } else {
            setStatus('pending');
            setMessage('Please check your email and click the verification link.');
          }
        }
      } catch (error) {
        console.error('Email verification error:', error);
        setStatus('error');
        setMessage('An unexpected error occurred. Please try again.');
      }
    };

    handleEmailVerification();
  }, [searchParams, navigate]);

  const handleResendVerification = async () => {
    try {
      setStatus('loading');
      setMessage('Sending verification email...');
      
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user?.email || ''
      });

      if (error) {
        setStatus('error');
        setMessage('Failed to resend verification email. Please try again.');
      } else {
        setStatus('pending');
        setMessage('Verification email sent! Please check your inbox.');
      }
    } catch (error) {
      console.error('Resend error:', error);
      setStatus('error');
      setMessage('Failed to resend verification email. Please try again.');
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'loading':
        return <Loader className="w-16 h-16 text-blue-600 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-16 h-16 text-red-600" />;
      case 'pending':
        return <Mail className="w-16 h-16 text-orange-600" />;
      default:
        return <Mail className="w-16 h-16 text-blue-600" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      case 'pending':
        return 'border-orange-200 bg-orange-50';
      default:
        return 'border-blue-200 bg-blue-50';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md w-full"
      >
        <div className={`rounded-2xl border-2 p-8 text-center ${getStatusColor()}`}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="flex justify-center mb-6"
          >
            {getStatusIcon()}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-2xl font-bold text-gray-900 mb-4"
          >
            {status === 'loading' && 'Verifying Your Email...'}
            {status === 'success' && 'Email Verified!'}
            {status === 'error' && 'Verification Failed'}
            {status === 'pending' && 'Check Your Email'}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-gray-600 mb-6 leading-relaxed"
          >
            {message}
          </motion.p>

          {status === 'pending' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="space-y-4"
            >
              <button
                onClick={handleResendVerification}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-blue-700 transition-colors duration-200"
              >
                Resend Verification Email
              </button>
              
              <button
                onClick={() => navigate('/auth')}
                className="w-full bg-gray-200 text-gray-700 py-3 px-6 rounded-xl font-semibold hover:bg-gray-300 transition-colors duration-200"
              >
                Back to Login
              </button>
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="space-y-4"
            >
              <button
                onClick={() => navigate('/auth')}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-blue-700 transition-colors duration-200"
              >
                Try Again
              </button>
            </motion.div>
          )}

          {status === 'success' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-sm text-gray-500"
            >
              You will be redirected automatically...
            </motion.div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-6 text-center text-sm text-gray-500"
        >
          <p>Having trouble? Check your spam folder or contact support.</p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default EmailVerification;
