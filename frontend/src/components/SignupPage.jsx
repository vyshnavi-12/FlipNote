import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, Check, ArrowLeft, Loader } from 'lucide-react';

const SignupPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form validation
  const validateForm = () => {
    if (!fullName.trim()) {
      setError('Full name is required');
      return false;
    }
    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters');
      return false;
    }
    if (!email) {
      setError('Email is required');
      return false;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address');
      return false;
    }
    if (!password) {
      setError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (!acceptTerms) {
      setError('Please accept the Terms of Service and Privacy Policy');
      return false;
    }
    return true;
  };

  // Handle form submission
  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          fullName: fullName.trim(), 
          email: email.toLowerCase().trim(), 
          password 
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('token', data.data.token);
          window.localStorage.setItem('user', JSON.stringify(data.data.user));
        }
        setSuccess('Account created successfully! Redirecting...');
        setTimeout(() => {
          if (typeof window !== 'undefined') {
            window.location.href = '/dashboard';
          }
        }, 1500);
      } else {
        setError(data.message || 'Failed to create account. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
      console.error('Signup error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Dummy Google login handler
  const handleGoogleLogin = () => {
    console.log("Google login clicked (not implemented yet).");
    alert("Google login coming soon!");
  };

  return (
    <div className="min-h-screen bg-white text-[#28282B] font-['Inter',sans-serif] flex items-center justify-center p-6 relative">
      {/* Back Button - Fixed top right */}
      <div className="absolute top-6 right-6">
        <a
          href="/"
          className="flex items-center space-x-2 border border-black text-black px-4 py-2 hover:bg-black hover:text-white transition-all duration-300 transform hover:scale-105 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </a>
      </div>

      <div className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="text-center">
          <a href="/" className="text-2xl font-medium text-black mb-8 inline-block">Flipnote</a>
        </div>

        {/* Signup Form Container */}
        <div className="border border-black p-8 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-medium text-black">Create your account</h2>
            <p className="text-gray-600">Get started with your free account</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 text-sm">
              {success}
            </div>
          )}

          <div className="space-y-4">
            {/* Full Name Field */}
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-none focus:border-black focus:outline-none transition-colors duration-200 bg-white text-black placeholder-gray-500"
                disabled={isLoading}
              />
            </div>

            {/* Email Field */}
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-none focus:border-black focus:outline-none transition-colors duration-200 bg-white text-black placeholder-gray-500"
                disabled={isLoading}
              />
            </div>

            {/* Password Field */}
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Create password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-12 py-3 border border-gray-200 rounded-none focus:border-black focus:outline-none transition-colors duration-200 bg-white text-black placeholder-gray-500"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {/* Password Strength Indicator */}
            {password && (
              <div className="text-xs text-gray-600 space-y-1">
                <div className={`${password.length >= 6 ? 'text-green-600' : 'text-red-600'}`}>
                  ✓ At least 6 characters
                </div>
              </div>
            )}

            {/* Terms Checkbox */}
            <div className="flex items-start space-x-3 py-2">
              <button
                type="button"
                onClick={() => setAcceptTerms(!acceptTerms)}
                disabled={isLoading}
                className={`mt-1 w-5 h-5 border border-gray-300 flex items-center justify-center transition-all duration-200 ${
                  acceptTerms 
                    ? 'bg-black border-black' 
                    : 'hover:border-gray-400'
                } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {acceptTerms && <Check className="w-3 h-3 text-white" />}
              </button>
              <div className="text-sm text-gray-600 leading-relaxed">
                I agree to the{' '}
                <button className="text-black hover:underline">Terms of Service</button>{' '}
                and{' '}
                <button className="text-black hover:underline">Privacy Policy</button>
              </div>
            </div>

            {/* Sign Up Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!acceptTerms || isLoading}
              className={`w-full py-3 font-medium transition-colors duration-200 flex items-center justify-center ${
                acceptTerms && !isLoading
                  ? 'bg-black text-white hover:bg-gray-800'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin mr-2" />
                  Creating account...
                </>
              ) : (
                'Create account'
              )}
            </button>

            {/* Divider */}
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">or</span>
              </div>
            </div>

            {/* Social Login - Google enabled */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center space-x-3 py-3 px-4 border border-gray-200 hover:bg-gray-50 transition"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="text-gray-700 font-medium">Continue with Google</span>
              </button>
            </div>

            {/* Sign In Link */}
            <div className="text-center pt-4">
              <p className="text-gray-600">
                Already have an account?{' '}
                <a href="/sign-in" className="text-black hover:underline font-medium">
                  Sign in
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
