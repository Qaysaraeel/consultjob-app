import AsyncStorage from '@react-native-async-storage/async-storage';

export type Role = 'jobseeker' | 'company';

export interface AuthUser {
  id: string;
  role: Role;
  // akun
  email: string;
  passwordHash: string;
  // data pribadi (jobseeker) atau perusahaan (company)
  firstName: string; // untuk jobseeker, atau nama perusahaan untuk company
  lastName: string;  // untuk jobseeker, kosong untuk company
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  createdAt: number;
  // khusus company
  website?: string;
  description?: string;
  industry?: string;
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

// ── Sample Data ─────────────────────────────────────────────────────────────

export const createSampleCompanyAccount = async () => {
  const accounts = await getAccounts();

  // Check if sample company already exists
  const sampleExists = accounts.find(acc => acc.email === 'company@consultjob.com');
  if (sampleExists) {
    console.log('Sample company account already exists');
    return;
  }

  const sampleCompany: AuthUser = {
    id: 'sample-company-001',
    role: 'company',
    email: 'company@consultjob.com',
    passwordHash: simpleHash('company123'),
    firstName: 'PT Teknologi Maju',
    lastName: '',
    phone: '+62 812 3456 7890',
    address: 'Jl. Sudirman No. 1',
    city: 'Jakarta',
    postalCode: '12345',
    createdAt: Date.now(),
    website: 'https://teknologimaju.com',
    description: 'Perusahaan teknologi terkemuka yang berfokus pada pengembangan solusi digital inovatif untuk berbagai industri.',
    industry: 'Teknologi',
  };

  accounts.push(sampleCompany);
  await saveAccounts(accounts);
  console.log('✅ Sample company account created successfully!');
  console.log('📧 Email: company@consultjob.com');
  console.log('🔒 Password: company123');
  console.log('🏢 Company: PT Teknologi Maju');
};

export interface RegisterPayload {
  role: Role;
  email: string;
  password: string;
  firstName: string; // nama depan (jobseeker) atau nama perusahaan (company)
  lastName?: string; // nama belakang (jobseeker only)
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  // khusus company
  website?: string;
  description?: string;
  industry?: string;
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
    lastName: payload.lastName?.trim() || '',
    phone: payload.phone.trim(),
    address: payload.address.trim(),
    city: payload.city.trim(),
    postalCode: payload.postalCode.trim(),
    createdAt: Date.now(),
    ...(payload.website && { website: payload.website.trim() }),
    ...(payload.description && { description: payload.description.trim() }),
    ...(payload.industry && { industry: payload.industry.trim() }),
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
