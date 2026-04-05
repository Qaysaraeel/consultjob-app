import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Job {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  description: string;
  requiredSkills: string[];
  createdAt: number;
}

const KEY = 'jobs_list';

export const saveJob = async (job: Job) => {
  const jobs = await getJobs();
  jobs.push(job);
  await AsyncStorage.setItem(KEY, JSON.stringify(jobs));
};

export const getJobs = async (): Promise<Job[]> => {
  const data = await AsyncStorage.getItem(KEY);
  return data ? JSON.parse(data) : [];
};

export const seedDemoJobs = async () => {
  const existing = await getJobs();
  if (existing.length > 0) return;
  const demos: Job[] = [
    {
      id: 'demo-1',
      companyId: 'demo-company',
      companyName: 'PT Teknologi Maju',
      title: 'Frontend Developer',
      description: 'Membangun UI aplikasi web modern menggunakan React.',
      requiredSkills: ['React', 'JavaScript', 'CSS', 'TypeScript', 'Git'],
      createdAt: Date.now(),
    },
    {
      id: 'demo-2',
      companyId: 'demo-company',
      companyName: 'Startup Digital',
      title: 'Mobile Developer',
      description: 'Mengembangkan aplikasi mobile cross-platform dengan React Native.',
      requiredSkills: ['React Native', 'JavaScript', 'Expo', 'REST API'],
      createdAt: Date.now(),
    },
    {
      id: 'demo-3',
      companyId: 'demo-company',
      companyName: 'PT Data Solusi',
      title: 'Backend Developer',
      description: 'Membangun REST API dan mengelola database.',
      requiredSkills: ['Node.js', 'Express', 'PostgreSQL', 'Docker', 'Git'],
      createdAt: Date.now(),
    },
  ];
  await AsyncStorage.setItem(KEY, JSON.stringify(demos));
};
