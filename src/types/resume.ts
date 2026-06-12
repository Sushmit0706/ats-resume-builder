export interface PersonalInfo {
  fullName: string;
  designation: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  portfolio: string;
  location: string;
}

export interface BulletPoint {
  id: string;
  text: string;
}

export interface ExperienceEntry {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: BulletPoint[];
}

export interface ProjectEntry {
  id: string;
  name: string;
  techStack: string;
  liveUrl: string;
  repoUrl: string;
  startDate: string;
  endDate: string;
  bullets: BulletPoint[];
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa: string;
  bullets: BulletPoint[];
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialId: string;
  url: string;
}

export interface AchievementEntry {
  id: string;
  title: string;
  description: string;
  date: string;
}

export interface LanguageEntry {
  id: string;
  language: string;
  proficiency: 'Native' | 'Fluent' | 'Advanced' | 'Intermediate' | 'Basic';
}

export interface CustomSectionEntry {
  id: string;
  title: string;
  content: string;
  bullets: BulletPoint[];
}

export interface SkillCategory {
  id: string;
  category: string;
  skills: string;
}

export type SectionKey =
  | 'summary'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'certifications'
  | 'achievements'
  | 'languages'
  | 'interests'
  | 'custom';

export interface SectionMeta {
  key: string;
  label: string;
  visible: boolean;
  order: number;
  isCustom?: boolean;
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary: string;
  skills: SkillCategory[];
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  education: EducationEntry[];
  certifications: CertificationEntry[];
  achievements: AchievementEntry[];
  languages: LanguageEntry[];
  interests: string;
  customSections: CustomSectionEntry[];
  sectionOrder: SectionMeta[];
}

export interface ResumeStore extends ResumeData {
  updatePersonalInfo: (info: Partial<PersonalInfo>) => void;
  updateSummary: (summary: string) => void;

  addSkillCategory: () => void;
  updateSkillCategory: (id: string, data: Partial<SkillCategory>) => void;
  removeSkillCategory: (id: string) => void;

  addExperience: () => void;
  updateExperience: (id: string, data: Partial<ExperienceEntry>) => void;
  removeExperience: (id: string) => void;
  addExperienceBullet: (expId: string) => void;
  updateExperienceBullet: (expId: string, bulletId: string, text: string) => void;
  removeExperienceBullet: (expId: string, bulletId: string) => void;

  addProject: () => void;
  updateProject: (id: string, data: Partial<ProjectEntry>) => void;
  removeProject: (id: string) => void;
  addProjectBullet: (projectId: string) => void;
  updateProjectBullet: (projectId: string, bulletId: string, text: string) => void;
  removeProjectBullet: (projectId: string, bulletId: string) => void;

  addEducation: () => void;
  updateEducation: (id: string, data: Partial<EducationEntry>) => void;
  removeEducation: (id: string) => void;
  addEducationBullet: (eduId: string) => void;
  updateEducationBullet: (eduId: string, bulletId: string, text: string) => void;
  removeEducationBullet: (eduId: string, bulletId: string) => void;

  addCertification: () => void;
  updateCertification: (id: string, data: Partial<CertificationEntry>) => void;
  removeCertification: (id: string) => void;

  addAchievement: () => void;
  updateAchievement: (id: string, data: Partial<AchievementEntry>) => void;
  removeAchievement: (id: string) => void;

  addLanguage: () => void;
  updateLanguage: (id: string, data: Partial<LanguageEntry>) => void;
  removeLanguage: (id: string) => void;

  updateInterests: (interests: string) => void;

  addCustomSection: () => void;
  updateCustomSection: (id: string, data: Partial<CustomSectionEntry>) => void;
  removeCustomSection: (id: string) => void;
  addCustomSectionBullet: (sectionId: string) => void;
  updateCustomSectionBullet: (sectionId: string, bulletId: string, text: string) => void;
  removeCustomSectionBullet: (sectionId: string, bulletId: string) => void;

  updateSectionOrder: (sections: SectionMeta[]) => void;
  toggleSectionVisibility: (key: string) => void;
}
