import { useEffect, useState } from 'react';
import { AuthForm } from './components/AuthForm';
import { GoogleSignInModal } from './components/GoogleSignInModal';
import { HeroShowcase } from './components/HeroShowcase';
import { PlayerLobbyView } from './components/PlayerLobbyView';
import {
  clearSession,
  getActiveSession,
  signInWithGoogle,
} from './lib/authStore';
import type { AuthView, SafeUser } from './types/auth';

export default function App() {
  const [user, setUser] = useState<SafeUser | null>(() => getActiveSession());
  const [authView, setAuthView] = useState<AuthView>('login');
  const [googleModalOpen, setGoogleModalOpen] = useState(false);

  useEffect(() => {
    const titles: Record<AuthView, string> = {
      login: 'Free Fire — Sign In',
      signup: 'Free Fire — Create Account',
      forgot: 'Free Fire — Reset Password',
      reset: 'Free Fire — Set New Password',
    };
    document.title = user ? `Free Fire — ${user.nickname}` : titles[authView];
  }, [authView, user]);

  const handleGoogleSelect = (params: { email: string; name?: string }) => {
    const result = signInWithGoogle(params);
    if (result.user) {
      setGoogleModalOpen(false);
      setUser(result.user);
    }
  };

  const handleSignOut = () => {
    clearSession();
    setUser(null);
    setAuthView('login');
  };

  if (user) {
    return (
      <PlayerLobbyView
        user={user}
        onUserUpdated={setUser}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#0A0B0D] text-[#F4F4F5] grid grid-cols-1 lg:grid-cols-12 items-stretch">
      {/* Cinematic key art column */}
      <div className="lg:col-span-7 flex">
        <HeroShowcase />
      </div>

      {/* Authentication column */}
      <main className="lg:col-span-5 flex flex-col justify-between px-6 py-10 sm:px-10 lg:px-14 lg:py-12 bg-[#0A0B0D]">
        <div className="hidden lg:flex items-center justify-end">
          <span className="text-xs text-[#7E8594]">
            Local browser accounts
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center py-6 lg:py-8">
          <AuthForm
            view={authView}
            onChangeView={setAuthView}
            onAuthenticated={setUser}
            onOpenGoogleModal={() => setGoogleModalOpen(true)}
          />
        </div>

        <footer className="pt-6 border-t border-white/8 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7280]">
          <span>Free Fire Account Portal</span>
          <span>Saved locally in this browser</span>
        </footer>
      </main>

      <GoogleSignInModal
        isOpen={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        onSelectAccount={handleGoogleSelect}
      />
    </div>
  );
}
