import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { LogoIcon } from '@/components/landing/BrandIcons';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { signIn, verifyOtp, showOtpInput, mfa } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await signIn(email, password);
      if (result.error) {
        toast.error(result.error.message || 'Login failed');
        setLoading(false);
        return;
      }
      if (result.mfaRequired) {
        toast.info('Two-factor authentication required');
        setLoading(false);
        return;
      }
      if (result.success) {
        toast.success('Welcome back!');
        navigate('/dashboard');
        setLoading(false);
      }
    } catch {
      toast.error('Unexpected error during sign-in.');
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const redirectUrl = import.meta.env.VITE_FRONTEND_URL
        ? `${import.meta.env.VITE_FRONTEND_URL}/auth`
        : `${window.location.origin}/auth`;

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { first_name: firstName, last_name: lastName },
          emailRedirectTo: redirectUrl,
        },
      });

      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }
      if (data.user && !data.session) {
        toast.success('Check your email for a confirmation link');
        setLoading(false);
        return;
      }
      if (data.session) {
        toast.success('Account created!');
        navigate('/dashboard');
        setLoading(false);
      }
    } catch {
      toast.error('Unexpected error during sign-up.');
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await verifyOtp(code, mfa.factorId!, mfa.challengeId!);
      if (result.error) {
        toast.error('Invalid code: ' + result.error.message);
        setLoading(false);
        return;
      }
      if (result.success) {
        toast.success('Verified!');
        navigate('/dashboard');
        setLoading(false);
      }
    } catch {
      toast.error('Error verifying code. Please try again.');
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmail(''); setPassword(''); setConfirmPassword('');
    setFirstName(''); setLastName(''); setCode('');
  };

  const toggleMode = () => { setIsLogin(!isLogin); resetForm(); };

  // ── MFA / OTP Screen ─────────────────────────────────────────────────────
  if (showOtpInput) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <Link to="/" className="inline-flex items-center gap-2 mb-8">
              <LogoIcon />
              <span className="text-sm font-semibold">EngageFlow Sync</span>
            </Link>
            <h1 className="text-2xl font-semibold mt-6">Two-factor authentication</h1>
            <p className="text-muted-foreground text-sm mt-2">
              Enter the 6-digit code from your authenticator app.
            </p>
          </div>

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <input
              type="text"
              placeholder="000 000"
              className="w-full h-12 bg-background border border-input rounded-lg text-center text-2xl tracking-[0.5em] font-mono focus:outline-none focus:ring-2 focus:ring-ring transition-all placeholder:text-muted-foreground/40"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={6}
              pattern="[0-9]{6}"
              required
              autoFocus
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Verifying…' : 'Confirm'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ── Login / Signup Screen ─────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center gap-2">
            <LogoIcon />
            <span className="text-sm font-semibold">EngageFlow Sync</span>
          </Link>
          <h1 className="text-2xl font-semibold mt-6">
            {isLogin ? 'Sign in to your account' : 'Create an account'}
          </h1>
          <p className="text-muted-foreground text-sm mt-2">
            {isLogin
              ? 'Welcome back. Enter your details below.'
              : 'Get started — it only takes a minute.'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={isLogin ? handleLogin : handleSignup} className="space-y-3">

          {!isLogin && (
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="First name"
                className="h-11 bg-background border border-input rounded-lg px-3 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Last name"
                className="h-11 bg-background border border-input rounded-lg px-3 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          )}

          <input
            type="email"
            placeholder="Email address"
            className="w-full h-11 bg-background border border-input rounded-lg px-3 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full h-11 bg-background border border-input rounded-lg px-3 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {!isLogin && (
            <input
              type="password"
              placeholder="Confirm password"
              className="w-full h-11 bg-background border border-input rounded-lg px-3 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 mt-1 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-opacity disabled:opacity-50"
          >
            {loading
              ? (isLogin ? 'Signing in…' : 'Creating account…')
              : (isLogin ? 'Sign in' : 'Create account')}
          </button>
        </form>

        {/* Toggle */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={toggleMode}
            className="text-foreground font-medium underline-offset-4 hover:underline"
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </p>

      </div>
    </div>
  );
};

export default AuthPage;
