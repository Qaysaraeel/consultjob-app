export interface CompanyProfile {
  id: string;
  companyName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  website?: string;
  description?: string;
  industry?: string;
  createdAt: number;
}

export interface JobPosting {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  location: string; // city
  type: 'Full-time' | 'Part-time' | 'Freelance';
  description: string;
  requiredSkills: string[];
  optionalSkills: string[];
  experienceMin: string; // e.g., "1-2 tahun"
  educationMin: string; // e.g., "S1 Informatika"
  salaryRange?: string; // optional
  deadline?: string; // ISO date string
  benefits: string[]; // optional benefits
  status: 'active' | 'inactive' | 'expired';
  createdAt: number;
  updatedAt: number;
}

export interface JobApplication {
  id: string;
  userId: string; // jobseeker id
  jobId: string;
  matchScore: number; // 0-100
  status: 'pending' | 'accepted' | 'rejected';
  appliedAt: number;
  // applicant data snapshot
  applicantName: string;
  applicantEmail: string;
  applicantSkills: string[];
  cvId?: string;
}