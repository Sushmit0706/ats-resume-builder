import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ResumeStore, PersonalInfo, ExperienceEntry, ProjectEntry, EducationEntry, CertificationEntry, AchievementEntry, LanguageEntry, CustomSectionEntry, SkillCategory, SectionMeta } from '@/types/resume';
import {
  createExperience,
  createProject,
  createEducation,
  createCertification,
  createAchievement,
  createLanguage,
  createCustomSection,
  createSkillCategory,
  createBullet,
  defaultSectionOrder,
  generateId,
} from '@/utils/resumeHelpers';

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set) => ({
      personalInfo: {
        fullName: '',
        designation: '',
        email: '',
        phone: '',
        linkedin: '',
        github: '',
        portfolio: '',
        location: '',
      },
      summary: '',
      skills: [createSkillCategory()],
      experience: [createExperience()],
      projects: [createProject()],
      education: [createEducation()],
      certifications: [],
      achievements: [],
      languages: [],
      interests: '',
      customSections: [],
      sectionOrder: defaultSectionOrder,

      // Personal Info
      updatePersonalInfo: (info: Partial<PersonalInfo>) =>
        set((state) => ({ personalInfo: { ...state.personalInfo, ...info } })),

      // Summary
      updateSummary: (summary: string) => set({ summary }),

      // Skills
      addSkillCategory: () =>
        set((state) => ({ skills: [...state.skills, createSkillCategory()] })),
      updateSkillCategory: (id: string, data: Partial<SkillCategory>) =>
        set((state) => ({
          skills: state.skills.map((s) => (s.id === id ? { ...s, ...data } : s)),
        })),
      removeSkillCategory: (id: string) =>
        set((state) => ({ skills: state.skills.filter((s) => s.id !== id) })),

      // Experience
      addExperience: () =>
        set((state) => ({ experience: [...state.experience, createExperience()] })),
      updateExperience: (id: string, data: Partial<ExperienceEntry>) =>
        set((state) => ({
          experience: state.experience.map((e) => (e.id === id ? { ...e, ...data } : e)),
        })),
      removeExperience: (id: string) =>
        set((state) => ({ experience: state.experience.filter((e) => e.id !== id) })),
      addExperienceBullet: (expId: string) =>
        set((state) => ({
          experience: state.experience.map((e) =>
            e.id === expId ? { ...e, bullets: [...e.bullets, createBullet()] } : e
          ),
        })),
      updateExperienceBullet: (expId: string, bulletId: string, text: string) =>
        set((state) => ({
          experience: state.experience.map((e) =>
            e.id === expId
              ? { ...e, bullets: e.bullets.map((b) => (b.id === bulletId ? { ...b, text } : b)) }
              : e
          ),
        })),
      removeExperienceBullet: (expId: string, bulletId: string) =>
        set((state) => ({
          experience: state.experience.map((e) =>
            e.id === expId ? { ...e, bullets: e.bullets.filter((b) => b.id !== bulletId) } : e
          ),
        })),

      // Projects
      addProject: () =>
        set((state) => ({ projects: [...state.projects, createProject()] })),
      updateProject: (id: string, data: Partial<ProjectEntry>) =>
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? { ...p, ...data } : p)),
        })),
      removeProject: (id: string) =>
        set((state) => ({ projects: state.projects.filter((p) => p.id !== id) })),
      addProjectBullet: (projectId: string) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, bullets: [...p.bullets, createBullet()] } : p
          ),
        })),
      updateProjectBullet: (projectId: string, bulletId: string, text: string) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId
              ? { ...p, bullets: p.bullets.map((b) => (b.id === bulletId ? { ...b, text } : b)) }
              : p
          ),
        })),
      removeProjectBullet: (projectId: string, bulletId: string) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, bullets: p.bullets.filter((b) => b.id !== bulletId) } : p
          ),
        })),

      // Education
      addEducation: () =>
        set((state) => ({ education: [...state.education, createEducation()] })),
      updateEducation: (id: string, data: Partial<EducationEntry>) =>
        set((state) => ({
          education: state.education.map((e) => (e.id === id ? { ...e, ...data } : e)),
        })),
      removeEducation: (id: string) =>
        set((state) => ({ education: state.education.filter((e) => e.id !== id) })),
      addEducationBullet: (eduId: string) =>
        set((state) => ({
          education: state.education.map((e) =>
            e.id === eduId ? { ...e, bullets: [...e.bullets, createBullet()] } : e
          ),
        })),
      updateEducationBullet: (eduId: string, bulletId: string, text: string) =>
        set((state) => ({
          education: state.education.map((e) =>
            e.id === eduId
              ? { ...e, bullets: e.bullets.map((b) => (b.id === bulletId ? { ...b, text } : b)) }
              : e
          ),
        })),
      removeEducationBullet: (eduId: string, bulletId: string) =>
        set((state) => ({
          education: state.education.map((e) =>
            e.id === eduId ? { ...e, bullets: e.bullets.filter((b) => b.id !== bulletId) } : e
          ),
        })),

      // Certifications
      addCertification: () =>
        set((state) => ({ certifications: [...state.certifications, createCertification()] })),
      updateCertification: (id: string, data: Partial<CertificationEntry>) =>
        set((state) => ({
          certifications: state.certifications.map((c) => (c.id === id ? { ...c, ...data } : c)),
        })),
      removeCertification: (id: string) =>
        set((state) => ({ certifications: state.certifications.filter((c) => c.id !== id) })),

      // Achievements
      addAchievement: () =>
        set((state) => ({ achievements: [...state.achievements, createAchievement()] })),
      updateAchievement: (id: string, data: Partial<AchievementEntry>) =>
        set((state) => ({
          achievements: state.achievements.map((a) => (a.id === id ? { ...a, ...data } : a)),
        })),
      removeAchievement: (id: string) =>
        set((state) => ({ achievements: state.achievements.filter((a) => a.id !== id) })),

      // Languages
      addLanguage: () =>
        set((state) => ({ languages: [...state.languages, createLanguage()] })),
      updateLanguage: (id: string, data: Partial<LanguageEntry>) =>
        set((state) => ({
          languages: state.languages.map((l) => (l.id === id ? { ...l, ...data } : l)),
        })),
      removeLanguage: (id: string) =>
        set((state) => ({ languages: state.languages.filter((l) => l.id !== id) })),

      // Interests
      updateInterests: (interests: string) => set({ interests }),

      // Custom Sections
      addCustomSection: () =>
        set((state) => {
          const newSection = createCustomSection();
          const newMeta: SectionMeta = {
            key: `custom_${newSection.id}`,
            label: newSection.title,
            visible: true,
            order: state.sectionOrder.length,
            isCustom: true,
          };
          return {
            customSections: [...state.customSections, newSection],
            sectionOrder: [...state.sectionOrder, newMeta],
          };
        }),
      updateCustomSection: (id: string, data: Partial<CustomSectionEntry>) =>
        set((state) => ({
          customSections: state.customSections.map((s) => (s.id === id ? { ...s, ...data } : s)),
          sectionOrder: data.title
            ? state.sectionOrder.map((s) =>
                s.key === `custom_${id}` ? { ...s, label: data.title! } : s
              )
            : state.sectionOrder,
        })),
      removeCustomSection: (id: string) =>
        set((state) => ({
          customSections: state.customSections.filter((s) => s.id !== id),
          sectionOrder: state.sectionOrder.filter((s) => s.key !== `custom_${id}`),
        })),
      addCustomSectionBullet: (sectionId: string) =>
        set((state) => ({
          customSections: state.customSections.map((s) =>
            s.id === sectionId ? { ...s, bullets: [...s.bullets, createBullet()] } : s
          ),
        })),
      updateCustomSectionBullet: (sectionId: string, bulletId: string, text: string) =>
        set((state) => ({
          customSections: state.customSections.map((s) =>
            s.id === sectionId
              ? { ...s, bullets: s.bullets.map((b) => (b.id === bulletId ? { ...b, text } : b)) }
              : s
          ),
        })),
      removeCustomSectionBullet: (sectionId: string, bulletId: string) =>
        set((state) => ({
          customSections: state.customSections.map((s) =>
            s.id === sectionId ? { ...s, bullets: s.bullets.filter((b) => b.id !== bulletId) } : s
          ),
        })),

      // Section Order
      updateSectionOrder: (sections: SectionMeta[]) => set({ sectionOrder: sections }),
      toggleSectionVisibility: (key: string) =>
        set((state) => ({
          sectionOrder: state.sectionOrder.map((s) =>
            s.key === key ? { ...s, visible: !s.visible } : s
          ),
        })),
    }),
    {
      name: 'ats-resume-storage',
    }
  )
);
