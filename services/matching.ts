import { CV } from '../storage/cv';
import { Job } from '../storage/jobs';

export interface MatchResult {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  recommendations: string[];
}

export const matchCVToJob = (cv: CV, job: Job): MatchResult => {
  const userSkills = cv.skills.map(s => s.toLowerCase().trim());
  const required = job.requiredSkills.map(s => s.toLowerCase().trim());

  const matchedSkills = job.requiredSkills.filter(s =>
    userSkills.includes(s.toLowerCase().trim())
  );
  const missingSkills = job.requiredSkills.filter(
    s => !userSkills.includes(s.toLowerCase().trim())
  );

  const score = required.length > 0
    ? Math.round((matchedSkills.length / required.length) * 100)
    : 0;

  const recommendations = missingSkills.map(s => `Pelajari ${s} untuk meningkatkan peluangmu`);

  return { score, matchedSkills, missingSkills, recommendations };
};
