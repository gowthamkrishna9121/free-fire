import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { changePassword, updateProfile } from '../lib/authStore';
import { PLAYER_REGIONS, type SafeUser } from '../types/auth';
import { FreeFireLogo } from './FreeFireLogo';

interface PlayerLobbyViewProps {
  user: SafeUser;
  onUserUpdated: (user: SafeUser) => void;
  onSignOut: () => void;
}

export function PlayerLobbyView({
  user,
  onUserUpdated,
  onSignOut,
}: PlayerLobbyViewProps) {
  const [nickname, setNickname] = useState(user.nickname);
  const [regionId, setRegionId] = useState(user.regionId);
  const [copiedUid, setCopiedUid] = useState(false);
  const [avatarBroken, setAvatarBroken] = useState(false);

  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordNotice, setPasswordNotice] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const activeRegion =
    PLAYER_REGIONS.find((r) => r.id === user.regionId) ?? PLAYER_REGIONS[0];

  const handleCopyUid = async () => {
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      setCopiedUid(false);
    }
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileNotice('');

    const result = updateProfile(user.id, { nickname, regionId });
    if (result.error) {
      setProfileError(result.error);
      return;
    }
    if (result.user) {
      onUserUpdated(result.user);
      setProfileNotice('Profile changes saved.');
      window.setTimeout(() => setProfileNotice(''), 2500);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordNotice('');

    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    const res = await changePassword({
      userId: user.id,
      currentPassword,
      newPassword,
    });
    if (!res.ok) {
      setPasswordError(res.error || 'Could not update password.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setPasswordNotice('Password updated.');
    window.setTimeout(() => {
      setPasswordNotice('');
      setShowPasswordForm(false);
    }, 1800);
  };

  const joinedDate = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#F4F4F5] flex flex-col">
      {/* Clean 3-zone top bar */}
      <header className="border-b border-white/8">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <FreeFireLogo size="sm" />
          <div className="hidden sm:flex items-center gap-6 text-xs text-[#A1A6B0]">
            <span>Account Overview</span>
            <span aria-hidden="true">·</span>
            <span>{activeRegion.label}</span>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="h-9 px-4 inline-flex items-center gap-2 rounded-lg bg-[#161920] hover:bg-[#1E222C] border border-white/10 text-xs font-semibold text-[#F4F4F5] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      {/* Main player account view */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 sm:py-14 animate-panel-enter">
        {/* Player hero strip */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-white/8">
          <div className="flex items-center gap-5 min-w-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#14171D] border border-white/10 shrink-0">
              {avatarBroken ? (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FF5A1F]/25 to-[#14171D] font-display font-bold text-3xl text-[#F4F4F5]">
                  {user.nickname.slice(0, 2).toUpperCase()}
                </div>
              ) : (
                <img
                  src={user.avatarUrl}
                  alt={`${user.nickname} avatar`}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarBroken(true)}
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <div className="min-w-0">
              <h1 className="font-display font-bold text-3xl sm:text-4xl leading-none tracking-[-0.01em] text-[#F4F4F5] truncate">
                {user.nickname}
              </h1>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A1A6B0]">
                <span className="truncate">{user.email}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {user.provider === 'google'
                    ? 'Google account'
                    : 'Email account'}
                </span>
                <span aria-hidden="true">·</span>
                <span>Joined {joinedDate}</span>
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <span className="text-xs text-[#7E8594]">UID</span>
                <span className="font-mono text-sm text-[#F4F4F5] tabular-nums tracking-[0.04em]">
                  {user.uid}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUid}
                  aria-label="Copy player UID"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] font-medium text-[#D4D4D8] transition-colors cursor-pointer"
                >
                  {copiedUid ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-300 shrink-0">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Signed in locally</span>
          </div>
        </section>

        {/* Two-column settings layout */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Profile settings form */}
          <section className="lg:col-span-7">
            <h2 className="text-base font-semibold text-[#F4F4F5]">
              Player profile
            </h2>
            <p className="mt-1 text-xs text-[#A1A6B0]">
              Update how your nickname and preferred region appear in your account.
            </p>

            <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="profile-nickname"
                  className="block text-xs font-medium text-[#D4D4D8] mb-1.5"
                >
                  In-game nickname
                </label>
                <input
                  id="profile-nickname"
                  type="text"
                  maxLength={24}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-[#14171D] border border-white/10 text-[15px] text-[#F4F4F5] focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/25 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-region"
                  className="block text-xs font-medium text-[#D4D4D8] mb-1.5"
                >
                  Server region
                </label>
                <select
                  id="profile-region"
                  value={regionId}
                  onChange={(e) => setRegionId(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-[#14171D] border border-white/10 text-[15px] text-[#F4F4F5] focus:outline-none focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/25 transition-colors cursor-pointer"
                >
                  {PLAYER_REGIONS.map((region) => (
                    <option
                      key={region.id}
                      value={region.id}
                      className="bg-[#14171D] text-[#F4F4F5]"
                    >
                      {region.label} ({region.code})
                    </option>
                  ))}
                </select>
              </div>

              {profileError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 text-xs text-red-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{profileError}</span>
                </div>
              )}

              {profileNotice && (
                <div
                  role="status"
                  className="flex items-center gap-2 text-xs text-emerald-300"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{profileNotice}</span>
                </div>
              )}

              <div className="pt-1">
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#FF5A1F] hover:bg-[#FF6E38] text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
                >
                  Save changes
                </button>
              </div>
            </form>
          </section>

          {/* Security summary column */}
          <section className="lg:col-span-5 lg:border-l lg:border-white/8 lg:pl-10">
            <h2 className="text-base font-semibold text-[#F4F4F5]">
              Account security
            </h2>
            <p className="mt-1 text-xs text-[#A1A6B0]">
              Manage sign-in credentials for this local browser session.
            </p>

            <div className="mt-6 space-y-5 text-sm">
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/8">
                <div>
                  <p className="text-xs text-[#A1A6B0]">Sign-in method</p>
                  <p className="mt-1 font-medium text-[#F4F4F5]">
                    {user.provider === 'google'
                      ? 'Google Sign-In'
                      : 'Email & Password'}
                  </p>
                </div>
                <span className="text-xs text-[#7E8594]">Active</span>
              </div>

              {user.provider === 'email' && (
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#A1A6B0]">Password</p>
                      <p className="mt-1 font-medium text-[#F4F4F5]">
                        Hashed in browser storage
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPasswordForm((prev) => !prev);
                        setPasswordError('');
                        setPasswordNotice('');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FF8A5B] hover:text-[#FFA27A] cursor-pointer whitespace-nowrap"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>{showPasswordForm ? 'Cancel' : 'Change'}</span>
                    </button>
                  </div>

                  {showPasswordForm && (
                    <form
                      onSubmit={handlePasswordChange}
                      className="mt-4 space-y-3 pt-4 border-t border-white/8"
                    >
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Current password"
                        className="w-full h-10 px-3 rounded-lg bg-[#14171D] border border-white/10 text-sm text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF5A1F]"
                      />
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="New password (8+ characters)"
                        className="w-full h-10 px-3 rounded-lg bg-[#14171D] border border-white/10 text-sm text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF5A1F]"
                      />
                      <input
                        type="password"
                        required
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Confirm new password"
                        className="w-full h-10 px-3 rounded-lg bg-[#14171D] border border-white/10 text-sm text-[#F4F4F5] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF5A1F]"
                      />

                      {passwordError && (
                        <p className="text-xs text-red-300">{passwordError}</p>
                      )}
                      {passwordNotice && (
                        <p className="text-xs text-emerald-300">
                          {passwordNotice}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="h-9 px-4 rounded-lg bg-white/10 hover:bg-white/16 text-xs font-semibold text-[#F4F4F5] transition-colors cursor-pointer"
                      >
                        Update password
                      </button>
                    </form>
                  )}
                </div>
              )}

              <p className="text-xs leading-relaxed text-[#7E8594] pt-2">
                Because Firebase setup was declined, your profile and session
                are persisted locally in this browser.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
