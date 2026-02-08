import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import AuthLayout from '@/components/auth/AuthLayout';
import AuthCard from '@/components/auth/AuthCard';
import InputField from '@/components/ui/InputField';
import PasswordInput from '@/components/ui/PasswordInput';
import LoadingButton from '@/components/ui/LoadingButton';
import { validateEmail, validatePassword, validateConfirmPassword, getPasswordStrength } from '@/utils/validation';
import { mockAuthService } from '@/services/mockAuthService';

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Real-time validation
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
    
    switch (name) {
      case 'name':
        if (!value.trim()) error = 'Name is required';
        break;
      case 'email':
        if (!value) {
          error = 'Email is required';
        } else if (!validateEmail(value)) {
          error = 'Invalid email format';
        }
        break;
      case 'password':
        error = validatePassword(value);
        if (!error) {
          const { strength } = getPasswordStrength(value);
          if (strength === 'weak') {
            error = 'Please use a stronger password';
          }
        }
        break;
      case 'confirmPassword':
        error = validateConfirmPassword(formData.password, value);
        break;
      default:
        break;
    }
    
    setErrors(prev => ({ ...prev, [name]: error }));
    return error;
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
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
    
    // Mark all fields as touched
    setTouched({ name: true, email: true, password: true, confirmPassword: true });
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      const { email } = await mockAuthService.signup({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      
      // Store email in sessionStorage for page refresh persistence
      sessionStorage.setItem('otpEmail', email);
      sessionStorage.setItem('otpType', 'signup');
      toast.success('Account created! OTP sent to your email');
      navigate('/verify-otp', { state: { email, type: 'signup' } });
    } catch (error) {
      toast.error(error.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard 
        title="Welcome to Relay!"
        subtitle="Fast, reliable, real-time messaging."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            id="name"
            name="name"
            label="Name"
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.name && errors.name}
            disabled={loading}
            data-testid="signup-name-input"
          />
          
          <InputField
            id="email"
            name="email"
            type="email"
            label="Email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.email && errors.email}
            disabled={loading}
            data-testid="signup-email-input"
          />
          
          <PasswordInput
            id="password"
            name="password"
            label="Password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.password && errors.password}
            showStrength
            disabled={loading}
            data-testid="signup-password-input"
          />
          
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm Password"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.confirmPassword && errors.confirmPassword}
            disabled={loading}
            data-testid="signup-confirm-password-input"
          />
          
          <LoadingButton
            type="submit"
            loading={loading}
            loadingText="Creating account..."
            data-testid="signup-submit-button"
          >
            Sign Up
          </LoadingButton>
        </form>
        
        <div className="text-center text-sm">
          <span className="text-gray-600 dark:text-gray-400">Already have an account? </span>
          <Link 
            to="/login" 
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
            data-testid="signup-login-link"
          >
            Log in
          </Link>
        </div>
      </AuthCard>
    </AuthLayout>
  );
};

export default Signup;
