export interface PersonalInfo {
  language: 'id';
  photo: string; // URI
  firstName: string;
  lastName: string;
  desiredPosition: string; // posisi yang diinginkan, tampil di samping nama
  email: string;
  phone: string;
  address: string;
  postalCode: string;
  city: string;
  // optional
  birthDate: string;
  birthPlace: string;
  gender: string;
  nationality: string;
  maritalStatus: string;
  linkedin: string;
  website: string;
}

export interface WorkExperience {
  id: string;
  position: string;
  city: string;
  company: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Education {
  id: string;
  degree: string;
  city: string;
  school: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Skill {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Expert';
}

export interface Achievement {
  id: string;
  name: string;
  organizer: string;
  date: string;
}

export interface Language {
  id: string;
  name: string;
  level: string;
}

export interface Certificate {
  id: string;
  name: string;
  organizer: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface ExperienceData {
  profile: string;
  workExperiences: WorkExperience[];
  educations: Education[];
  interests: string[];
  skills: Skill[];
  achievements: Achievement[];
  languages: Language[];
  certificates: Certificate[];
}

export interface FullCV {
  id: string;
  createdAt: number;
  personal: PersonalInfo;
  experience: ExperienceData;
}

export const defaultPersonal = (): PersonalInfo => ({
  language: 'id',
  photo: '',
  firstName: '',
  lastName: '',
  desiredPosition: '',
  email: '',
  phone: '',
  address: '',
  postalCode: '',
  city: '',
  birthDate: '',
  birthPlace: '',
  gender: '',
  nationality: '',
  maritalStatus: '',
  linkedin: '',
  website: '',
});

export const defaultExperience = (): ExperienceData => ({
  profile: '',
  workExperiences: [],
  educations: [],
  interests: [],
  skills: [],
  achievements: [],
  languages: [],
  certificates: [],
});
