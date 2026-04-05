import AsyncStorage from '@react-native-async-storage/async-storage';

export type Role = 'jobseeker' | 'company';

export interface AuthUser {
  id: string;
  role: Role;
  // akun
  email: string;
  passwordHash: string;
  // data pribadi
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  createdAt: number;
}

// Simpel hash — bukan untuk produksi, cukup untuk local storage
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash.toString(16);
};

const ACCOUNTS_KEY = 'accounts';
const SESSION_KEY = 'auth_session';

// ── Accounts ────────────────────────────────────────────────────────────────

const getAccounts = async (): Promise<AuthUser[]> => {
  const data = await AsyncStorage.getItem(ACCOUNTS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveAccounts = (accounts: AuthUser[]) =>
  AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));

// ── Register ────────────────────────────────────────────────────────────────

export interface RegisterPayload {
  role: Role;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

export const register = async (payload: RegisterPayload): Promise<{ error?: string }> => {
  const accounts = await getAccounts();
  const exists = accounts.find(a => a.email.toLowerCase() === payload.email.toLowerCase());
  if (exists) return { error: 'Email sudah terdaftar.' };

  const user: AuthUser = {
    id: Date.now().toString(),
    role: payload.role,
    email: payload.email.trim().toLowerCase(),
    passwordHash: simpleHash(payload.password),
    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),
    phone: payload.phone.trim(),
    address: payload.address.trim(),
    city: payload.city.trim(),
    postalCode: payload.postalCode.trim(),
    createdAt: Date.now(),
  };

  await saveAccounts([...accounts, user]);
  await saveSession(user);
  return {};
};

// ── Login ────────────────────────────────────────────────────────────────────

export const login = async (
  email: string,
  password: string,
): Promise<{ user?: AuthUser; error?: string }> => {
  const accounts = await getAccounts();
  const user = accounts.find(a => a.email === email.trim().toLowerCase());
  if (!user) return { error: 'Email tidak ditemukan.' };
  if (user.passwordHash !== simpleHash(password)) return { error: 'Password salah.' };
  await saveSession(user);
  return { user };
};

// ── Session ──────────────────────────────────────────────────────────────────

export const saveSession = (user: AuthUser) =>
  AsyncStorage.setItem(SESSION_KEY, JSON.stringify(user));

export const getUser = async (): Promise<AuthUser | null> => {
  const data = await AsyncStorage.getItem(SESSION_KEY);
  return data ? JSON.parse(data) : null;
};

export const clearUser = () => AsyncStorage.removeItem(SESSION_KEY);

// Update profil akun
export const updateUser = async (updated: AuthUser): Promise<void> => {
  const accounts = await getAccounts();
  const next = accounts.map(a => a.id === updated.id ? updated : a);
  await saveAccounts(next);
  await saveSession(updated);
};

// Legacy compat — beberapa screen lama pakai saveUser langsung
export const saveUser = saveSession;
