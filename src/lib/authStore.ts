import {
  PLAYER_REGIONS,
  type ResetToken,
  type SafeUser,
  type UserAccount,
} from '../types/auth';

const ACCOUNTS_KEY = 'ff_portal_accounts_v1';
const SESSION_KEY = 'ff_portal_session_v1';
const RESET_KEY = 'ff_portal_reset_token_v1';

export const DEFAULT_AVATAR_URL =
  '/src/assets/images/player_avatar_default_1797658509313.jpg';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim().toLowerCase());
}

export function getPasswordStrength(password: string): {
  score: number;
  label: string;
  checks: {
    length: boolean;
    uppercase: boolean;
    number: boolean;
    symbol: boolean;
  };
} {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;
  const labels = ['Too short', 'Weak', 'Fair', 'Strong', 'Very strong'];

  return {
    score,
    label: password.length === 0 ? '' : labels[score],
    checks,
  };
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}::${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return toHex(digest);
  }
  // Fallback for non-secure contexts
  let hash = 0;
  const raw = `${salt}::${password}`;
  for (let i = 0; i < raw.length; i += 1) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(16, '0');
}

function generateUid(): string {
  const first = Math.floor(1 + Math.random() * 8);
  const rest = Math.floor(Math.random() * 1_000_000_000)
    .toString()
    .padStart(9, '0');
  return `${first}${rest}`;
}

function sanitizeUser(account: UserAccount): SafeUser {
  const { passwordHash: _ignored, ...safe } = account;
  return safe;
}

function loadAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: UserAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function persistSession(userId: string, remember: boolean): void {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  if (remember) {
    localStorage.setItem(SESSION_KEY, userId);
  } else {
    sessionStorage.setItem(SESSION_KEY, userId);
  }
}

export function getActiveSession(): SafeUser | null {
  try {
    const userId =
      localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    if (!userId) return null;
    const account = loadAccounts().find((item) => item.id === userId);
    return account ? sanitizeUser(account) : null;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

export function getKnownGoogleAccounts(): SafeUser[] {
  return loadAccounts()
    .filter((item) => item.provider === 'google')
    .map(sanitizeUser);
}

export async function signUpWithEmail(params: {
  nickname: string;
  email: string;
  password: string;
  regionId: string;
}): Promise<{ user?: SafeUser; error?: string }> {
  const email = params.email.trim().toLowerCase();
  const nickname = params.nickname.trim();

  if (nickname.length < 2) {
    return { error: 'Enter a nickname with at least 2 characters.' };
  }
  if (!isValidEmail(email)) {
    return { error: 'Enter a valid email address.' };
  }
  if (params.password.length < 8) {
    return { error: 'Password must be at least 8 characters.' };
  }

  const accounts = loadAccounts();
  const existing = accounts.find((acc) => acc.email === email);
  if (existing) {
    return {
      error:
        existing.provider === 'google'
          ? 'This email is already registered with Google Sign-In.'
          : 'An account with this email already exists. Sign in instead.',
    };
  }

  const id = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const passwordHash = await hashPassword(params.password, email);
  const now = new Date().toISOString();
  const validRegion = PLAYER_REGIONS.some((r) => r.id === params.regionId)
    ? params.regionId
    : 'global';

  const account: UserAccount = {
    id,
    uid: generateUid(),
    nickname,
    email,
    provider: 'email',
    regionId: validRegion,
    avatarUrl: DEFAULT_AVATAR_URL,
    passwordHash,
    createdAt: now,
    lastLoginAt: now,
  };

  saveAccounts([...accounts, account]);
  persistSession(account.id, true);

  return { user: sanitizeUser(account) };
}

export async function signInWithEmail(params: {
  email: string;
  password: string;
  remember: boolean;
}): Promise<{ user?: SafeUser; error?: string; code?: 'not_found' | 'google_only' | 'wrong_password' }> {
  const email = params.email.trim().toLowerCase();
  if (!isValidEmail(email)) {
    return { error: 'Enter a valid email address.' };
  }
  if (!params.password) {
    return { error: 'Enter your password.' };
  }

  const accounts = loadAccounts();
  const index = accounts.findIndex((acc) => acc.email === email);

  if (index === -1) {
    return {
      error: 'No account found for this email address.',
      code: 'not_found',
    };
  }

  const account = accounts[index];
  if (account.provider === 'google' && !account.passwordHash) {
    return {
      error: 'This account uses Google Sign-In. Continue with Google instead.',
      code: 'google_only',
    };
  }

  const expectedHash = await hashPassword(params.password, email);
  if (account.passwordHash !== expectedHash) {
    return {
      error: 'Incorrect password. Try again or reset your password.',
      code: 'wrong_password',
    };
  }

  const updated: UserAccount = {
    ...account,
    lastLoginAt: new Date().toISOString(),
  };
  accounts[index] = updated;
  saveAccounts(accounts);
  persistSession(updated.id, params.remember);

  return { user: sanitizeUser(updated) };
}

export function signInWithGoogle(params: {
  email: string;
  name?: string;
}): { user?: SafeUser; error?: string } {
  const email = params.email.trim().toLowerCase();
  if (!isValidEmail(email)) {
    return { error: 'Enter a valid Google email address.' };
  }

  const accounts = loadAccounts();
  const index = accounts.findIndex((acc) => acc.email === email);
  const now = new Date().toISOString();

  if (index !== -1) {
    const updated: UserAccount = {
      ...accounts[index],
      lastLoginAt: now,
    };
    accounts[index] = updated;
    saveAccounts(accounts);
    persistSession(updated.id, true);
    return { user: sanitizeUser(updated) };
  }

  const derivedName =
    params.name?.trim() ||
    email
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase())
      .slice(0, 20);

  const account: UserAccount = {
    id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    uid: generateUid(),
    nickname: derivedName || 'Survivor',
    email,
    provider: 'google',
    regionId: 'global',
    avatarUrl: DEFAULT_AVATAR_URL,
    createdAt: now,
    lastLoginAt: now,
  };

  saveAccounts([...accounts, account]);
  persistSession(account.id, true);

  return { user: sanitizeUser(account) };
}

export function requestPasswordReset(emailInput: string): {
  token?: ResetToken;
  error?: string;
} {
  const email = emailInput.trim().toLowerCase();
  if (!isValidEmail(email)) {
    return { error: 'Enter a valid email address.' };
  }

  const account = loadAccounts().find((acc) => acc.email === email);
  if (!account) {
    return {
      error: 'No local account is registered with that email address.',
    };
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const token: ResetToken = {
    email,
    code,
    expiresAt: Date.now() + 10 * 60 * 1000,
  };

  sessionStorage.setItem(RESET_KEY, JSON.stringify(token));
  return { token };
}

export async function confirmPasswordReset(params: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<{ user?: SafeUser; error?: string }> {
  const email = params.email.trim().toLowerCase();
  const cleanCode = params.code.replace(/\s+/g, '');

  if (params.newPassword.length < 8) {
    return { error: 'New password must be at least 8 characters.' };
  }

  let stored: ResetToken | null = null;
  try {
    const raw = sessionStorage.getItem(RESET_KEY);
    if (raw) stored = JSON.parse(raw);
  } catch {
    stored = null;
  }

  if (!stored || stored.email !== email) {
    return { error: 'No active reset request found. Request a new code.' };
  }
  if (Date.now() > stored.expiresAt) {
    sessionStorage.removeItem(RESET_KEY);
    return { error: 'This recovery code has expired. Request a new one.' };
  }
  if (stored.code !== cleanCode) {
    return { error: 'Invalid 6-digit recovery code.' };
  }

  const accounts = loadAccounts();
  const index = accounts.findIndex((acc) => acc.email === email);
  if (index === -1) {
    return { error: 'Account could not be found.' };
  }

  const passwordHash = await hashPassword(params.newPassword, email);
  const updated: UserAccount = {
    ...accounts[index],
    passwordHash,
    lastLoginAt: new Date().toISOString(),
  };

  accounts[index] = updated;
  saveAccounts(accounts);
  sessionStorage.removeItem(RESET_KEY);
  persistSession(updated.id, true);

  return { user: sanitizeUser(updated) };
}

export function updateProfile(
  userId: string,
  updates: { nickname: string; regionId: string }
): { user?: SafeUser; error?: string } {
  const nickname = updates.nickname.trim();
  if (nickname.length < 2) {
    return { error: 'Nickname must be at least 2 characters.' };
  }
  if (nickname.length > 24) {
    return { error: 'Nickname must be 24 characters or fewer.' };
  }

  const accounts = loadAccounts();
  const index = accounts.findIndex((acc) => acc.id === userId);
  if (index === -1) {
    return { error: 'Session expired. Please sign in again.' };
  }

  const validRegion = PLAYER_REGIONS.some((r) => r.id === updates.regionId)
    ? updates.regionId
    : accounts[index].regionId;

  const updated: UserAccount = {
    ...accounts[index],
    nickname,
    regionId: validRegion,
  };
  accounts[index] = updated;
  saveAccounts(accounts);

  return { user: sanitizeUser(updated) };
}

export async function changePassword(params: {
  userId: string;
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (params.newPassword.length < 8) {
    return { ok: false, error: 'New password must be at least 8 characters.' };
  }

  const accounts = loadAccounts();
  const index = accounts.findIndex((acc) => acc.id === params.userId);
  if (index === -1) {
    return { ok: false, error: 'Account not found.' };
  }

  const account = accounts[index];
  if (account.passwordHash) {
    const currentHash = await hashPassword(
      params.currentPassword,
      account.email
    );
    if (currentHash !== account.passwordHash) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
  }

  accounts[index] = {
    ...account,
    passwordHash: await hashPassword(params.newPassword, account.email),
  };
  saveAccounts(accounts);
  return { ok: true };
}
