import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import AuthLayout from '@/components/auth/AuthLayout';
import AuthCard from '@/components/auth/AuthCard';
import InputField from '@/components/ui/InputField';
import LoadingButton from '@/components/ui/LoadingButton';
import { validateEmail } from '@/utils/validation';
import { mockAuthService } from '@/services/mockAuthService';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setEmail(e.target.value);
    if (touched) {
      validateField(e.target.value);
    }
  };

  const handleBlur = () => {
    setTouched(true);
    validateField(email);
  };

  const validateField = (value) => {
    let err = '';
    if (!value) {
      err = 'Email is required';
    } else if (!validateEmail(value)) {
      err = 'Invalid email format';
    }
    setError(err);
    return !err;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    
    if (!validateField(email)) return;
    
    setLoading(true);
    
    try {
      await mockAuthService.forgotPassword(email);
      // Store email in sessionStorage for page refresh persistence
      sessionStorage.setItem('otpEmail', email);
      sessionStorage.setItem('otpType', 'reset');
      toast.success('If this email exists, an OTP has been sent');
      navigate('/verify-otp', { state: { email, type: 'reset' } });
    } catch (error) {
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard 
        title="Forgot Password?"
        subtitle="Enter your email to receive a reset code."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            id="email"
            name="email"
            type="email"
            label="Email"
            placeholder="Enter your email"
            value={email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched && error}
            disabled={loading}
            data-testid="forgot-password-email-input"
          />
          
          <LoadingButton
            type="submit"
            loading={loading}
            loadingText="Sending OTP..."
            data-testid="forgot-password-submit-button"
          >
            Send OTP
          </LoadingButton>
        </form>
        
        <div className="text-center text-sm">
          <span className="text-gray-600 dark:text-gray-400">Remember your password? </span>
          <Link 
            to="/login" 
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
            data-testid="forgot-password-login-link"
          >
            Log in
          </Link>
        </div>
      </AuthCard>
    </AuthLayout>
  );
};

export default ForgotPassword;
