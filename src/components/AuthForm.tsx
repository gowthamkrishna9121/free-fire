import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Mail,
} from 'lucide-react';
import {
  confirmPasswordReset,
  getPasswordStrength,
  requestPasswordReset,
  signInWithEmail,
  signUpWithEmail,
} from '../lib/authStore';
import {
  PLAYER_REGIONS,
  type AuthView,
  type ResetToken,
  type SafeUser,
} from '../types/auth';
import { GoogleIcon } from './GoogleSignInModal';

interface AuthFormProps {
  view: AuthView;
  onChangeView: (view: AuthView) => void;
  onAuthenticated: (user: SafeUser) => void;
  onOpenGoogleModal: () => void;
}

const INPUT_CLASS =
  'w-full h-11 px-3.5 rounded-lg bg-[#14171D] border border-white/10 text-[15px] text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/25 transition-colors';

const LABEL_CLASS = 'block text-xs font-medium text-[#D4D4D8] mb-1.5';

export function AuthForm({
  view,
  onChangeView,
  onAuthenticated,
  onOpenGoogleModal,
}: AuthFormProps) {
  // Shared fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [regionId, setRegionId] = useState('ind');
  const [remember, setRemember] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Recovery flow
  const [resetToken, setResetToken] = useState<ResetToken | null>(null);
  const [recoveryCode, setRecoveryCode] = useState('');

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [errorHint, setErrorHint] = useState<'signup' | 'google' | null>(null);
  const [notice, setNotice] = useState('');

  const strength = getPasswordStrength(password);

  const switchView = (nextView: AuthView) => {
    setError('');
    setErrorHint(null);
    setNotice('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    if (nextView === 'login' || nextView === 'signup') {
      setPassword('');
      setConfirmPassword('');
    }
    if (nextView === 'forgot') {
      setRecoveryCode('');
    }
    onChangeView(nextView);
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setErrorHint(null);
    setNotice('');
    setSubmitting(true);

    try {
      const result = await signInWithEmail({ email, password, remember });
      if (result.error) {
        setError(result.error);
        if (result.code === 'not_found') setErrorHint('signup');
        if (result.code === 'google_only') setErrorHint('google');
        return;
      }
      if (result.user) onAuthenticated(result.user);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setErrorHint(null);
    setNotice('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptTerms) {
      setError('Accept the Terms of Service and Privacy Policy to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await signUpWithEmail({
        nickname,
        email,
        password,
        regionId,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.user) onAuthenticated(result.user);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setErrorHint(null);
    setNotice('');

    const result = requestPasswordReset(email);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.token) {
      setResetToken(result.token);
      setRecoveryCode('');
      setPassword('');
      setConfirmPassword('');
      setNotice('A 6-digit recovery code has been generated for this browser.');
      onChangeView('reset');
    }
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (password !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await confirmPasswordReset({
        email: resetToken?.email || email,
        code: recoveryCode,
        newPassword: password,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.user) onAuthenticated(result.user);
    } finally {
      setSubmitting(false);
    }
  };

  const strengthColor =
    strength.score <= 1
      ? 'bg-red-500'
      : strength.score === 2
      ? 'bg-amber-500'
      : strength.score === 3
      ? 'bg-orange-400'
      : 'bg-emerald-500';

  const headingCopy: Record<AuthView, { title: string; subtitle: string }> = {
    login: {
      title: 'Sign in',
      subtitle: 'Enter your email and password to access your Free Fire profile.',
    },
    signup: {
      title: 'Create account',
      subtitle: 'Register a new player profile to get your unique UID.',
    },
    forgot: {
      title: 'Reset password',
      subtitle:
        'Enter the email linked to your account to receive a 6-digit recovery code.',
    },
    reset: {
      title: 'Set a new password',
      subtitle: `Verify the recovery code for ${resetToken?.email || email}.`,
    },
  };

  return (
    <div key={view} className="w-full max-w-[420px] animate-panel-enter">
      {/* Back navigation on recovery views */}
      {(view === 'forgot' || view === 'reset') && (
        <button
          type="button"
          onClick={() => switchView(view === 'reset' ? 'forgot' : 'login')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A6B0] hover:text-[#F4F4F5] transition-colors mb-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{view === 'reset' ? 'Back' : 'Back to sign in'}</span>
        </button>
      )}

      {/* Heading */}
      <div className="mb-7">
        <h1 className="font-display font-bold text-[2.5rem] leading-[1.02] tracking-[-0.01em] text-[#F4F4F5]">
          {headingCopy[view].title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#A1A6B0]">
          {headingCopy[view].subtitle}
        </p>
      </div>

      {/* Mode segmented tab switcher for Sign in / Sign up */}
      {(view === 'login' || view === 'signup') && (
        <div
          className="grid grid-cols-2 p-1 rounded-lg bg-[#14171D] border border-white/8 mb-6"
          role="tablist"
          aria-label="Account mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'login'}
            onClick={() => switchView('login')}
            className={`h-9 rounded-md text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] whitespace-nowrap ${
              view === 'login'
                ? 'bg-[#222630] text-[#F4F4F5] shadow-sm'
                : 'text-[#A1A6B0] hover:text-[#E4E4E7]'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'signup'}
            onClick={() => switchView('signup')}
            className={`h-9 rounded-md text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] whitespace-nowrap ${
              view === 'signup'
                ? 'bg-[#222630] text-[#F4F4F5] shadow-sm'
                : 'text-[#A1A6B0] hover:text-[#E4E4E7]'
            }`}
          >
            Create account
          </button>
        </div>
      )}

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg bg-red-500/10 border border-red-500/25 px-3.5 py-3 text-xs leading-relaxed text-red-200"
        >
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <p>{error}</p>
            {errorHint === 'signup' && (
              <button
                type="button"
                onClick={() => switchView('signup')}
                className="font-semibold text-[#FF8A5B] hover:underline cursor-pointer"
              >
                Create an account with this email
              </button>
            )}
            {errorHint === 'google' && (
              <button
                type="button"
                onClick={onOpenGoogleModal}
                className="font-semibold text-[#FF8A5B] hover:underline cursor-pointer"
              >
                Open Google Sign-In
              </button>
            )}
          </div>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-3 text-xs leading-relaxed text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      {/* LOGIN FORM */}
      {view === 'login' && (
        <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className={LABEL_CLASS}>
              Email address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="player@example.com"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-xs font-medium text-[#D4D4D8]">
                Password
              </label>
              <button
                type="button"
                onClick={() => switchView('forgot')}
                className="text-xs font-medium text-[#FF8A5B] hover:text-[#FFA27A] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter your password"
                className={`${INPUT_CLASS} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[#A1A6B0] hover:text-[#F4F4F5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded-r-lg"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-4 h-4 rounded border-white/20 bg-[#14171D] accent-[#FF5A1F] cursor-pointer"
            />
            <span className="text-xs text-[#C4C8D0]">Keep me signed in</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF5A1F] hover:bg-[#FF6E38] disabled:opacity-60 disabled:cursor-not-allowed text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0B0D]"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in…</span>
              </>
            ) : (
              <span>Sign in</span>
            )}
          </button>
        </form>
      )}

      {/* SIGN UP FORM */}
      {view === 'signup' && (
        <form onSubmit={handleSignupSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="signup-nickname" className={LABEL_CLASS}>
                In-game nickname
              </label>
              <input
                id="signup-nickname"
                type="text"
                maxLength={24}
                required
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  if (error) setError('');
                }}
                placeholder="GhostStrike"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="signup-region" className={LABEL_CLASS}>
                Server region
              </label>
              <select
                id="signup-region"
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
                className={`${INPUT_CLASS} cursor-pointer`}
              >
                {PLAYER_REGIONS.map((region) => (
                  <option
                    key={region.id}
                    value={region.id}
                    className="bg-[#14171D] text-[#F4F4F5]"
                  >
                    {region.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="signup-email" className={LABEL_CLASS}>
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="player@example.com"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="signup-password" className={LABEL_CLASS}>
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="At least 8 characters"
                className={`${INPUT_CLASS} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[#A1A6B0] hover:text-[#F4F4F5] transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {password.length > 0 && (
              <div className="mt-2.5 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#A1A6B0]">Password strength</span>
                  <span className="font-medium text-[#E4E4E7]">
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[0, 1, 2, 3].map((step) => (
                    <div
                      key={step}
                      className={`h-1 rounded-full transition-colors ${
                        step < strength.score ? strengthColor : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                  {[
                    { ok: strength.checks.length, text: '8+ chars' },
                    { ok: strength.checks.uppercase, text: 'Uppercase' },
                    { ok: strength.checks.number, text: 'Number' },
                    { ok: strength.checks.symbol, text: 'Symbol' },
                  ].map((item) => (
                    <span
                      key={item.text}
                      className={`inline-flex items-center gap-1 ${
                        item.ok ? 'text-emerald-400' : 'text-[#6B7280]'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      {item.text}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="signup-confirm" className={LABEL_CLASS}>
              Confirm password
            </label>
            <div className="relative">
              <input
                id="signup-confirm"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Re-enter your password"
                className={`${INPUT_CLASS} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[#A1A6B0] hover:text-[#F4F4F5] transition-colors cursor-pointer"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => {
                setAcceptTerms(e.target.checked);
                if (error) setError('');
              }}
              className="mt-0.5 w-4 h-4 rounded border-white/20 bg-[#14171D] accent-[#FF5A1F] cursor-pointer shrink-0"
            />
            <span className="text-xs leading-relaxed text-[#A1A6B0]">
              I agree to the{' '}
              <span className="text-[#E4E4E7]">Terms of Service</span> and{' '}
              <span className="text-[#E4E4E7]">Privacy Policy</span>.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF5A1F] hover:bg-[#FF6E38] disabled:opacity-60 disabled:cursor-not-allowed text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0B0D]"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating account…</span>
              </>
            ) : (
              <span>Create account</span>
            )}
          </button>
        </form>
      )}

      {/* FORGOT PASSWORD FORM */}
      {view === 'forgot' && (
        <form onSubmit={handleForgotSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="forgot-email" className={LABEL_CLASS}>
              Registered email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-3.5 pointer-events-none" />
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="player@example.com"
                className={`${INPUT_CLASS} pl-10`}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 inline-flex items-center justify-center rounded-lg bg-[#FF5A1F] hover:bg-[#FF6E38] text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0B0D]"
          >
            Send reset code
          </button>
        </form>
      )}

      {/* RESET PASSWORD VERIFICATION FORM */}
      {view === 'reset' && (
        <form onSubmit={handleResetSubmit} className="space-y-4" noValidate>
          {resetToken && (
            <div className="rounded-lg bg-[#14171D] border border-white/10 px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-[#A1A6B0]">
                  Local preview recovery code
                </p>
                <p className="font-mono text-lg font-medium tracking-[0.2em] text-[#FF8A5B] tabular-nums mt-0.5">
                  {resetToken.code}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRecoveryCode(resetToken.code)}
                className="h-8 px-3 rounded-md bg-white/8 hover:bg-white/14 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer whitespace-nowrap"
              >
                Auto-fill
              </button>
            </div>
          )}

          <div>
            <label htmlFor="reset-code" className={LABEL_CLASS}>
              6-digit recovery code
            </label>
            <input
              id="reset-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={recoveryCode}
              onChange={(e) => {
                setRecoveryCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (error) setError('');
              }}
              placeholder="000000"
              className={`${INPUT_CLASS} font-mono tracking-[0.24em] tabular-nums`}
            />
          </div>

          <div>
            <label htmlFor="reset-new-password" className={LABEL_CLASS}>
              New password
            </label>
            <div className="relative">
              <input
                id="reset-new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="At least 8 characters"
                className={`${INPUT_CLASS} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[#A1A6B0] hover:text-[#F4F4F5] transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="reset-confirm-password" className={LABEL_CLASS}>
              Confirm new password
            </label>
            <input
              id="reset-confirm-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="Re-enter your new password"
              className={INPUT_CLASS}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF5A1F] hover:bg-[#FF6E38] disabled:opacity-60 text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating password…</span>
              </>
            ) : (
              <span>Update password</span>
            )}
          </button>
        </form>
      )}

      {/* Divider + Google Sign-In on login & signup */}
      {(view === 'login' || view === 'signup') && (
        <>
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-[#7E8594]">or</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <button
            type="button"
            onClick={onOpenGoogleModal}
            className="w-full h-11 inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#161920] hover:bg-[#1D212A] border border-white/12 text-sm font-medium text-[#F4F4F5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0B0D]"
          >
            <GoogleIcon className="w-4 h-4" />
            <span>
              {view === 'login' ? 'Continue with Google' : 'Sign up with Google'}
            </span>
          </button>
        </>
      )}

      {/* Bottom contextual footer switch */}
      <div className="mt-7 text-center text-xs text-[#A1A6B0]">
        {view === 'login' && (
          <>
            New to Free Fire?{' '}
            <button
              type="button"
              onClick={() => switchView('signup')}
              className="font-semibold text-[#F4F4F5] hover:text-[#FF8A5B] transition-colors cursor-pointer"
            >
              Create an account
            </button>
          </>
        )}
        {view === 'signup' && (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => switchView('login')}
              className="font-semibold text-[#F4F4F5] hover:text-[#FF8A5B] transition-colors cursor-pointer"
            >
              Sign in
            </button>
          </>
        )}
        {view === 'forgot' && (
          <>
            Remember your password?{' '}
            <button
              type="button"
              onClick={() => switchView('login')}
              className="font-semibold text-[#F4F4F5] hover:text-[#FF8A5B] transition-colors cursor-pointer"
            >
              Sign in
            </button>
          </>
        )}
      </div>
    </div>
  );
}
