export type AuthView = 'login' | 'signup' | 'forgot' | 'reset';

export type AuthProvider = 'email' | 'google';

export interface PlayerRegion {
  id: string;
  label: string;
  code: string;
}

export const PLAYER_REGIONS: PlayerRegion[] = [
  { id: 'ind', label: 'India', code: 'IND' },
  { id: 'sg', label: 'Southeast Asia', code: 'SG' },
  { id: 'na', label: 'North America', code: 'NA' },
  { id: 'eu', label: 'Europe', code: 'EU' },
  { id: 'br', label: 'Brazil', code: 'BR' },
  { id: 'me', label: 'Middle East', code: 'ME' },
  { id: 'global', label: 'Global', code: 'GLB' },
];

export interface UserAccount {
  id: string;
  uid: string;
  nickname: string;
  email: string;
  provider: AuthProvider;
  regionId: string;
  avatarUrl: string;
  passwordHash?: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface SafeUser {
  id: string;
  uid: string;
  nickname: string;
  email: string;
  provider: AuthProvider;
  regionId: string;
  avatarUrl: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface ResetToken {
  email: string;
  code: string;
  expiresAt: number;
}

export interface GoogleAccountPreset {
  name: string;
  email: string;
  initials: string;
  tint: string;
}
