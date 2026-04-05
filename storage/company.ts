import AsyncStorage from '@react-native-async-storage/async-storage';
import { JobPosting, JobApplication } from '../types/company';

const JOBS_KEY = 'company_jobs';
const APPLICATIONS_KEY = 'job_applications';

// ── Job Postings ────────────────────────────────────────────────────────────

export const getCompanyJobs = async (companyId: string): Promise<JobPosting[]> => {
  const data = await AsyncStorage.getItem(JOBS_KEY);
  const allJobs: JobPosting[] = data ? JSON.parse(data) : [];
  return allJobs.filter(job => job.companyId === companyId);
};

export const getAllJobs = async (): Promise<JobPosting[]> => {
  const data = await AsyncStorage.getItem(JOBS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveJobPosting = async (job: JobPosting): Promise<void> => {
  const jobs = await getAllJobs();
  const existingIndex = jobs.findIndex(j => j.id === job.id);

  if (existingIndex >= 0) {
    jobs[existingIndex] = { ...job, updatedAt: Date.now() };
  } else {
    jobs.push(job);
  }

  await AsyncStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
};

export const deleteJobPosting = async (jobId: string): Promise<void> => {
  const jobs = await getAllJobs();
  const filtered = jobs.filter(job => job.id !== jobId);
  await AsyncStorage.setItem(JOBS_KEY, JSON.stringify(filtered));
};

export const getJobById = async (jobId: string): Promise<JobPosting | null> => {
  const jobs = await getAllJobs();
  return jobs.find(job => job.id === jobId) || null;
};

// ── Job Applications ────────────────────────────────────────────────────────

export const getJobApplications = async (jobId: string): Promise<JobApplication[]> => {
  const data = await AsyncStorage.getItem(APPLICATIONS_KEY);
  const allApps: JobApplication[] = data ? JSON.parse(data) : [];
  return allApps.filter(app => app.jobId === jobId);
};

export const getCompanyApplications = async (companyId: string): Promise<JobApplication[]> => {
  const jobs = await getCompanyJobs(companyId);
  const jobIds = jobs.map(job => job.id);

  const data = await AsyncStorage.getItem(APPLICATIONS_KEY);
  const allApps: JobApplication[] = data ? JSON.parse(data) : [];
  return allApps.filter(app => jobIds.includes(app.jobId));
};

export const applyForJob = async (
  userId: string,
  jobId: string,
  matchScore: number,
  applicantData: {
    name: string;
    email: string;
    skills: string[];
    cvId?: string;
  }
): Promise<void> => {
  const applications = await getAllApplications();
  const existing = applications.find(app =>
    app.userId === userId && app.jobId === jobId
  );

  if (existing) {
    // Update existing application
    existing.matchScore = matchScore;
    existing.appliedAt = Date.now();
  } else {
    // Create new application
    const newApp: JobApplication = {
      id: Date.now().toString(),
      userId,
      jobId,
      matchScore,
      status: 'pending',
      appliedAt: Date.now(),
      applicantName: applicantData.name,
      applicantEmail: applicantData.email,
      applicantSkills: applicantData.skills,
      cvId: applicantData.cvId,
    };
    applications.push(newApp);
  }

  await AsyncStorage.setItem(APPLICATIONS_KEY, JSON.stringify(applications));
};

export const updateApplicationStatus = async (
  applicationId: string,
  status: 'pending' | 'accepted' | 'rejected'
): Promise<void> => {
  const applications = await getAllApplications();
  const app = applications.find(a => a.id === applicationId);
  if (app) {
    app.status = status;
    await AsyncStorage.setItem(APPLICATIONS_KEY, JSON.stringify(applications));
  }
};

const getAllApplications = async (): Promise<JobApplication[]> => {
  const data = await AsyncStorage.getItem(APPLICATIONS_KEY);
  return data ? JSON.parse(data) : [];
};

// ── Sample Data ─────────────────────────────────────────────────────────────

export const createSampleJobs = async () => {
  const companyId = 'sample-company-001';
  const existingJobs = await getAllJobs();

  // Check if sample jobs already exist
  const sampleJobsExist = existingJobs.some(job => job.companyId === companyId);
  if (sampleJobsExist) {
    console.log('Sample jobs already exist');
    return;
  }

  const sampleJobs: JobPosting[] = [
    {
      id: 'sample-job-001',
      companyId,
      companyName: 'PT Teknologi Maju',
      title: 'Frontend Developer',
      location: 'Jakarta',
      type: 'Full-time',
      description: 'Kami mencari Frontend Developer yang berpengalaman dengan React Native dan TypeScript untuk bergabung dengan tim kami.',
      requiredSkills: ['React Native', 'TypeScript', 'JavaScript', 'REST API'],
      optionalSkills: ['Redux', 'GraphQL', 'Jest'],
      experienceMin: '2-3 tahun',
      educationMin: 'S1 Teknik Informatika',
      salaryRange: '8-12 juta',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      benefits: ['BPJS Kesehatan & Ketenagakerjaan', 'Tunjangan Transport', 'Work from Office/Home'],
      status: 'active',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'sample-job-002',
      companyId,
      companyName: 'PT Teknologi Maju',
      title: 'Backend Developer',
      location: 'Jakarta',
      type: 'Full-time',
      description: 'Bergabunglah dengan tim backend kami untuk mengembangkan API dan layanan yang scalable menggunakan Node.js dan PostgreSQL.',
      requiredSkills: ['Node.js', 'Express.js', 'PostgreSQL', 'REST API'],
      optionalSkills: ['MongoDB', 'Docker', 'AWS'],
      experienceMin: '3-5 tahun',
      educationMin: 'S1 Teknik Informatika',
      salaryRange: '10-15 juta',
      deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(), // 45 days from now
      benefits: ['BPJS Kesehatan & Ketenagakerjaan', 'Tunjangan Makan', 'Training Budget'],
      status: 'active',
      createdAt: Date.now() - 86400000, // 1 day ago
      updatedAt: Date.now() - 86400000,
    },
    {
      id: 'sample-job-003',
      companyId,
      companyName: 'PT Teknologi Maju',
      title: 'UI/UX Designer',
      location: 'Jakarta',
      type: 'Full-time',
      description: 'Kami mencari UI/UX Designer kreatif untuk mendesain pengalaman pengguna yang luar biasa untuk aplikasi mobile dan web.',
      requiredSkills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research'],
      optionalSkills: ['Sketch', 'InVision', 'Principle'],
      experienceMin: '2-4 tahun',
      educationMin: 'S1 Desain Komunikasi Visual',
      salaryRange: '7-10 juta',
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 days from now
      benefits: ['BPJS Kesehatan & Ketenagakerjaan', 'Tunjangan Kreativitas', 'Flexible Hours'],
      status: 'active',
      createdAt: Date.now() - 172800000, // 2 days ago
      updatedAt: Date.now() - 172800000,
    },
  ];

  for (const job of sampleJobs) {
    await saveJobPosting(job);
  }

  console.log('✅ Sample jobs created successfully!');
};

// ── Sample Applications ──────────────────────────────────────────────────────

export const createSampleApplications = async () => {
  const existingApps = await getAllApplications();

  // Check if sample applications already exist
  const sampleAppsExist = existingApps.some(app => app.jobId.startsWith('sample-job'));
  if (sampleAppsExist) {
    console.log('Sample applications already exist');
    return;
  }

  const sampleApplications: JobApplication[] = [
    {
      id: 'sample-app-001',
      userId: 'sample-user-001',
      jobId: 'sample-job-001', // Frontend Developer
      matchScore: 85,
      status: 'pending',
      appliedAt: Date.now() - 86400000, // 1 day ago
      applicantName: 'Ahmad Rahman',
      applicantEmail: 'ahmad.rahman@email.com',
      applicantSkills: ['React Native', 'TypeScript', 'JavaScript', 'REST API', 'Redux'],
      cvId: 'sample-cv-001',
    },
    {
      id: 'sample-app-002',
      userId: 'sample-user-002',
      jobId: 'sample-job-001', // Frontend Developer
      matchScore: 78,
      status: 'pending',
      appliedAt: Date.now() - 172800000, // 2 days ago
      applicantName: 'Siti Nurhaliza',
      applicantEmail: 'siti.nurhaliza@email.com',
      applicantSkills: ['React Native', 'JavaScript', 'CSS', 'HTML', 'Git'],
      cvId: 'sample-cv-002',
    },
    {
      id: 'sample-app-003',
      userId: 'sample-user-003',
      jobId: 'sample-job-002', // Backend Developer
      matchScore: 92,
      status: 'pending',
      appliedAt: Date.now() - 259200000, // 3 days ago
      applicantName: 'Budi Santoso',
      applicantEmail: 'budi.santoso@email.com',
      applicantSkills: ['Node.js', 'Express.js', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS'],
      cvId: 'sample-cv-003',
    },
    {
      id: 'sample-app-004',
      userId: 'sample-user-004',
      jobId: 'sample-job-002', // Backend Developer
      matchScore: 88,
      status: 'accepted',
      appliedAt: Date.now() - 345600000, // 4 days ago
      applicantName: 'Maya Sari',
      applicantEmail: 'maya.sari@email.com',
      applicantSkills: ['Node.js', 'Express.js', 'PostgreSQL', 'REST API', 'Redis'],
      cvId: 'sample-cv-004',
    },
    {
      id: 'sample-app-005',
      userId: 'sample-user-005',
      jobId: 'sample-job-003', // UI/UX Designer
      matchScore: 90,
      status: 'pending',
      appliedAt: Date.now() - 432000000, // 5 days ago
      applicantName: 'Rina Wijaya',
      applicantEmail: 'rina.wijaya@email.com',
      applicantSkills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research', 'Sketch'],
      cvId: 'sample-cv-005',
    },
  ];

  for (const app of sampleApplications) {
    existingApps.push(app);
  }

  await AsyncStorage.setItem(APPLICATIONS_KEY, JSON.stringify(existingApps));
  console.log('✅ Sample applications created successfully!');
};

export const getCompanyStats = async (companyId: string) => {
  const jobs = await getCompanyJobs(companyId);
  const applications = await getCompanyApplications(companyId);

  return {
    totalJobs: jobs.length,
    activeJobs: jobs.filter(job => job.status !== 'inactive').length,
    totalApplicants: applications.length,
    pendingApplications: applications.filter(app => app.status === 'pending').length,
  };
};