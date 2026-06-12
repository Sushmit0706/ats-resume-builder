/**
 * resumeParser.ts
 *
 * Handles three OCR/extraction formats:
 *  A) Clean text-layer PDF / DOCX  — bullet chars present, one sentence per line
 *  B) Tesseract OCR of image PDF   — no bullet chars, action verbs start lines,
 *                                    long lines wrap mid-sentence, " | tech" tags
 *                                    appended inline, hyphens spaced as " - "
 *  C) Our own builder PDF          — ALL-CAPS headers, same OCR artifacts as B
 */

import type {
  ParsedResume, ParsedContact, ParsedExperience,
  ParsedEducation, ParsedProject, ParsedCertification,
} from '@/types/parser';

// ── Section vocabulary ────────────────────────────────────────────────────────

const SECTION_MAP: Record<string, string> = {
  'professional summary':'summary','career summary':'summary',
  'executive summary':'summary','summary':'summary','profile':'summary',
  'objective':'summary','about me':'summary','career objective':'summary','about':'summary',
  'skills':'skills','technical skills':'skills','core competencies':'skills',
  'competencies':'skills','technologies':'skills','tech stack':'skills',
  'tools & technologies':'skills','tools and technologies':'skills',
  'expertise':'skills','key skills':'skills','technical expertise':'skills','skill set':'skills',
  'experience':'experience','work experience':'experience',
  'professional experience':'experience','employment history':'experience',
  'work history':'experience','career history':'experience',
  'internship':'experience','internships':'experience','employment':'experience',
  'projects':'projects','personal projects':'projects','key projects':'projects',
  'academic projects':'projects','project experience':'projects',
  'project work':'projects','selected projects':'projects','notable projects':'projects',
  'education':'education','academic background':'education',
  'educational background':'education','academic qualifications':'education',
  'qualifications':'education',
  'certifications':'certifications','certificates':'certifications',
  'professional certifications':'certifications',
  'licenses & certifications':'certifications',
  'licenses and certifications':'certifications',
  'courses':'certifications','training':'certifications',
  'achievements':'achievements','awards':'achievements','honors':'achievements',
  'awards & achievements':'achievements','awards and achievements':'achievements',
  'accomplishments':'achievements','honors & awards':'achievements',
  'languages':'languages','language skills':'languages',
  'interests':'interests','hobbies':'interests',
  'hobbies & interests':'interests','hobbies and interests':'interests',
};

const REQUIRED_SECTIONS = ['summary','skills','experience','education','projects','certifications'];

// ── Regexes ───────────────────────────────────────────────────────────────────

const EMAIL_RE    = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/;
const PHONE_RE    = /(\+?[\d][\d\s\-(). ]{6,}\d)/;
const LINKEDIN_RE = /linkedin\.com\/in\/[\w\-]+/i;
const GITHUB_RE   = /github\.com\/[\w\-]+/i;
const URL_RE      = /https?:\/\/[^\s]+|www\.[^\s]+/gi;
const DATE_RE     = /(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,.\-]*\d{4}|\d{4}\s*[-–]\s*(?:present|current|\d{4})|present|current)/gi;

const DEGREE_KEYWORDS = [
  'bachelor',"bachelor's",'master',"master's",'phd','ph.d',
  'b.sc','b.tech','btech','m.tech','mtech','b.e','mba',
  'bca','mca','diploma','associate','doctor','b.com','m.com',
];

export const ACTION_VERBS = new Set([
  'achieved','accelerated','accomplished','architected','automated','awarded',
  'built','boosted','collaborated','created','contributed','coordinated',
  'decreased','delivered','deployed','designed','developed','directed',
  'drove','enhanced','engineered','established','executed','expanded',
  'facilitated','generated','grew','implemented','improved','increased',
  'integrated','launched','led','maintained','managed','migrated','modernized',
  'optimized','orchestrated','owned','partnered','pioneered','produced',
  'reduced','refactored','released','restructured','scaled','shipped',
  'simplified','solved','spearheaded','streamlined','transformed','upgraded',
  'supported','exposed',
]);

export const RECOMMENDED_ACTION_VERBS = [
  'Achieved','Architected','Automated','Built','Delivered','Deployed',
  'Designed','Developed','Enhanced','Engineered','Implemented','Improved',
  'Launched','Led','Optimized','Orchestrated','Reduced','Scaled','Shipped',
  'Spearheaded','Streamlined','Transformed',
];

const TECH_KEYWORDS_SET = new Set([
  'react','angular','vue','node','nodejs','express','django','flask',
  'spring','nextjs','nuxtjs','typescript','javascript','python','java',
  'golang','rust','c++','c#','php','ruby','swift','kotlin','dart',
  'flutter','react native','mongodb','postgresql','mysql','redis','sqlite',
  'firebase','supabase','aws','gcp','azure','docker','kubernetes','git',
  'graphql','rest','tailwind','bootstrap','material ui','sass','css',
  'html','tensorflow','pytorch','scikit','pandas','numpy','fastapi',
  'nestjs','prisma','sequelize','terraform','jenkins','ci/cd','redux',
  'axios','razorpay','mapbox','leaflet','socket','websocket','stripe',
]);

// ── Step 0: OCR pre-processing ────────────────────────────────────────────────
// Fixes artifacts that appear when Tesseract reads a typeset resume PDF:
//   • " - " spaced hyphens  →  "-"  (OCR reads "multi - tenant" instead of "multi-tenant")
//   • " | tech, tags"        removed from end of lines (OCR picks up column separators
//                            from the preview and appends tech keywords mid-sentence)
//   • Lone "|" lines         removed (OCR reads the contact-line separator as its own line)

function fixOCR(raw: string): string {
  return raw
    // Lone | on its own line (from contact bar separator)
    .replace(/^\s*\|\s*$/gm, '')
    // Spaced hyphen used as word-separator or dash: " - " → "-"
    // Keep " – " (en-dash used for date ranges)
    .replace(/\s+-\s+/g, '-')
    // Strip inline tech-tag suffixes: " | rest"  " | node, flask, python"
    // These appear when the resume has a side-column or when OCR picks up
    // the tech stack listed to the right of a bullet continuation line
    .replace(/\s*\|\s*[a-z][a-z0-9\s,._\-]{0,60}$/gim, '')
    // Remove stray lone | remaining after above (mid-line)
    .replace(/\s*\|\s*$/gm, '')
    // Collapse multiple spaces
    .replace(/[ \t]{2,}/g, ' ');
}

// ── Normalise ─────────────────────────────────────────────────────────────────

function normalise(raw: string): string {
  const afterOCR = fixOCR(raw);
  return afterOCR
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/^\s*(page\s*)?\d+\s*$/gim, '')
    .trim();
}

// ── Section detection ─────────────────────────────────────────────────────────

function detectSection(line: string): string | null {
  const cleaned = line.replace(/[:\-|_•·\s]+$/, '').trim();
  const lower   = cleaned.toLowerCase();
  return SECTION_MAP[lower] ?? null;
}

function isHeaderLine(line: string): { yes: boolean; key: string | null } {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 70) return { yes: false, key: null };

  const key = detectSection(trimmed);
  if (key) return { yes: true, key };

  // ALL-CAPS lines = OCR from our own builder PDF
  if (trimmed === trimmed.toUpperCase() && trimmed.length > 2 && /[A-Z]/.test(trimmed)) {
    const lower = trimmed.toLowerCase().replace(/[:\-|_\s]+/g, ' ').trim();
    for (const [k, v] of Object.entries(SECTION_MAP)) {
      if (lower === k || lower.includes(k) || k.includes(lower)) {
        return { yes: true, key: v };
      }
    }
  }

  return { yes: false, key: null };
}

// ── Split raw text into named sections ────────────────────────────────────────

interface RawSection { key: string; lines: string[] }

function splitSections(text: string): RawSection[] {
  const lines    = text.split('\n');
  const sections: RawSection[] = [{ key: 'header', lines: [] }];

  for (const line of lines) {
    const { yes, key } = isHeaderLine(line);
    if (yes && key) {
      sections.push({ key, lines: [] });
    } else {
      sections[sections.length - 1].lines.push(line);
    }
  }

  const merged = new Map<string, string[]>();
  for (const { key, lines } of sections) {
    merged.set(key, [...(merged.get(key) ?? []), ...lines]);
  }
  return [...merged.entries()].map(([key, lines]) => ({ key, lines }));
}

function getSectionText(sections: RawSection[], key: string): string {
  return sections.find(s => s.key === key)?.lines.join('\n').trim() ?? '';
}

// ── Bullet helpers ────────────────────────────────────────────────────────────

function isBullet(line: string): boolean {
  return /^[\u2022\-\*▪►\u25CF]\s+/.test(line) || /^\d+\.\s+/.test(line);
}

function stripBullet(line: string): string {
  return line.replace(/^[\u2022\-\*▪►\u25CF\d.]+\s*/, '').trim();
}

function isActionVerbLine(line: string): boolean {
  const first = line.split(/\s+/)[0]?.toLowerCase() ?? '';
  return ACTION_VERBS.has(first) && line.length > 12;
}

// ── Contact ───────────────────────────────────────────────────────────────────
// Only searches the true header block (before first section heading).
// The location regex requires a real city name pattern (lowercase letter in first
// word = no abbreviations like REST, AWS, APIs).

function extractContact(headerLines: string[], _fullText: string): ParsedContact {
  const searchText = headerLines.join('\n');

  const email     = searchText.match(EMAIL_RE)?.[0] ?? '';
  const phone     = searchText.match(PHONE_RE)?.[0] ?? '';
  const linkedin  = searchText.match(LINKEDIN_RE)?.[0] ?? '';
  const github    = searchText.match(GITHUB_RE)?.[0] ?? '';
  const allUrls   = searchText.match(URL_RE) ?? [];
  const portfolio = allUrls.find(u => !u.includes('linkedin') && !u.includes('github')) ?? '';

  const nameLine = headerLines.find(l =>
    l.trim().length > 2 && l.trim().length < 60 &&
    !EMAIL_RE.test(l) &&
    !PHONE_RE.test(l) &&
    !/https?:\/\//i.test(l) &&
    !/linkedin|github/i.test(l) &&
    !detectSection(l.trim())
  ) ?? '';

  // Location: "City, State" — left side must start Capital+lowercase (not an abbreviation)
  const locRegex = /\b([A-Z][a-z][a-zA-Z\s]{1,25},\s*(?:[A-Z]{2}|[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})?))\b/;
  const location = searchText.match(locRegex)?.[1]?.trim() ?? '';

  return { fullName: nameLine.trim(), email, phone, linkedin, github, portfolio, location };
}

// ── Skills ────────────────────────────────────────────────────────────────────

function extractSkills(text: string): string[] {
  const cleaned = text
    .replace(/^(technical\s+)?skills?:?\s*/gi, '')
    .replace(/\n/g, ',');

  return cleaned
    .split(/[,|•·]/)
    .map(s => s.trim())
    .filter(s => s.length > 1 && s.length < 60 && /[a-zA-Z]/.test(s));
}

// ── Experience ────────────────────────────────────────────────────────────────
// "Position , Company Date" is often one combined line in PDFs.
// We split on the company-separator pattern after stripping dates.

function splitPositionCompany(line: string): { position: string; company: string } {
  const noDate = line
    .replace(DATE_RE, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .replace(/[\s,–—\-]+$/, '');

  const sepMatch = noDate.match(/^(.+?)\s+[,–|]\s+(.+)$/);
  if (sepMatch) {
    const left  = sepMatch[1].trim();
    const right = sepMatch[2].trim();
    if (right.length > 2 && /[a-zA-Z]/.test(right)) {
      return { position: left, company: right };
    }
  }
  return { position: noDate, company: '' };
}

function extractExperience(text: string): ParsedExperience[] {
  if (!text.trim()) return [];

  const blocks = text.split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
  const results: ParsedExperience[] = [];

  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) continue;

    const bulletLines    = lines.filter(isBullet).map(stripBullet);
    const nonBulletLines = lines.filter(l => !isBullet(l));
    const actionLines    = nonBulletLines.filter(isActionVerbLine);
    const metaLines      = nonBulletLines.filter(l => !isActionVerbLine(l));
    const allBullets     = [...bulletLines, ...actionLines].filter(Boolean);

    if (!metaLines.length && !allBullets.length) continue;

    const dateMatch   = block.match(DATE_RE);
    const duration    = dateMatch ? [...new Set(dateMatch)].join(' – ') : '';
    const firstMeta   = metaLines[0] ?? '';
    const { position, company } = splitPositionCompany(firstMeta);

    const secondMeta  = metaLines[1] ?? '';
    const isLocLine   = /^[A-Z][a-z]+[\s,]+[A-Z][a-z]+$/.test(secondMeta.trim()) ||
                        /^[A-Z][a-z]+,\s+[A-Z]{2}$/.test(secondMeta.trim());
    const resolvedCompany = company || (!isLocLine && secondMeta
      ? secondMeta.replace(DATE_RE, '').replace(/[\s,–—\-]+$/, '').trim()
      : '');

    if (position || allBullets.length > 0) {
      results.push({
        position,
        company: resolvedCompany,
        duration,
        bullets: allBullets,
        actionVerbsUsed: allBullets
          .map(b => b.split(/\s+/)[0]?.toLowerCase() ?? '')
          .filter(w => ACTION_VERBS.has(w)),
      });
    }
  }

  return results;
}

// ── Projects ──────────────────────────────────────────────────────────────────
// Two-pass approach:
//   Pass 1: Merge continuation lines (lines that wrap mid-sentence in OCR)
//   Pass 2: State-machine boundary detection for individual projects

// Words/patterns that indicate a line is an orphaned OCR fragment, not a project name
const FRAGMENT_WORDS = new Set([
  'tracking','stages','services','types','variations','data','insights',
  'details','results','features','steps','notes','description','overview',
  'items','components','applications','systems','solutions','platforms',
  'workflows','processes','tasks',
]);

function isValidProjectName(line: string): boolean {
  const t = line.trim();
  if (t.length < 5 || t.length > 90) return false;
  if (!/^[A-Z]/.test(t)) return false;         // must start with capital
  if (isBullet(t)) return false;
  if (isActionVerbLine(t)) return false;
  // Reject single-word fragments
  const lower  = t.toLowerCase().replace(/[^a-z\s]/g, '').trim();
  const words  = lower.split(/\s+/).filter(w => w.length > 1);
  if (words.length === 1 && FRAGMENT_WORDS.has(words[0])) return false;
  if (words.length < 2) return false;
  // Reject lines that end with ')' but have no opening '(' — continuation fragment
  if (t.endsWith(')') && !t.includes('(')) return false;
  return true;
}

// A line is a continuation of the previous line when:
//  - starts lowercase (sentence fragment)
//  - starts with closing punctuation
//  - is very short and doesn't look like a project name
function isContinuation(line: string): boolean {
  const t = line.trim();
  if (!t) return false;
  if (/^[a-z]/.test(t)) return true;           // starts lowercase → continuation
  if (/^\)/.test(t)) return true;              // starts with ) → continuation
  if (t.length < 30 && !isValidProjectName(t) && !isActionVerbLine(t) && !isBullet(t)) return true;
  return false;
}

function extractProjects(text: string): ParsedProject[] {
  if (!text.trim()) return [];

  const rawLines = text.split('\n').map(l => l.trim()).filter(Boolean);

  // ── Pass 1: merge continuation lines ────────────────────────────────────────
  const merged: string[] = [];
  for (const line of rawLines) {
    // Skip standalone URL lines (they have no parseable project info)
    const isUrlLine = /^https?:\/\//i.test(line) ||
                      /^(live|repo|url|link|github|demo|source)[\s:]/i.test(line);
    if (isUrlLine) continue;

    if (merged.length > 0 && isContinuation(line)) {
      // Append to previous line
      merged[merged.length - 1] = merged[merged.length - 1] + ' ' + line;
    } else {
      merged.push(line);
    }
  }

  // ── Pass 2: state-machine project extraction ─────────────────────────────────
  const projects: ParsedProject[] = [];
  let cName    = '';
  let cBullets: string[] = [];

  const flush = () => {
    if (cName || cBullets.length > 0) {
      const combined = (cName + ' ' + cBullets.join(' ')).toLowerCase();
      const techStack = Array.from(TECH_KEYWORDS_SET).filter(t => combined.includes(t));
      projects.push({ name: cName, techStack, bullets: [...cBullets] });
      cName    = '';
      cBullets = [];
    }
  };

  for (const line of merged) {
    const t = line.trim();
    if (!t) continue;

    if (isBullet(t)) {
      cBullets.push(stripBullet(t));
      continue;
    }

    if (isActionVerbLine(t)) {
      cBullets.push(t);
      continue;
    }

    // Plain text line — determine if it's a real project name or a stray fragment
    if (isValidProjectName(t)) {
      // Valid project name → flush current project and start new
      if (cBullets.length > 0) flush();
      if (!cName) cName = t;
      // If cName was already set (e.g. sub-header), ignore this
    } else {
      // Not a valid project name — it's a stray fragment/orphaned word
      // If we already have bullets, flush (treat it as a project boundary)
      // and use an EMPTY name (converter will mark it as uncertain)
      if (cBullets.length > 0) {
        flush();
        // Don't set cName to the fragment — leave it empty
      }
      // If we have a running project with no bullets yet, just ignore this fragment
    }
  }

  flush(); // flush final project

  return projects.filter(p => p.name.length > 0 || p.bullets.length > 0);
}

// ── Education ─────────────────────────────────────────────────────────────────

function extractEducation(text: string): ParsedEducation[] {
  if (!text.trim()) return [];

  const blocks = text.split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
  const effectiveBlocks = blocks.length >= 1 ? blocks : [text.trim()];

  return effectiveBlocks
    .map(block => {
      const lines  = block.split('\n').map(l => l.trim()).filter(Boolean);
      if (!lines.length) return null;

      const joined    = lines.join(' ');
      const hasDegree = DEGREE_KEYWORDS.some(kw => joined.toLowerCase().includes(kw));
      if (!hasDegree && lines.length < 2) return null;

      const yearMatch   = joined.match(/\b(19|20)\d{2}\b/);
      const gpaMatch    = joined.match(/gpa[:\s]*([0-9.]+)/i);
      const degreeMatch = joined.match(
        /\b(bachelor['s]?|master['s]?|phd|ph\.d|b\.tech|btech|m\.tech|mtech|b\.e|mba|bca|mca|b\.sc|m\.sc|diploma|associate)[^\n,|]*/i
      );

      return {
        institution: lines[0],
        degree:      degreeMatch?.[0]?.trim() ?? '',
        field:       '',
        year:        yearMatch?.[0] ?? '',
        gpa:         gpaMatch?.[1]  ?? '',
      } as ParsedEducation;
    })
    .filter((e): e is ParsedEducation => e !== null);
}

// ── Certifications ────────────────────────────────────────────────────────────

function extractCertifications(text: string): ParsedCertification[] {
  if (!text.trim()) return [];
  return text
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 4)
    .map(l => {
      const clean  = stripBullet(l);
      const parts  = clean.split(/\s*[-–|]\s*/);
      return { name: parts[0]?.trim() ?? clean, issuer: parts[1]?.trim() ?? '' };
    });
}

// ── Main ──────────────────────────────────────────────────────────────────────

export function parseResumeText(rawText: string): ParsedResume {
  const text     = normalise(rawText);
  const sections = splitSections(text);

  const headerLines  = getSectionText(sections, 'header').split('\n');
  const summaryText  = getSectionText(sections, 'summary');
  const skillsText   = getSectionText(sections, 'skills');
  const expText      = getSectionText(sections, 'experience');
  const projText     = getSectionText(sections, 'projects');
  const eduText      = getSectionText(sections, 'education');
  const certText     = getSectionText(sections, 'certifications');
  const achText      = getSectionText(sections, 'achievements');
  const langText     = getSectionText(sections, 'languages');

  const contact        = extractContact(headerLines, text);
  const skills         = extractSkills(skillsText);
  const experience     = extractExperience(expText);
  const projects       = extractProjects(projText);
  const education      = extractEducation(eduText);
  const certifications = extractCertifications(certText);

  const achievements = achText
    .split('\n')
    .map(l => stripBullet(l).trim())
    .filter(l => l.length > 5);

  const languages = langText
    .split(/[,\n|]/)
    .map(l => l.trim())
    .filter(l => l.length > 1 && l.length < 30);

  const sectionsFound: string[] = [];
  if (contact.email || contact.phone)  sectionsFound.push('contact');
  if (summaryText.length > 10)          sectionsFound.push('summary');
  if (skills.length > 0)               sectionsFound.push('skills');
  if (experience.length > 0)           sectionsFound.push('experience');
  if (education.length > 0)            sectionsFound.push('education');
  if (projects.length > 0)             sectionsFound.push('projects');
  if (certifications.length > 0)       sectionsFound.push('certifications');
  if (achievements.length > 0)         sectionsFound.push('achievements');
  if (languages.length > 0)            sectionsFound.push('languages');

  return {
    rawText: text,
    wordCount: text.split(/\s+/).filter(Boolean).length,
    charCount: text.length,
    contact,
    summary: summaryText,
    skills,
    experience,
    projects,
    education,
    certifications,
    achievements,
    languages,
    sectionsFound,
    sectionsMissing: REQUIRED_SECTIONS.filter(s => !sectionsFound.includes(s)),
  };
}