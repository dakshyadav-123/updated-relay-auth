import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import AuthLayout from '@/components/auth/AuthLayout';
import AuthCard from '@/components/auth/AuthCard';
import OTPInput from '@/components/ui/OTPInput';
import LoadingButton from '@/components/ui/LoadingButton';
import { maskEmail } from '@/utils/validation';
import { mockAuthService } from '@/services/mockAuthService';

const VerifyOTP = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  
  // Try to get email from navigation state, fallback to sessionStorage
  const email = location.state?.email || sessionStorage.getItem('otpEmail');
  const type = location.state?.type || sessionStorage.getItem('otpType') || 'signup';
  
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (!email) {
      // Redirect to login if no email found
      navigate('/login');
      return;
    }
    
    // Start countdown
    const timer = setInterval(() => {
      setResendTimer(prev => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [email, navigate]);

  const handleOTPComplete = async (otpValue) => {
    setOtp(otpValue);
    setLoading(true);
    
    try {
      const result = await mockAuthService.verifyOTP(email, otpValue);
      
      if (type === 'signup') {
        // Auto login after signup
        login(result.token, result.user);
        toast.success('Account verified! Welcome to Relay');
        // Clear sessionStorage on successful verification
        sessionStorage.removeItem('otpEmail');
        sessionStorage.removeItem('otpType');
        navigate('/home');
      } else if (type === 'reset') {
        // Go to reset password
        toast.success('OTP verified');
        navigate('/reset-password', { state: { email, resetToken: result.resetToken } });
        // Clear sessionStorage after moving to reset password
        sessionStorage.removeItem('otpEmail');
        sessionStorage.removeItem('otpType');
      }
    } catch (error) {
      toast.error(error.message || 'Invalid OTP');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    
    setLoading(true);
    try {
      await mockAuthService.resendOTP(email);
      toast.success('OTP resent successfully');
      setResendTimer(30);
      setCanResend(false);
      
      const timer = setInterval(() => {
        setResendTimer(prev => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error) {
      toast.error(error.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard 
        title="Verify OTP"
        subtitle={`Code sent to ${maskEmail(email)}`}
      >
        <div className="space-y-6">
          <div className="space-y-4">
            <p className="text-sm text-center text-gray-600 dark:text-gray-400">
              Enter the 4-digit code sent to your email
            </p>
            
            <OTPInput
              length={4}
              onComplete={handleOTPComplete}
              disabled={loading}
            />
          </div>
          
          <div className="text-center">
            {canResend ? (
              <button
                onClick={handleResend}
                disabled={loading}
                className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50"
                data-testid="resend-otp-button"
              >
                Resend OTP
              </button>
            ) : (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Resend in <span className="font-medium">{resendTimer}s</span>
              </p>
            )}
          </div>
          
          <LoadingButton
            onClick={() => navigate(type === 'signup' ? '/signup' : '/forgot-password')}
            variant="secondary"
            disabled={loading}
            data-testid="otp-back-button"
          >
            Back
          </LoadingButton>
        </div>
      </AuthCard>
    </AuthLayout>
  );
};

export default VerifyOTP;
