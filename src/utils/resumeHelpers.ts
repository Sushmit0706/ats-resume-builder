import { v4 as uuidv4 } from 'uuid';
import type {
  ExperienceEntry,
  ProjectEntry,
  EducationEntry,
  CertificationEntry,
  AchievementEntry,
  LanguageEntry,
  CustomSectionEntry,
  SkillCategory,
  BulletPoint,
  SectionMeta,
} from '@/types/resume';

export const generateId = (): string => uuidv4();

export const createBullet = (text = ''): BulletPoint => ({
  id: generateId(),
  text,
});

export const createExperience = (): ExperienceEntry => ({
  id: generateId(),
  company: '',
  position: '',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  bullets: [createBullet()],
});

export const createProject = (): ProjectEntry => ({
  id: generateId(),
  name: '',
  techStack: '',
  liveUrl: '',
  repoUrl: '',
  startDate: '',
  endDate: '',
  bullets: [createBullet()],
});

export const createEducation = (): EducationEntry => ({
  id: generateId(),
  institution: '',
  degree: '',
  field: '',
  location: '',
  startDate: '',
  endDate: '',
  gpa: '',
  bullets: [],
});

export const createCertification = (): CertificationEntry => ({
  id: generateId(),
  name: '',
  issuer: '',
  date: '',
  credentialId: '',
  url: '',
});

export const createAchievement = (): AchievementEntry => ({
  id: generateId(),
  title: '',
  description: '',
  date: '',
});

export const createLanguage = (): LanguageEntry => ({
  id: generateId(),
  language: '',
  proficiency: 'Intermediate',
});

export const createCustomSection = (): CustomSectionEntry => ({
  id: generateId(),
  title: 'Custom Section',
  content: '',
  bullets: [createBullet()],
});

export const createSkillCategory = (): SkillCategory => ({
  id: generateId(),
  category: '',
  skills: '',
});

export const defaultSectionOrder: SectionMeta[] = [
  { key: 'summary', label: 'Professional Summary', visible: true, order: 0 },
  { key: 'skills', label: 'Skills', visible: true, order: 1 },
  { key: 'experience', label: 'Experience', visible: true, order: 2 },
  { key: 'projects', label: 'Projects', visible: true, order: 3 },
  { key: 'education', label: 'Education', visible: true, order: 4 },
  { key: 'certifications', label: 'Certifications', visible: true, order: 5 },
  { key: 'achievements', label: 'Achievements', visible: true, order: 6 },
  { key: 'languages', label: 'Languages', visible: true, order: 7 },
  { key: 'interests', label: 'Interests', visible: true, order: 8 },
];

export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const [year, month] = dateStr.split('-');
  if (!year) return '';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthName = month ? months[parseInt(month, 10) - 1] : '';
  return monthName ? `${monthName} ${year}` : year;
};
