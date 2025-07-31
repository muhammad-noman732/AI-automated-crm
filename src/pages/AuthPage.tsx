import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { signIn, verifyOtp, showOtpInput, mfa } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      console.log('=== LOGIN FLOW START ===');
      console.log('Calling AuthContext signIn method...');
      
      const result = await signIn(email, password);
      
      if (result.error) {
        console.error('Login error:', result.error);
        setErrorMsg(result.error.message);
        setLoading(false);
        return;
      }

      if (result.mfaRequired) {
        console.log('MFA required, OTP input should be shown by AuthContext');
        setLoading(false);
        return;
      }

      if (result.success) {
        console.log('Login successful, navigating to dashboard');
        navigate('/');
        setLoading(false);
      }
    } catch (err) {
      console.error('Login error:', err);
      setErrorMsg('Unexpected error during sign-in.');
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    // Validate passwords match
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      setLoading(false);
      return;
    }

    // Validate password strength
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          },
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      if (data.user && !data.session) {
        // Email confirmation required
        setErrorMsg('Please check your email for a confirmation link');
        setLoading(false);
        return;
      }

      if (data.session) {
        // Auto-confirmed, proceed to login
        console.log('User signed up successfully');
        navigate('/');
        setLoading(false);
      }
    } catch (err) {
      console.error('Signup error:', err);
      setErrorMsg('Unexpected error during sign-up.');
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      console.log('=== OTP VERIFICATION START ===');
      console.log('Calling AuthContext verifyOtp method...');
      
      const result = await verifyOtp(code, mfa.factorId, mfa.challengeId);
      
      if (result.error) {
        console.error('OTP verification error:', result.error);
        setErrorMsg('Invalid OTP: ' + result.error.message);
        setLoading(false);
        return;
      }

      if (result.success) {
        console.log('OTP verification successful, navigating to dashboard');
        navigate('/');
        setLoading(false);
      }
    } catch (err) {
      console.error('OTP verification error:', err);
      setErrorMsg('Error verifying OTP. Please try again.');
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFirstName('');
    setLastName('');
    setErrorMsg('');
    setCode('');
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    resetForm();
  };

  if (showOtpInput) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-md w-full p-6 bg-card shadow-lg rounded-xl">
          <h2 className="text-2xl font-bold mb-4 text-center">Two-Factor Authentication</h2>
          
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800 mb-2">
              <strong>How to get your OTP code:</strong>
            </p>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• Open your authenticator app (Google Authenticator, Authy, etc.)</li>
              <li>• Find the entry for this account</li>
              <li>• Enter the <strong>current 6-digit code</strong> shown in your app</li>
              <li>• <strong>⚠️ Important:</strong> Do NOT use the setup code you used when enabling MFA</li>
              <li>• Each code is valid for 30 seconds only</li>
            </ul>
          </div>
          
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{errorMsg}</p>
            </div>
          )}
          
          <form onSubmit={handleVerifyOtp}>
            <input
              type="text"
              placeholder="6-digit OTP"
              className="w-full p-3 mb-4 border rounded-lg text-center text-lg tracking-widest"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={6}
              pattern="[0-9]{6}"
              required
              autoFocus
            />
            <button
              type="submit"
              className="w-full bg-primary text-primary-foreground py-3 rounded-lg hover:bg-primary/90"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
          
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              <strong>Need help?</strong> Make sure you're using the current code from your authenticator app, not the setup code.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-md w-full p-6 bg-card shadow-lg rounded-xl">
        <h2 className="text-2xl font-bold mb-4 text-center">
          {isLogin ? 'Login' : 'Sign Up'}
        </h2>
        
        {errorMsg && <p className="text-red-500 mb-3 text-center">{errorMsg}</p>}
        
        <form onSubmit={isLogin ? handleLogin : handleSignup}>
          {!isLogin && (
            <div className="grid grid-cols-2 gap-3 mb-3">
              <input
                type="text"
                placeholder="First Name"
                className="w-full p-3 border rounded-lg"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required={!isLogin}
              />
              <input
                type="text"
                placeholder="Last Name"
                className="w-full p-3 border rounded-lg"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required={!isLogin}
              />
            </div>
          )}
          
          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 mb-3 border rounded-lg"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          
          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 mb-3 border rounded-lg"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          
          {!isLogin && (
            <input
              type="password"
              placeholder="Confirm Password"
              className="w-full p-3 mb-4 border rounded-lg"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required={!isLogin}
            />
          )}
          
          <button
            type="submit"
            className="w-full bg-primary text-primary-foreground py-3 rounded-lg hover:bg-primary/90 mb-4"
            disabled={loading}
          >
            {loading 
              ? (isLogin ? 'Logging in...' : 'Signing up...') 
              : (isLogin ? 'Login' : 'Sign Up')
            }
          </button>
        </form>
        
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button
              type="button"
              onClick={toggleMode}
              className="ml-1 text-primary hover:underline"
            >
              {isLogin ? 'Sign up' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
