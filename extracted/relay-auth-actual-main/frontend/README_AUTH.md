# Relay Authentication System

## Overview
Production-quality authentication frontend for Relay chat application with complete signup, login, OTP verification, and password reset flows.

## Features

### Authentication Flows
- **Signup**: Name, email, password with strength validation, confirm password
- **Login**: Email/password authentication
- **OTP Verification**: 4-digit code with auto-advance, paste support, resend timer
- **Forgot Password**: Email-based OTP reset flow
- **Reset Password**: New password with strength validation
- **Protected Routes**: Automatic redirect for unauthenticated users

### UI/UX Highlights
- **Background**: #ffefdf (light peach)
- **Layout**: Two-column (left: branding image, right: auth card 440px max-width)
- **Theme**: Auto-detect system preference or use saved theme
- **Responsive**: Mobile-first, hides left panel on small screens
- **Animations**: Smooth transitions, button hover effects
- **Toasts**: Top-right position, 3-second auto-close (Sonner)

### Form Features
- **Real-time Validation**: Email format, password strength, field matching
- **Password Strength Meter**: Weak/Medium/Strong with visual indicators
- **Loading States**: Button spinners, disabled states during API calls
- **Error Handling**: Inline error messages below fields

### OTP Features
- 4 input boxes with auto-advance
- Backspace navigation
- Paste support (full OTP at once)
- Masked email display (d****@example.com)
- 30-second resend countdown timer
- Auto-submit after 4 digits entered

## Technology Stack
- React 19
- React Router DOM 7.5.1
- Tailwind CSS 3.4.17
- Sonner (toasts)
- Lucide React (icons)
- input-otp (OTP inputs)

## File Structure
```
src/
├── pages/
│   ├── Signup.js              # Signup page with password strength
│   ├── Login.js               # Login page
│   ├── VerifyOTP.js          # OTP verification with timer
│   ├── ForgotPassword.js     # Forgot password flow
│   ├── ResetPassword.js      # Reset password with validation
│   └── Home.js               # Protected home page
├── components/
│   ├── auth/
│   │   ├── AuthLayout.js     # Two-column layout with image
│   │   ├── AuthCard.js       # Card wrapper for auth forms
│   │   └── Footer.js         # Copyright footer
│   └── ui/
│       ├── InputField.js     # Text input with validation
│       ├── PasswordInput.js  # Password with show/hide & strength
│       ├── OTPInput.js       # 4-digit OTP input
│       └── LoadingButton.js  # Button with loading state
├── contexts/
│   └── AuthContext.js        # Auth state management
├── services/
│   └── mockAuthService.js    # Mock authentication API
├── utils/
│   └── validation.js         # Validation helpers
└── hooks/
    └── useTheme.js           # Theme detection & switching
```

## Mock Authentication

All authentication is mocked via `mockAuthService.js`. OTP codes are logged to browser console.

### Mock Service Features
- In-memory user storage
- 4-digit OTP generation
- 5-minute OTP expiry
- Realistic API delays (800-1000ms)
- JWT-like token generation

### Testing
1. **Signup**: Use any email/password, check console for OTP
2. **Login**: Use credentials from completed signup
3. **OTP**: Check browser console for generated code
4. **Password Reset**: Same OTP flow as signup

## API Integration Ready

The codebase is structured for easy real API integration:

1. Replace `mockAuthService.js` with real API calls
2. Update `AuthContext.js` to handle real JWT tokens
3. Add HTTP-only cookie support
4. Configure backend endpoint URLs

### Example Real API Integration
```javascript
// Replace in mockAuthService.js
export const authService = {
  signup: async (userData) => {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return response.json();
  },
  // ... other methods
};
```

## Environment Variables
- Theme preference: Stored in `localStorage` as 'theme'
- Auth token: Stored in `localStorage` as 'authToken'
- User data: Stored in `localStorage` as 'userData'

## Responsive Breakpoints
- **Desktop**: Two columns (1024px+)
- **Tablet**: Compressed two columns (768-1023px)
- **Mobile**: Single column, hide left panel (<768px)

## Accessibility
- All inputs have labels and proper ARIA attributes
- Keyboard navigation support
- Focus states on all interactive elements
- Screen reader friendly error messages

## Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge)
- CSS Grid and Flexbox required
- ES6+ JavaScript required

## Footer
© 2026 Relay — built by Daksh Yadav

---

**Note**: This is a frontend-only implementation with mocked authentication. For production use, integrate with a real backend API and implement proper security measures (HTTP-only cookies, CSRF protection, rate limiting, etc.).
