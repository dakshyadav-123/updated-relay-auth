// Mock authentication service
// Simulates API calls with realistic delays

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock user database (in-memory)
const users = [];
let otpStore = {};

export const mockAuthService = {
  // Signup
  signup: async (userData) => {
    await delay(1000);
    
    // Check if user exists
    const existingUser = users.find(u => u.email === userData.email);
    if (existingUser) {
      throw new Error('User already exists');
    }
    
    // Generate OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    otpStore[userData.email] = {
      otp,
      userData,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
      type: 'signup'
    };
    
    console.log(`[MOCK OTP] Signup OTP for ${userData.email}: ${otp}`);
    
    return {
      success: true,
      message: 'OTP sent successfully',
      email: userData.email
    };
  },
  
  // Verify OTP
  verifyOTP: async (email, otp) => {
    await delay(800);
    
    const storedData = otpStore[email];
    if (!storedData) {
      throw new Error('OTP expired or invalid');
    }
    
    if (storedData.expiresAt < Date.now()) {
      delete otpStore[email];
      throw new Error('OTP expired');
    }
    
    if (storedData.otp !== otp) {
      throw new Error('Invalid OTP');
    }
    
    // If signup verification, create user
    if (storedData.type === 'signup') {
      const newUser = {
        id: Date.now().toString(),
        ...storedData.userData,
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      delete otpStore[email];
      
      // Return mock JWT
      const token = btoa(JSON.stringify({ userId: newUser.id, email: newUser.email }));
      return {
        success: true,
        token,
        user: { id: newUser.id, email: newUser.email, name: newUser.name }
      };
    }
    
    // If password reset verification
    if (storedData.type === 'reset') {
      return {
        success: true,
        email,
        resetToken: btoa(email + Date.now())
      };
    }
    
    throw new Error('Invalid OTP type');
  },
  
  // Login
  login: async (email, password) => {
    await delay(1000);
    
    const user = users.find(u => u.email === email);
    if (!user) {
      throw new Error('Invalid email or password');
    }
    
    if (user.password !== password) {
      throw new Error('Invalid email or password');
    }
    
    const token = btoa(JSON.stringify({ userId: user.id, email: user.email }));
    return {
      success: true,
      token,
      user: { id: user.id, email: user.email, name: user.name }
    };
  },
  
  // Forgot password
  forgotPassword: async (email) => {
    await delay(1000);
    
    const user = users.find(u => u.email === email);
    if (!user) {
      // Don't reveal if user exists
      throw new Error('If this email exists, an OTP has been sent');
    }
    
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    otpStore[email] = {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,
      type: 'reset'
    };
    
    console.log(`[MOCK OTP] Reset OTP for ${email}: ${otp}`);
    
    return {
      success: true,
      message: 'OTP sent successfully',
      email
    };
  },
  
  // Reset password
  resetPassword: async (email, newPassword, resetToken) => {
    await delay(1000);
    
    const user = users.find(u => u.email === email);
    if (!user) {
      throw new Error('User not found');
    }
    
    user.password = newPassword;
    return {
      success: true,
      message: 'Password reset successfully'
    };
  },
  
  // Resend OTP
  resendOTP: async (email) => {
    await delay(800);
    
    const storedData = otpStore[email];
    if (!storedData) {
      throw new Error('No OTP request found');
    }
    
    const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
    otpStore[email] = {
      ...storedData,
      otp: newOtp,
      expiresAt: Date.now() + 5 * 60 * 1000
    };
    
    console.log(`[MOCK OTP] Resent OTP for ${email}: ${newOtp}`);
    
    return {
      success: true,
      message: 'OTP resent successfully'
    };
  }
};
