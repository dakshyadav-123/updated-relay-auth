import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import AuthLayout from '@/components/auth/AuthLayout';
import AuthCard from '@/components/auth/AuthCard';
import PasswordInput from '@/components/ui/PasswordInput';
import LoadingButton from '@/components/ui/LoadingButton';
import { validatePassword, validateConfirmPassword, getPasswordStrength } from '@/utils/validation';
import { mockAuthService } from '@/services/mockAuthService';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const email = location.state?.email;
  const resetToken = location.state?.resetToken;
  
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!email || !resetToken) {
      navigate('/forgot-password');
    }
  }, [email, resetToken, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (touched[name]) {
      validateField(name, value);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, value);
  };

  const validateField = (name, value) => {
    let error = '';
    
    if (name === 'password') {
      error = validatePassword(value);
      if (!error) {
        const { strength } = getPasswordStrength(value);
        if (strength === 'weak') {
          error = 'Please use a stronger password';
        }
      }
    } else if (name === 'confirmPassword') {
      error = validateConfirmPassword(formData.password, value);
    }
    
    setErrors(prev => ({ ...prev, [name]: error }));
    return error;
  };

  const validateForm = () => {
    const newErrors = {};
    
    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      newErrors.password = passwordError;
    } else {
      const { strength } = getPasswordStrength(formData.password);
      if (strength === 'weak') {
        newErrors.password = 'Please use a stronger password';
      }
    }
    
    const confirmError = validateConfirmPassword(formData.password, formData.confirmPassword);
    if (confirmError) newErrors.confirmPassword = confirmError;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setTouched({ password: true, confirmPassword: true });
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      await mockAuthService.resetPassword(email, formData.password, resetToken);
      toast.success('Password reset successfully');
      navigate('/login');
    } catch (error) {
      toast.error(error.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard 
        title="Reset Password"
        subtitle="Create a new password for your account."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordInput
            id="password"
            name="password"
            label="New Password"
            placeholder="Enter new password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.password && errors.password}
            showStrength
            disabled={loading}
            data-testid="reset-password-input"
          />
          
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm Password"
            placeholder="Confirm new password"
            value={formData.confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.confirmPassword && errors.confirmPassword}
            disabled={loading}
            data-testid="reset-confirm-password-input"
          />
          
          <LoadingButton
            type="submit"
            loading={loading}
            loadingText="Resetting password..."
            data-testid="reset-password-submit-button"
          >
            Reset Password
          </LoadingButton>
        </form>
      </AuthCard>
    </AuthLayout>
  );
};

export default ResetPassword;
