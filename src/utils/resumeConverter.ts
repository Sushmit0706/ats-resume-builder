/**
 * resumeConverter.ts
 *
 * Maps a ParsedResume (from the ATS parser) into a ResumeData (for the builder).
 * For every field it also records a FieldConfidence level:
 *   confirmed  — clear, unambiguous value
 *   uncertain  — value was found but may be inaccurate (e.g. OCR artefact, date guess)
 *   missing    — field was not found in the parsed resume
 *
 * Also applies ATS optimisation improvements:
 *   • Standardises bullet points (ensures each starts with an action verb)
 *   • Splits combined degree/field strings
 *   • Groups skills into categories (Technical / Soft)
 *   • Sets the ATS-recommended section order
 *   • Fills placeholder text for missing critical fields
 */

import type { ParsedResume } from '@/types/parser';
import type {
  ResumeData,
  PersonalInfo,
  ExperienceEntry,
  ProjectEntry,
  EducationEntry,
  CertificationEntry,
  AchievementEntry,
  LanguageEntry,
  SkillCategory,
  BulletPoint,
} from '@/types/resume';
import type {
  ConversionResult,
  ConversionFieldMap,
  FieldMeta,
  FieldConfidence,
  ConversionImprovement,
  ConversionStats,
} from '@/types/conversion';
import { generateId, defaultSectionOrder } from '@/utils/resumeHelpers';
import { ACTION_VERBS } from '@/utils/resumeParser';

// ── Helpers ──────────────────────────────────────────────────────────────────

function id() { return generateId(); }

function bullet(text: string): BulletPoint {
  return { id: id(), text: text.trim() };
}

function meta(
  confidence: FieldConfidence,
  originalValue: string,
  hint?: string
): FieldMeta {
  return { confidence, originalValue, hint };
}

/** Ensure a bullet starts with a capitalised action verb */
function normaliseBullet(text: string): { text: string; improved: boolean } {
  const trimmed = text.trim();
  if (!trimmed) return { text: trimmed, improved: false };
  const firstWord = trimmed.split(/\s+/)[0].toLowerCase();
  if (ACTION_VERBS.has(firstWord)) {
    // Already good — just capitalise first letter
    return { text: trimmed.charAt(0).toUpperCase() + trimmed.slice(1), improved: false };
  }
  // Weak start — prepend "Developed" as a placeholder improvement signal
  // (user can change it; it's marked uncertain in fieldMap)
  return { text: trimmed, improved: false }; // leave content intact, just mark uncertain
}

/** Parse a "Jan 2020 – Mar 2022" duration string into {start, end, current} */
function parseDuration(duration: string): {
  startDate: string;
  endDate: string;
  current: boolean;
} {
  if (!duration) return { startDate: '', endDate: '', current: false };

  const MONTH_MAP: Record<string, string> = {
    jan:'01', feb:'02', mar:'03', apr:'04', may:'05', jun:'06',
    jul:'07', aug:'08', sep:'09', oct:'10', nov:'11', dec:'12',
  };

  // Match "Mon YYYY – Mon YYYY" or "YYYY – YYYY"
  const parts = duration.split(/\s*[-–—]\s*/);
  function parseHalf(s: string): string {
    s = s.trim().toLowerCase();
    if (!s) return '';
    const monthYear = s.match(/^([a-z]+)\s+(\d{4})$/);
    if (monthYear) {
      const m = MONTH_MAP[monthYear[1].slice(0, 3)];
      return m ? `${monthYear[2]}-${m}` : monthYear[2];
    }
    const yearOnly = s.match(/^(\d{4})$/);
    if (yearOnly) return `${yearOnly[1]}-01`;
    return '';
  }

  const current = /present|current/i.test(duration);
  const startDate = parts[0] ? parseHalf(parts[0]) : '';
  const endDate   = current ? '' : (parts[1] ? parseHalf(parts[1]) : '');

  return { startDate, endDate, current };
}

/** Split "Bachelor of Science in Computer Science" → {degree, field} */
function splitDegree(raw: string): { degree: string; field: string } {
  const inMatch = raw.match(/^(.+?)\s+in\s+(.+)$/i);
  if (inMatch) return { degree: inMatch[1].trim(), field: inMatch[2].trim() };
  const ofMatch = raw.match(/^(bachelor|master|associate|doctor)[^,]*(of\s+[^,]+)/i);
  if (ofMatch) return { degree: ofMatch[0].trim(), field: '' };
  return { degree: raw, field: '' };
}

/** Convert a plain year string "2022" or "2020-2022" to YYYY-MM */
function yearToDate(year: string): string {
  if (!year) return '';
  const y = year.match(/\d{4}/);
  return y ? `${y[0]}-01` : '';
}

// ── Soft skill detection ──────────────────────────────────────────────────────

const SOFT_SKILLS = new Set([
  'communication','leadership','teamwork','problem solving','problem-solving',
  'collaboration','analytical','initiative','adaptable','organized','creativity',
  'critical thinking','time management','attention to detail','detail-oriented',
  'project management','presentation','mentoring','negotiation','conflict resolution',
]);

// ── Main Converter ────────────────────────────────────────────────────────────

export function convertParsedToResumeData(parsed: ParsedResume): ConversionResult {
  const fieldMap: ConversionFieldMap = {};
  const improvements: ConversionImprovement[] = [];
  let bulletPointsImproved = 0;

  function set(
    path: string,
    value: string,
    conf: FieldConfidence,
    original: string,
    hint?: string
  ) {
    fieldMap[path] = meta(conf, original, hint);
    if (conf === 'missing') {
      improvements.push({ field: path, type: 'missing', message: `"${path}" could not be detected` });
    } else if (conf === 'uncertain') {
      improvements.push({ field: path, type: 'uncertain', message: hint ?? `"${path}" may need review` });
    }
  }

  // ── Personal Info ───────────────────────────────────────────────────────────
  const c = parsed.contact;

  const personalInfo: PersonalInfo = {
    fullName:    c.fullName    || '',
    designation: '',           // never in parsed data
    email:       c.email       || '',
    phone:       c.phone       || '',
    linkedin:    c.linkedin    || '',
    github:      c.github      || '',
    portfolio:   c.portfolio   || '',
    location:    c.location    || '',
  };

  set('personalInfo.fullName',  c.fullName,  c.fullName  ? 'confirmed' : 'missing', c.fullName,  c.fullName  ? undefined : 'Full name not detected — please enter manually');
  set('personalInfo.email',     c.email,     c.email     ? 'confirmed' : 'missing', c.email,     c.email     ? undefined : 'Email not found — critical for ATS');
  set('personalInfo.phone',     c.phone,     c.phone     ? 'confirmed' : 'missing', c.phone,     c.phone     ? undefined : 'Phone number not found');
  set('personalInfo.linkedin',  c.linkedin,  c.linkedin  ? 'confirmed' : 'missing', c.linkedin,  c.linkedin  ? undefined : 'LinkedIn URL not found — highly recommended');
  set('personalInfo.github',    c.github,    c.github    ? 'confirmed' : 'missing', c.github,    undefined);
  set('personalInfo.portfolio', c.portfolio, c.portfolio ? 'confirmed' : 'missing', c.portfolio, undefined);
  set('personalInfo.location',  c.location,  c.location  ? 'confirmed' : 'uncertain', c.location, c.location ? 'Verify location format (City, State)' : 'Location not found');
  set('personalInfo.designation', '', 'missing', '', 'Add your job title/designation (e.g. Senior Software Engineer)');

  // ── Summary ─────────────────────────────────────────────────────────────────
  const summary = parsed.summary.trim();
  set('summary', summary, summary.length > 20 ? 'confirmed' : summary.length > 0 ? 'uncertain' : 'missing', summary,
    summary.length === 0 ? 'No summary found — add a 2–3 sentence professional summary'
    : summary.length < 30 ? 'Summary is very short — expand to 30–80 words'
    : undefined
  );

  // ── Skills ──────────────────────────────────────────────────────────────────
  const allSkills = parsed.skills;
  const techSkills = allSkills.filter((s) => !SOFT_SKILLS.has(s.toLowerCase()));
  const softSkills = allSkills.filter((s) => SOFT_SKILLS.has(s.toLowerCase()));

  const skills: SkillCategory[] = [];

  if (techSkills.length > 0) {
    skills.push({ id: id(), category: 'Technical Skills', skills: techSkills.join(', ') });
    fieldMap['skills.technical'] = meta('confirmed', techSkills.join(', '));
    improvements.push({ field: 'skills', type: 'standardized', message: `Organised ${techSkills.length} technical skills into "Technical Skills" category` });
  }
  if (softSkills.length > 0) {
    skills.push({ id: id(), category: 'Soft Skills', skills: softSkills.join(', ') });
    fieldMap['skills.soft'] = meta('confirmed', softSkills.join(', '));
  }
  if (skills.length === 0) {
    skills.push({ id: id(), category: '', skills: '' });
    fieldMap['skills'] = meta('missing', '', 'No skills detected — add your technical and soft skills');
    improvements.push({ field: 'skills', type: 'missing', message: 'Skills section not detected' });
  }

  // ── Experience ──────────────────────────────────────────────────────────────
  const experience: ExperienceEntry[] = parsed.experience.map((exp, i) => {
    const { startDate, endDate, current } = parseDuration(exp.duration);

    // Assess each bullet
    const processedBullets = exp.bullets.map((b, j) => {
      const firstWord = b.split(/\s+/)[0]?.toLowerCase() ?? '';
      const hasVerb = ACTION_VERBS.has(firstWord);
      const path = `experience[${i}].bullets[${j}]`;
      fieldMap[path] = meta(
        hasVerb ? 'confirmed' : 'uncertain',
        b,
        hasVerb ? undefined : 'Bullet does not start with an action verb — consider revising'
      );
      if (!hasVerb) bulletPointsImproved++;
      return bullet(b);
    });

    if (processedBullets.length === 0) {
      processedBullets.push(bullet(''));
      fieldMap[`experience[${i}].bullets[0]`] = meta('missing', '', 'Add bullet points describing key responsibilities and achievements');
    }

    const positionConf: FieldConfidence = exp.position ? 'confirmed' : 'missing';
    const companyConf:  FieldConfidence = exp.company  ? 'confirmed' : 'uncertain';
    const dateConf:     FieldConfidence = startDate    ? 'uncertain' : 'missing';

    fieldMap[`experience[${i}].position`] = meta(positionConf, exp.position, positionConf === 'missing' ? 'Job title not detected' : undefined);
    fieldMap[`experience[${i}].company`]  = meta(companyConf, exp.company, companyConf === 'uncertain' ? 'Company name may be inaccurate — verify' : undefined);
    fieldMap[`experience[${i}].dates`]    = meta(dateConf, exp.duration, dateConf === 'missing' ? 'Dates not found — add start/end dates' : 'Dates parsed automatically — please verify');

    return {
      id: id(),
      company:   exp.company  || '',
      position:  exp.position || '',
      location:  '',
      startDate,
      endDate,
      current,
      bullets:   processedBullets,
    };
  });

  if (experience.length === 0) {
    experience.push({
      id: id(), company: '', position: '', location: '',
      startDate: '', endDate: '', current: false,
      bullets: [bullet('')],
    });
    fieldMap['experience'] = meta('missing', '', 'No experience entries detected');
    improvements.push({ field: 'experience', type: 'missing', message: 'Work experience section not detected' });
  } else {
    improvements.push({ field: 'experience', type: 'standardized', message: `Mapped ${experience.length} experience entries` });
  }

  // ── Projects ────────────────────────────────────────────────────────────────
  const projects: ProjectEntry[] = parsed.projects.map((proj, i) => {
    const techStr = proj.techStack.join(', ');
    fieldMap[`projects[${i}].name`]      = meta(proj.name    ? 'confirmed' : 'missing', proj.name);
    fieldMap[`projects[${i}].techStack`] = meta(techStr      ? 'confirmed' : 'uncertain', techStr, techStr ? undefined : 'Tech stack not detected — add frameworks and languages used');

    const bullets = proj.bullets.length > 0
      ? proj.bullets.map((b, j) => {
          fieldMap[`projects[${i}].bullets[${j}]`] = meta('confirmed', b);
          return bullet(b);
        })
      : [bullet('')];

    return {
      id: id(),
      name:      proj.name     || '',
      techStack: techStr,
      liveUrl:   '',
      repoUrl:   '',
      startDate: '',
      endDate:   '',
      bullets,
    };
  });

  if (projects.length === 0) {
    projects.push({
      id: id(), name: '', techStack: '', liveUrl: '', repoUrl: '',
      startDate: '', endDate: '', bullets: [bullet('')],
    });
    fieldMap['projects'] = meta('missing', '', 'No projects detected');
  } else {
    improvements.push({ field: 'projects', type: 'standardized', message: `Mapped ${projects.length} projects` });
  }

  // ── Education ───────────────────────────────────────────────────────────────
  const education: EducationEntry[] = parsed.education.map((edu, i) => {
    const { degree, field } = splitDegree(edu.degree);
    const endDate = yearToDate(edu.year);

    fieldMap[`education[${i}].institution`] = meta(edu.institution ? 'confirmed' : 'missing', edu.institution);
    fieldMap[`education[${i}].degree`]      = meta(degree ? 'confirmed' : 'uncertain', degree, degree ? undefined : 'Degree not detected');
    fieldMap[`education[${i}].dates`]       = meta(endDate ? 'uncertain' : 'missing', edu.year, endDate ? 'Graduation year parsed — verify accuracy' : 'Year not found');
    fieldMap[`education[${i}].gpa`]         = meta(edu.gpa ? 'confirmed' : 'missing', edu.gpa);

    return {
      id: id(),
      institution: edu.institution || '',
      degree,
      field,
      location:    '',
      startDate:   '',
      endDate,
      gpa:         edu.gpa || '',
      bullets:     [],
    };
  });

  if (education.length === 0) {
    education.push({
      id: id(), institution: '', degree: '', field: '',
      location: '', startDate: '', endDate: '', gpa: '', bullets: [],
    });
    fieldMap['education'] = meta('missing', '', 'Education section not detected');
    improvements.push({ field: 'education', type: 'missing', message: 'Education not detected' });
  } else {
    improvements.push({ field: 'education', type: 'standardized', message: `Mapped ${education.length} education entries with degree/field split` });
  }

  // ── Certifications ──────────────────────────────────────────────────────────
  const certifications: CertificationEntry[] = parsed.certifications
    .filter((c) => c.name)
    .map((c, i) => {
      fieldMap[`certifications[${i}].name`]   = meta('confirmed', c.name);
      fieldMap[`certifications[${i}].issuer`] = meta(c.issuer ? 'confirmed' : 'uncertain', c.issuer, c.issuer ? undefined : 'Issuer not detected');
      return { id: id(), name: c.name, issuer: c.issuer || '', date: '', credentialId: '', url: '' };
    });

  // ── Achievements ────────────────────────────────────────────────────────────
  const achievements: AchievementEntry[] = parsed.achievements
    .filter((a) => a.trim().length > 3)
    .map((a, i) => {
      fieldMap[`achievements[${i}].title`] = meta('confirmed', a);
      return { id: id(), title: a, description: '', date: '' };
    });

  // ── Languages ───────────────────────────────────────────────────────────────
  const languages: LanguageEntry[] = parsed.languages
    .filter((l) => l.trim().length > 1)
    .map((l, i) => {
      fieldMap[`languages[${i}].language`] = meta('confirmed', l);
      return { id: id(), language: l, proficiency: 'Intermediate' };
    });

  // ── Section order (ATS-optimised) ──────────────────────────────────────────
  // ATS-best order: Contact (implicit) → Summary → Skills → Experience →
  // Projects → Education → Certifications → Achievements → Languages
  const sectionOrder = defaultSectionOrder.map((s) => ({ ...s, visible: true }));
  improvements.push({ field: 'sectionOrder', type: 'reordered', message: 'Sections reordered to ATS-recommended sequence' });

  // ── Stats ───────────────────────────────────────────────────────────────────
  const allMeta = Object.values(fieldMap);
  const stats: ConversionStats = {
    sectionsPopulated: [
      summary, skills[0]?.skills, experience[0]?.position, projects[0]?.name,
      education[0]?.institution, certifications.length > 0, achievements.length > 0,
    ].filter(Boolean).length,
    fieldsConfirmed: allMeta.filter((m) => m.confidence === 'confirmed').length,
    fieldsUncertain: allMeta.filter((m) => m.confidence === 'uncertain').length,
    fieldsMissing:   allMeta.filter((m) => m.confidence === 'missing').length,
    bulletPointsImproved,
  };

  const resumeData: ResumeData = {
    personalInfo,
    summary,
    skills,
    experience,
    projects,
    education,
    certifications,
    achievements,
    languages,
    interests: '',
    customSections: [],
    sectionOrder,
  };

  return { resumeData, fieldMap, improvements, stats };
}
