import AsyncStorage from '@react-native-async-storage/async-storage';
import { FullCV } from '../types/cv';

export type { FullCV };

const CV_LIST_KEY = 'cv_list';
const LEGACY_KEY  = 'user_cv';

// ── Multi-CV ─────────────────────────────────────────────────────────────────

export const getCVList = async (): Promise<FullCV[]> => {
  const data = await AsyncStorage.getItem(CV_LIST_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveFullCV = async (cv: FullCV): Promise<void> => {
  const list = await getCVList();
  const idx  = list.findIndex(c => c.id === cv.id);
  if (idx >= 0) list[idx] = cv;
  else list.push(cv);
  await AsyncStorage.setItem(CV_LIST_KEY, JSON.stringify(list));
  // Sync legacy key dengan CV terbaru untuk matching system
  await syncLegacy(cv);
};

export const deleteCV = async (id: string): Promise<void> => {
  const list = await getCVList();
  await AsyncStorage.setItem(CV_LIST_KEY, JSON.stringify(list.filter(c => c.id !== id)));
};

export const getCVById = async (id: string): Promise<FullCV | null> => {
  const list = await getCVList();
  return list.find(c => c.id === id) ?? null;
};

// Backward compat — ambil CV pertama
export const getFullCV = async (): Promise<FullCV | null> => {
  const list = await getCVList();
  return list[0] ?? null;
};

const syncLegacy = async (cv: FullCV) => {
  const legacy = {
    fullName: `${cv.personal.firstName} ${cv.personal.lastName}`.trim(),
    skills:   cv.experience.skills.map(s => s.name),
    experience: cv.experience.workExperiences.map(w => w.position).join(', '),
    education:  cv.experience.educations.map(e => e.degree).join(', '),
    projects:   cv.experience.certificates.map(c => c.name).join(', '),
  };
  await AsyncStorage.setItem(LEGACY_KEY, JSON.stringify(legacy));
};

// ── Legacy ────────────────────────────────────────────────────────────────────

export interface CV {
  fullName: string;
  skills: string[];
  experience: string;
  education: string;
  projects: string;
}

export const clearAllCV = async (): Promise<void> => {
  await AsyncStorage.removeItem(CV_LIST_KEY);
  await AsyncStorage.removeItem(LEGACY_KEY);
};
