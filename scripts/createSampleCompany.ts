import AsyncStorage from '@react-native-async-storage/async-storage';

const ACCOUNTS_KEY = 'accounts';

// Simple hash function (same as in auth.ts)
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash.toString(16);
};

export const createSampleCompanyAccount = async () => {
  const accounts = await AsyncStorage.getItem(ACCOUNTS_KEY);
  const existingAccounts = accounts ? JSON.parse(accounts) : [];

  // Check if sample company already exists
  const sampleExists = existingAccounts.find((acc: any) =>
    acc.email === 'company@consultjob.com'
  );

  if (sampleExists) {
    console.log('Sample company account already exists');
    return;
  }

  const sampleCompany = {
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

  existingAccounts.push(sampleCompany);
  await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(existingAccounts));
  console.log('Sample company account created successfully!');
  console.log('Email: company@consultjob.com');
  console.log('Password: company123');
};