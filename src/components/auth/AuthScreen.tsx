'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, AlertCircle, CheckCircle2, ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';

type AuthMode = 'signin' | 'signup' | 'forgot';

const GOOGLE_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured:
    'Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local to enable Continue with Google.',
  google_state_mismatch: 'Google sign-in security check failed. Please try again.',
  google_unverified_email: 'Your Google account email must be verified to sign in.',
  google_auth_failed: 'Google sign-in could not be completed. Please try again.',
  google_token_exchange_failed: 'Failed to verify Google authorization code.',
  google_token_missing: 'Google did not return an access token.',
  google_profile_failed: 'Unable to retrieve your Google profile details.',
};

function GoogleIcon() {
  return (
    <svg className="w-4.5 h-4.5 flex-none" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export const AuthScreen: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/';
  const safeNext = nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/';

  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  useEffect(() => {
    const errKey = searchParams.get('error');
    if (errKey) {
      setErrorMsg(GOOGLE_ERROR_MESSAGES[errKey] || 'Authentication failed. Please try again.');
    }
  }, [searchParams]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setSuccessMsg(null);
    setDevResetUrl(null);
    setShowPassword(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setDevResetUrl(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setLoading(true);
      try {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: trimmedEmail }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || 'Unable to process request.');
        } else {
          setSuccessMsg(data.message || 'If an account exists, a password reset link has been sent.');
          if (data.devResetUrl) {
            setDevResetUrl(data.devResetUrl);
          }
        }
      } catch {
        setErrorMsg('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (password.length < 8 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
        setErrorMsg('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
        return;
      }
    } else if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/signin';
      const payload =
        mode === 'signup'
          ? { email: trimmedEmail, fullName: fullName.trim(), password }
          : { email: trimmedEmail, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Authentication failed.');
        setLoading(false);
        return;
      }

      router.replace(safeNext);
      router.refresh();
    } catch {
      setErrorMsg('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full relative flex items-center justify-center lg:justify-start bg-slate-100 bg-cover bg-center overflow-hidden p-4 sm:p-8 lg:pl-16 xl:pl-24 pt-28 lg:pt-10 font-sans"
      style={{
        backgroundImage: "url('/images/auth-arch-bg.jpg')",
      }}
    >
      {/* Top-Left VVA Orange Logo matching reference */}
      <div className="absolute top-7 left-6 sm:left-12 lg:left-16 xl:left-24 z-20">
        <img
          src="/images/vva-auth-logo.png"
          alt="VVA"
          className="h-11 sm:h-14 w-auto object-contain select-none"
        />
      </div>

      {/* Left Crisp White Auth Card matching reference image */}
      <div className="relative z-10 w-full max-w-[490px] bg-white/95 backdrop-blur-xl border border-white rounded-3xl shadow-[0_24px_60px_-15px_rgba(15,23,42,0.16)] p-8 sm:p-11">
        {mode === 'forgot' ? (
          <div>
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </button>
            <h2 className="font-heading text-2xl font-bold text-slate-900 text-center">
              Forgot Password
            </h2>
            <p className="text-xs text-slate-600 text-center mt-1.5 mb-6">
              Enter your email address and we&apos;ll send you a secure reset link.
            </p>
          </div>
        ) : (
          <>
            <h2 className="font-heading text-[28px] font-bold text-slate-900 text-center tracking-tight mb-6">
              {mode === 'signin' ? 'Welcome Back' : 'Create an account'}
            </h2>

            {/* Continue with Google */}
            <a
              href="/api/auth/google"
              className="w-full h-12 rounded-xl border border-slate-300/90 bg-white/75 hover:bg-white text-slate-800 text-sm font-medium flex items-center justify-center gap-2.5 transition-all shadow-2xs"
            >
              <span>{mode === 'signin' ? 'Continue with Google' : 'Create account with Google'}</span>
              <GoogleIcon />
            </a>

            {/* OR Separator */}
            <div className="relative my-5 flex items-center justify-center">
              <div className="border-t border-slate-400/50 w-full" />
              <span className="px-3 text-xs font-medium text-slate-600">
                {mode === 'signin' ? 'OR' : 'Or'}
              </span>
              <div className="border-t border-slate-400/50 w-full" />
            </div>
          </>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50/95 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-none mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50/95 border border-emerald-200 text-emerald-700 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 flex-none mt-0.5" />
              <span>{successMsg}</span>
            </div>
            {devResetUrl && (
              <a
                href={devResetUrl}
                className="inline-block font-semibold text-[#4B23D4] underline underline-offset-2 hover:text-[#3B18B8] break-all"
              >
                Open Password Reset Link →
              </a>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-slate-600 mb-1.5">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-300/90 bg-white/45 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#4B23D4]/30 focus:border-[#4B23D4] transition-all"
            />
          </div>

          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-medium text-slate-600 mb-1.5">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300/90 bg-white/45 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#4B23D4]/30 focus:border-[#4B23D4] transition-all"
              />
            </div>
          )}

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="auth-password" className="block text-xs font-medium text-slate-600">
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs font-semibold text-[#4B23D4] hover:text-[#3B18B8] cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'Create your password' : 'Enter your password'}
                  className="w-full h-11 pl-3.5 pr-10 rounded-xl border border-slate-300/90 bg-white/45 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#4B23D4]/30 focus:border-[#4B23D4] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
              {mode === 'signup' && (
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Minimum 8 characters with uppercase, lowercase, and a number.
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-full bg-[#4B23D4] hover:bg-[#3B18B8] disabled:opacity-60 text-white text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {mode === 'signin'
                ? 'Sign In'
                : mode === 'signup'
                ? 'Create an account'
                : 'Send Reset Link'}
            </span>
          </button>
        </form>

        {mode !== 'forgot' && (
          <p className="text-xs text-slate-700 text-center mt-5">
            {mode === 'signin' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-semibold text-[#4B23D4] underline underline-offset-2 hover:text-[#3B18B8] cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="font-semibold text-[#4B23D4] underline underline-offset-2 hover:text-[#3B18B8] cursor-pointer"
                >
                  Sign In
                </button>
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
};
