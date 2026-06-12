import type { ParsedJD } from '@/types/jdAnalyzer';

// ── Tech keyword master list (shared with resumeParser) ───────────────────────
const TECH_KEYWORDS = new Set([
  'javascript','typescript','python','java','c++','c#','go','golang','rust',
  'swift','kotlin','dart','ruby','php','scala','r','matlab',
  'react','angular','vue','nextjs','nuxtjs','svelte','remix',
  'node','nodejs','express','fastapi','django','flask','spring','nestjs',
  'graphql','rest','restful','grpc','websocket','oauth','jwt',
  'mongodb','postgresql','mysql','redis','sqlite','cassandra','dynamodb','elasticsearch',
  'aws','gcp','azure','heroku','vercel','netlify','cloudflare',
  'docker','kubernetes','terraform','ansible','jenkins','github actions','ci/cd','gitlab','circleci',
  'html','css','sass','tailwind','bootstrap','material ui','styled-components',
  'redux','zustand','mobx','rxjs','webpack','vite','babel',
  'git','linux','bash','nginx','apache',
  'machine learning','deep learning','pytorch','tensorflow','scikit','pandas','numpy',
  'kafka','rabbitmq','celery','airflow',
  'ios','android','react native','flutter','expo',
  'figma','sketch','adobe','photoshop','illustrator',
  'agile','scrum','kanban','jira','confluence','notion',
  'mapbox','gis','leaflet','threejs','d3','chart.js',
]);

const SOFT_SKILLS = new Set([
  'communication','leadership','teamwork','collaboration','problem-solving','problem solving',
  'analytical','critical thinking','adaptable','adaptability','organized','detail-oriented',
  'initiative','creativity','creative','time management','self-motivated','motivated',
  'interpersonal','presentation','mentoring','coaching','strategic','ownership',
  'cross-functional','stakeholder','fast-paced','deadline','prioritize','multitask',
]);

// Seniority signals
const SENIORITY_MAP: Record<string, ParsedJD['seniorityLevel']> = {
  intern: 'intern', internship: 'intern', trainee: 'intern',
  junior: 'junior', 'entry level': 'junior', 'entry-level': 'junior', associate: 'junior',
  'mid level': 'mid', 'mid-level': 'mid', 'software engineer': 'mid', developer: 'mid',
  senior: 'senior', 'sr.': 'senior', sr: 'senior',
  lead: 'lead', principal: 'lead', staff: 'lead',
  manager: 'manager', director: 'manager', head: 'manager', vp: 'manager',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function normaliseJD(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+$/gm, '')
    .trim();
}

function extractBullets(text: string): string[] {
  return text
    .split('\n')
    .map(l => l.replace(/^[\u2022\-\*▪►•\d.]+\s*/, '').trim())
    .filter(l => l.length > 15 && l.length < 300);
}

function extractKeywords(text: string): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();

  // Tech keywords
  for (const kw of TECH_KEYWORDS) {
    if (lower.includes(kw)) found.add(kw);
  }

  // Extract quoted phrases and parenthetical abbreviations  
  const quoted = text.match(/"([^"]{2,30})"/g) ?? [];
  quoted.forEach(q => found.add(q.replace(/"/g, '').trim().toLowerCase()));

  // Extract ALL-CAPS abbreviations (AWS, REST, API etc.)
  const caps = text.match(/\b[A-Z]{2,10}\b/g) ?? [];
  caps.forEach(c => {
    if (c.length >= 2 && c.length <= 8) found.add(c.toLowerCase());
  });

  return [...found].filter(k => k.length > 1);
}

function extractSoftSkills(text: string): string[] {
  const lower = text.toLowerCase();
  return [...SOFT_SKILLS].filter(s => lower.includes(s));
}

function detectSeniority(text: string): ParsedJD['seniorityLevel'] {
  const lower = text.toLowerCase().slice(0, 500); // check title/top
  for (const [signal, level] of Object.entries(SENIORITY_MAP)) {
    if (lower.includes(signal)) return level;
  }
  return 'unknown';
}

function extractExperienceRequirement(text: string): string {
  // "3+ years", "3-5 years", "minimum 5 years", "at least 2 years"
  const patterns = [
    /(\d+)\+?\s*(?:to|-)\s*(\d+)\s*years?/i,
    /(\d+)\+\s*years?/i,
    /minimum\s+(?:of\s+)?(\d+)\s*years?/i,
    /at\s+least\s+(\d+)\s*years?/i,
    /(\d+)\s*years?\s+(?:of\s+)?experience/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[0].trim();
  }
  return '';
}

function extractEducationRequirement(text: string): string {
  const patterns = [
    /bachelor'?s?(?:\s+degree)?(?:\s+in\s+[\w\s]+)?/i,
    /master'?s?(?:\s+degree)?(?:\s+in\s+[\w\s]+)?/i,
    /phd|ph\.d|doctorate/i,
    /b\.?tech|b\.?e\.|m\.?tech/i,
    /degree in [\w\s]+/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[0].trim();
  }
  return '';
}

function extractJobTitle(text: string): string {
  // First non-empty line is usually the job title
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const firstLines = lines.slice(0, 5);
  // Title is usually short (< 60 chars) and Title Case or ALL CAPS
  for (const l of firstLines) {
    if (l.length < 70 && l.length > 3 && !/^(about|we are|join|apply|location|remote)/i.test(l)) {
      return l;
    }
  }
  return firstLines[0] ?? '';
}

function extractCompany(text: string): string {
  const patterns = [
    /(?:at|@|company:|organization:)\s*([A-Z][^\n,]{2,40})/i,
    /(?:join|work at|working at)\s+([A-Z][^\n,]{2,40})/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m?.[1]) return m[1].trim();
  }
  return '';
}

function extractRequiredSkills(text: string): { required: string[]; niceToHave: string[] } {
  const lower = text.toLowerCase();
  const required: string[] = [];
  const nice: string[] = [];

  // Split into required vs nice-to-have sections
  const sections = text.split(/\n{2,}/);
  for (const section of sections) {
    const sLower = section.toLowerCase();
    const isNice = /nice.to.have|preferred|bonus|plus|advantageous|desirable/i.test(sLower);

    const lines = extractBullets(section);
    for (const line of lines) {
      const lineLower = line.toLowerCase();

      // Find tech keywords in this line
      for (const kw of TECH_KEYWORDS) {
        if (lineLower.includes(kw)) {
          const target = isNice ? nice : required;
          const display = kw.charAt(0).toUpperCase() + kw.slice(1);
          if (!target.includes(display)) target.push(display);
        }
      }
    }
  }

  return { required: [...new Set(required)], niceToHave: [...new Set(nice)] };
}

function extractResponsibilities(text: string): string[] {
  // Look for "responsibilities" section
  const respSection = text.match(
    /(?:responsibilities|what you.ll do|role|your role|duties|key responsibilities)[:\s]*\n([\s\S]{100,1500}?)(?:\n\n|\n(?:requirements|qualifications|skills|about|what we|nice))/i
  );
  if (respSection?.[1]) {
    return extractBullets(respSection[1]).slice(0, 10);
  }
  // Fall back: first block of bullets
  return extractBullets(text).slice(0, 8);
}

// ── Main parser ───────────────────────────────────────────────────────────────

export function parseJD(rawText: string): ParsedJD {
  const text = normaliseJD(rawText);
  const { required, niceToHave } = extractRequiredSkills(text);

  return {
    rawText: text,
    jobTitle:           extractJobTitle(text),
    company:            extractCompany(text),
    requiredSkills:     required,
    niceToHaveSkills:   niceToHave,
    requiredExperience: extractExperienceRequirement(text),
    requiredEducation:  extractEducationRequirement(text),
    responsibilities:   extractResponsibilities(text),
    keywords:           extractKeywords(text),
    techKeywords:       [...TECH_KEYWORDS].filter(k => text.toLowerCase().includes(k)),
    softSkills:         extractSoftSkills(text),
    seniorityLevel:     detectSeniority(text),
  };
}
