import { useEffect, useState, type FormEvent } from 'react';
import { X, AlertCircle, ArrowRight } from 'lucide-react';
import { getKnownGoogleAccounts, isValidEmail } from '../lib/authStore';
import type { SafeUser } from '../types/auth';

interface GoogleSignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAccount: (params: { email: string; name?: string }) => void;
}

export function GoogleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function GoogleSignInModal({
  isOpen,
  onClose,
  onSelectAccount,
}: GoogleSignInModalProps) {
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [error, setError] = useState('');
  const [savedGoogleAccounts, setSavedGoogleAccounts] = useState<SafeUser[]>(
    []
  );

  useEffect(() => {
    if (isOpen) {
      const accounts = getKnownGoogleAccounts();
      setSavedGoogleAccounts(accounts);
      setShowCustomForm(accounts.length === 0);
      setCustomEmail('');
      setCustomName('');
      setError('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmitCustom = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = customEmail.trim().toLowerCase();
    if (!isValidEmail(trimmed)) {
      setError('Enter a valid email address to continue.');
      return;
    }
    setError('');
    onSelectAccount({
      email: trimmed,
      name: customName.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[420px] rounded-xl bg-[#15181E] border border-white/10 shadow-2xl overflow-hidden animate-modal-enter">
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/5 border border-white/10 shrink-0">
              <GoogleIcon className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="google-modal-title"
                className="text-base font-semibold text-[#F4F4F5] leading-snug"
              >
                Sign in with Google
              </h3>
              <p className="text-xs text-[#A1A6B0] mt-0.5">
                Continue to Free Fire Account Portal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Google sign-in dialog"
            className="p-1.5 rounded-md text-[#A1A6B0] hover:text-[#F4F4F5] hover:bg-white/8 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Saved local Google accounts */}
          {savedGoogleAccounts.length > 0 && !showCustomForm && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#A1A6B0] mb-2">
                Choose an account
              </p>
              {savedGoogleAccounts.map((acc) => {
                const initial = (acc.nickname || acc.email)[0]?.toUpperCase() || 'G';
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() =>
                      onSelectAccount({ email: acc.email, name: acc.nickname })
                    }
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/8 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
                  >
                    <div className="w-9 h-9 rounded-full bg-[#FF5A1F]/20 text-[#FF8A5B] flex items-center justify-center text-sm font-semibold shrink-0">
                      {initial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-[#F4F4F5] truncate">
                        {acc.nickname}
                      </div>
                      <div className="text-xs text-[#A1A6B0] truncate">
                        {acc.email}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#A1A6B0] shrink-0" />
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setShowCustomForm(true)}
                className="w-full mt-2 px-3.5 py-2.5 text-sm font-medium text-[#E4E4E7] hover:bg-white/[0.05] rounded-lg border border-dashed border-white/15 transition-colors cursor-pointer"
              >
                Use another Google account
              </button>
            </div>
          )}

          {/* Custom Google email entry */}
          {showCustomForm && (
            <form onSubmit={handleSubmitCustom} className="space-y-4">
              <div>
                <label
                  htmlFor="google-email-input"
                  className="block text-xs font-medium text-[#D4D4D8] mb-1.5"
                >
                  Google email address
                </label>
                <input
                  id="google-email-input"
                  type="email"
                  autoFocus
                  value={customEmail}
                  onChange={(e) => {
                    setCustomEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="player@gmail.com"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#0F1217] border border-white/12 text-sm text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/25 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="google-name-input"
                  className="block text-xs font-medium text-[#D4D4D8] mb-1.5"
                >
                  Display name <span className="text-[#6B7280]">(optional)</span>
                </label>
                <input
                  id="google-name-input"
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="How you appear in game"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#0F1217] border border-white/12 text-sm text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/25 transition-colors"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg bg-red-500/10 border border-red-500/25 px-3 py-2.5 text-xs text-red-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                {savedGoogleAccounts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowCustomForm(false)}
                    className="h-10 px-4 rounded-lg text-sm font-medium text-[#A1A6B0] hover:text-[#F4F4F5] hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg text-sm font-semibold text-white bg-[#FF5A1F] hover:bg-[#FF6E38] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#15181E]"
                >
                  Continue
                </button>
              </div>
            </form>
          )}

          {/* Clear, honest local preview notice */}
          <p className="text-[11px] leading-relaxed text-[#7E8594] pt-2 border-t border-white/8">
            Local preview mode: accounts are stored in this browser because
            cloud authentication setup was skipped.
          </p>
        </div>
      </div>
    </div>
  );
}
