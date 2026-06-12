/**
 * atsScorer.ts
 * Pure scoring engine. Takes a ParsedResume, returns ATSScoreResult.
 * All weights and thresholds are calibrated against real ATS systems
 * (Workday, Greenhouse, Lever, iCIMS, Taleo).
 */

import type {
  ATSScoreResult,
  ScoreParameter,
  ScoreLevel,
  ImprovementSuggestion,
  KeywordDensityItem,
  ParsedResume,
} from '@/types/parser';
import { ACTION_VERBS, RECOMMENDED_ACTION_VERBS } from './resumeParser';

// ── Helpers ──────────────────────────────────────────────────────────────────

function level(score: number): ScoreLevel {
  if (score >= 80) return 'excellent';
  if (score >= 60) return 'good';
  if (score >= 40) return 'fair';
  return 'poor';
}

function clamp(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, val));
}

function countOccurrences(text: string, word: string): number {
  const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
  return (text.match(re) ?? []).length;
}

// ── Industry keyword lists ───────────────────────────────────────────────────

const TECH_KEYWORDS = [
  'javascript', 'typescript', 'python', 'java', 'react', 'node', 'aws', 'docker',
  'kubernetes', 'sql', 'mongodb', 'postgresql', 'git', 'ci/cd', 'rest', 'api',
  'microservices', 'agile', 'scrum', 'machine learning', 'deep learning', 'data',
  'cloud', 'devops', 'linux', 'angular', 'vue', 'graphql', 'redis', 'terraform',
];

const SOFT_KEYWORDS = [
  'communication', 'leadership', 'teamwork', 'problem solving', 'collaboration',
  'analytical', 'initiative', 'adaptable', 'organized', 'detail-oriented',
];

const POWER_WORDS = [
  'achieved', 'improved', 'reduced', 'increased', 'managed', 'led', 'delivered',
  'launched', 'built', 'optimized', 'designed', 'implemented', 'developed',
  'spearheaded', 'transformed',
];

const FILLER_PHRASES = [
  'responsible for', 'duties included', 'helped with', 'worked on', 'assisted in',
  'involved in', 'participated in', 'was part of',
];

const ATS_BREAKING_PATTERNS = [
  'table', 'header', 'footer', 'text box', 'column', 'graphic', 'image', 'chart',
];

// ── Parameter Scorers ────────────────────────────────────────────────────────

function scoreContactInfo(parsed: ParsedResume): ScoreParameter {
  const c = parsed.contact;
  let score = 0;
  const suggestions: string[] = [];

  if (c.fullName) score += 20;
  else suggestions.push('Add your full name prominently at the top.');

  if (c.email) score += 25;
  else suggestions.push('Add a professional email address.');

  if (c.phone) score += 20;
  else suggestions.push('Include a phone number for recruiters to reach you.');

  if (c.location) score += 10;
  else suggestions.push('Add city/state or region — many ATS filter by location.');

  if (c.linkedin) score += 15;
  else suggestions.push('Add your LinkedIn profile URL — 87% of recruiters check it.');

  if (c.github || c.portfolio) score += 10;
  else suggestions.push('Add GitHub or portfolio URL to stand out for tech roles.');

  return {
    key: 'contact',
    label: 'Contact Information',
    score,
    maxScore: 100,
    level: level(score),
    details: `Found: ${[c.fullName && 'Name', c.email && 'Email', c.phone && 'Phone', c.location && 'Location', c.linkedin && 'LinkedIn', (c.github || c.portfolio) && 'Portfolio'].filter(Boolean).join(', ') || 'None'}`,
    suggestions,
  };
}

function scoreSummary(parsed: ParsedResume): ScoreParameter {
  const s = parsed.summary;
  const suggestions: string[] = [];
  let score = 0;

  if (!s) {
    suggestions.push('Add a professional summary — it\'s the first thing ATS and recruiters read.');
    return { key: 'summary', label: 'Summary Quality', score: 0, maxScore: 100, level: 'poor', details: 'No summary found.', suggestions };
  }

  const wordCount = s.split(/\s+/).length;

  if (wordCount >= 30) score += 30;
  else if (wordCount >= 15) { score += 15; suggestions.push('Expand your summary to 30–60 words for better impact.'); }
  else suggestions.push('Summary is too brief. Aim for 30–60 words covering your role, years of experience, and key skills.');

  if (wordCount <= 80) score += 20;
  else suggestions.push('Summary is too long. Keep it under 80 words to hold attention.');

  // Check for role/title mention
  if (parsed.contact.fullName && s.toLowerCase().includes(parsed.experience[0]?.position?.toLowerCase().split(' ')[0] ?? '___')) {
    score += 15;
  } else { score += 10; } // partial credit

  // Check for quantifiable metrics
  if (/\d+/.test(s)) { score += 20; }
  else suggestions.push('Add quantifiable metrics to your summary (e.g. "5+ years", "20% improvement").');

  // Check for filler phrases
  const hasFillers = FILLER_PHRASES.some((f) => s.toLowerCase().includes(f));
  if (!hasFillers) score += 20;
  else suggestions.push('Remove weak phrases like "responsible for" or "worked on" — use action verbs instead.');

  return {
    key: 'summary',
    label: 'Summary Quality',
    score: clamp(score),
    maxScore: 100,
    level: level(score),
    details: `${wordCount} words. ${/\d+/.test(s) ? 'Contains metrics.' : 'No metrics found.'}`,
    suggestions,
  };
}

function scoreSkills(parsed: ParsedResume): ScoreParameter {
  const skills = parsed.skills;
  const suggestions: string[] = [];
  let score = 0;

  if (skills.length === 0) {
    return {
      key: 'skills',
      label: 'Skills Coverage',
      score: 0,
      maxScore: 100,
      level: 'poor',
      details: 'No skills section detected.',
      suggestions: ['Add a dedicated Skills section — it\'s the most ATS-scanned section.'],
    };
  }

  // Quantity
  if (skills.length >= 15) score += 25;
  else if (skills.length >= 8) { score += 15; suggestions.push(`You have ${skills.length} skills listed. Add more to reach 15+ for better ATS matching.`); }
  else { score += 5; suggestions.push('Add more skills — aim for 15–25 relevant skills.'); }

  // Tech keyword overlap
  const lowerSkills = skills.map((s) => s.toLowerCase());
  const techMatches = TECH_KEYWORDS.filter((k) => lowerSkills.some((s) => s.includes(k)));
  if (techMatches.length >= 8) score += 35;
  else if (techMatches.length >= 4) { score += 20; suggestions.push('Include more industry-standard tech keywords (e.g. AWS, Docker, Git, REST APIs).'); }
  else { score += 5; suggestions.push('Your skills lack industry keywords. Add tools, frameworks, and platforms relevant to your target role.'); }

  // Categorization (heuristic: if any skill is > 30 chars it might be a category label)
  const hasCats = skills.some((s) => s.includes(':') || s.length > 25);
  if (hasCats) { score += 20; }
  else { score += 10; suggestions.push('Organize skills into categories (e.g. Frontend, Backend, Cloud) for better readability.'); }

  // Soft skills
  const hasSoft = SOFT_KEYWORDS.some((k) => lowerSkills.some((s) => s.includes(k)));
  if (hasSoft) score += 10;
  else suggestions.push('Include 2–3 soft skills (leadership, communication, collaboration).');

  // No buzzword spam
  const spammy = ['team player', 'hard worker', 'passionate', 'detail oriented'];
  const hasSpam = spammy.filter((w) => lowerSkills.some((s) => s.includes(w)));
  if (hasSpam.length === 0) score += 10;
  else suggestions.push(`Avoid cliché buzzwords: ${hasSpam.join(', ')}. Replace with concrete skills.`);

  return {
    key: 'skills',
    label: 'Skills Coverage',
    score: clamp(score),
    maxScore: 100,
    level: level(score),
    details: `${skills.length} skills found. Tech coverage: ${techMatches.length}/${TECH_KEYWORDS.length} keywords.`,
    suggestions,
  };
}

function scoreExperience(parsed: ParsedResume): ScoreParameter {
  const exp = parsed.experience;
  const suggestions: string[] = [];
  let score = 0;

  if (exp.length === 0) {
    return {
      key: 'experience',
      label: 'Experience Quality',
      score: 0,
      maxScore: 100,
      level: 'poor',
      details: 'No experience entries detected.',
      suggestions: ['Add a Work Experience section with company, role, dates, and bullet points.'],
    };
  }

  // Number of entries
  if (exp.length >= 2) score += 20;
  else { score += 10; suggestions.push('Add more work experience entries if available.'); }

  // Bullet points per entry
  const avgBullets = exp.reduce((a, e) => a + e.bullets.length, 0) / exp.length;
  if (avgBullets >= 3) score += 25;
  else if (avgBullets >= 1) { score += 15; suggestions.push('Add 3–5 bullet points per role describing responsibilities and achievements.'); }
  else suggestions.push('Each experience entry needs bullet points. Describe what you did and achieved.');

  // Action verbs
  const totalActionVerbs = exp.reduce((a, e) => a + e.actionVerbsUsed.length, 0);
  const totalBullets = exp.reduce((a, e) => a + e.bullets.length, 0);
  const actionVerbRatio = totalBullets > 0 ? totalActionVerbs / totalBullets : 0;

  if (actionVerbRatio >= 0.6) score += 20;
  else if (actionVerbRatio >= 0.3) { score += 12; suggestions.push('Start more bullet points with strong action verbs (Developed, Optimized, Led, Deployed).'); }
  else suggestions.push('Weak bullet points. Begin each with a power action verb like Built, Reduced, Shipped, Automated.');

  // Quantifiable results
  const allBullets = exp.flatMap((e) => e.bullets).join(' ');
  const metricCount = (allBullets.match(/\d+[%x]?|\$[\d,]+|[\d,]+\+/g) ?? []).length;
  if (metricCount >= 5) score += 20;
  else if (metricCount >= 2) { score += 12; suggestions.push('Add more quantifiable achievements (%, $, numbers). Aim for 5+ metrics across all experience.'); }
  else suggestions.push('No quantifiable results found. Recruiters and ATS rank resumes with measurable impact higher.');

  // Filler phrases
  const fillerCount = FILLER_PHRASES.filter((f) => allBullets.toLowerCase().includes(f)).length;
  if (fillerCount === 0) score += 15;
  else { score += 5; suggestions.push(`Remove ${fillerCount} weak phrase(s): ${FILLER_PHRASES.filter((f) => allBullets.toLowerCase().includes(f)).join(', ')}.`); }

  return {
    key: 'experience',
    label: 'Experience Quality',
    score: clamp(score),
    maxScore: 100,
    level: level(score),
    details: `${exp.length} roles. Avg ${avgBullets.toFixed(1)} bullets/role. ${metricCount} quantifiable metrics.`,
    suggestions,
  };
}

function scoreProjects(parsed: ParsedResume): ScoreParameter {
  const proj = parsed.projects;
  const suggestions: string[] = [];
  let score = 0;

  if (proj.length === 0) {
    return {
      key: 'projects',
      label: 'Project Quality',
      score: 0,
      maxScore: 100,
      level: 'poor',
      details: 'No projects section detected.',
      suggestions: ['Add a Projects section — critical for tech roles and recent graduates.'],
    };
  }

  if (proj.length >= 3) score += 25;
  else if (proj.length >= 1) { score += 15; suggestions.push('Add more projects — 3–5 is the sweet spot for tech resumes.'); }

  // Tech stack mentioned
  const withTech = proj.filter((p) => p.techStack.length > 0).length;
  if (withTech === proj.length) score += 25;
  else { score += 10; suggestions.push('Mention the tech stack for every project (e.g. React, Node.js, PostgreSQL).'); }

  // Bullet points
  const withBullets = proj.filter((p) => p.bullets.length >= 2).length;
  if (withBullets >= 2) score += 25;
  else { score += 10; suggestions.push('Add 2–3 bullet points per project describing what you built and its impact.'); }

  // Metrics in project bullets
  const allProjText = proj.flatMap((p) => p.bullets).join(' ');
  const hasMetrics = /\d+[%x]?|\$[\d,]+|[\d,]+\+/.test(allProjText);
  if (hasMetrics) score += 25;
  else suggestions.push('Add measurable outcomes to projects (users, performance improvement, uptime, etc.).');

  return {
    key: 'projects',
    label: 'Project Quality',
    score: clamp(score),
    maxScore: 100,
    level: level(score),
    details: `${proj.length} projects. ${withTech} with tech stack. ${withBullets} with bullet points.`,
    suggestions,
  };
}

function scoreResumeStructure(parsed: ParsedResume): ScoreParameter {
  const found = parsed.sectionsFound;
  const missing = parsed.sectionsMissing;
  const suggestions: string[] = [];

  const essentialSections = ['contact', 'summary', 'skills', 'experience', 'education'];
  const foundEssential = essentialSections.filter((s) => found.includes(s)).length;
  const structureScore = (foundEssential / essentialSections.length) * 70;

  const bonusSections = ['projects', 'certifications', 'achievements'];
  const foundBonus = bonusSections.filter((s) => found.includes(s)).length;
  const bonusScore = (foundBonus / bonusSections.length) * 30;

  missing.forEach((s) => {
    suggestions.push(`Add a "${s.charAt(0).toUpperCase() + s.slice(1)}" section — it is expected by ATS systems.`);
  });

  if (missing.length === 0) {
    suggestions.push('Excellent section coverage! All standard sections are present.');
  }

  const score = clamp(structureScore + bonusScore);

  return {
    key: 'structure',
    label: 'Resume Structure',
    score,
    maxScore: 100,
    level: level(score),
    details: `${found.length} sections found. Missing: ${missing.length > 0 ? missing.join(', ') : 'none'}.`,
    suggestions,
  };
}

function scoreKeywordDensity(parsed: ParsedResume): ScoreParameter {
  const text = parsed.rawText.toLowerCase();
  const wordCount = parsed.wordCount || 1;
  const suggestions: string[] = [];

  const techHits = TECH_KEYWORDS.filter((k) => text.includes(k)).length;
  const softHits = SOFT_KEYWORDS.filter((k) => text.includes(k)).length;
  const powerHits = POWER_WORDS.filter((k) => text.includes(k)).length;

  let score = 0;
  score += Math.min(40, (techHits / TECH_KEYWORDS.length) * 100 * 0.4);
  score += Math.min(20, (softHits / SOFT_KEYWORDS.length) * 100 * 0.2);
  score += Math.min(40, (powerHits / POWER_WORDS.length) * 100 * 0.4);

  if (techHits < 8) suggestions.push('Include more technical keywords relevant to your target role.');
  if (softHits < 3) suggestions.push('Add 2–3 soft skill keywords (leadership, collaboration, problem-solving).');
  if (powerHits < 6) suggestions.push('Use more power action verbs (achieved, optimized, built, deployed).');

  return {
    key: 'keywords',
    label: 'Keyword Density',
    score: clamp(score),
    maxScore: 100,
    level: level(score),
    details: `Tech: ${techHits} keywords. Soft: ${softHits}. Power words: ${powerHits}.`,
    suggestions,
  };
}

function scoreATSCompatibility(parsed: ParsedResume): ScoreParameter {
  const text = parsed.rawText.toLowerCase();
  const suggestions: string[] = [];
  let score = 100;
  const issues: string[] = [];

  // Check for ATS-breaking patterns mentioned in text
  ATS_BREAKING_PATTERNS.forEach((p) => {
    if (text.includes(p)) {
      score -= 15;
      issues.push(p);
    }
  });

  // Email format
  if (parsed.contact.email && !/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(parsed.contact.email)) {
    score -= 10;
    suggestions.push('Fix email format — some ATS reject non-standard email addresses.');
  }

  // Check for special/unicode characters
  const specialCharCount = (parsed.rawText.match(/[^\x00-\x7F]/g) ?? []).length;
  if (specialCharCount > 10) {
    score -= 15;
    suggestions.push('Remove special characters and unicode symbols — they confuse ATS parsers.');
  }

  // Check section headers exist
  if (parsed.sectionsFound.length < 4) {
    score -= 20;
    suggestions.push('Use standard section headers (Experience, Education, Skills) for better ATS parsing.');
  }

  if (issues.length > 0) {
    suggestions.push(`Potential ATS-breaking elements detected: ${issues.join(', ')}. Remove tables, text boxes, headers/footers.`);
  }

  if (score >= 90) suggestions.push('Great ATS compatibility — clean text structure detected.');

  return {
    key: 'ats_compat',
    label: 'ATS Compatibility',
    score: clamp(score),
    maxScore: 100,
    level: level(score),
    details: issues.length > 0 ? `Issues: ${issues.join(', ')}` : 'No major ATS-breaking elements detected.',
    suggestions,
  };
}

function scoreResumeLength(parsed: ParsedResume): ScoreParameter {
  const words = parsed.wordCount;
  const suggestions: string[] = [];
  let score = 0;
  let detail = '';

  if (words >= 400 && words <= 700) {
    score = 100;
    detail = `${words} words — ideal length for a one-page resume.`;
  } else if (words >= 300 && words < 400) {
    score = 70;
    detail = `${words} words — slightly short.`;
    suggestions.push('Add more detail to reach 400–700 words. Expand bullet points with results and context.');
  } else if (words > 700 && words <= 1000) {
    score = 75;
    detail = `${words} words — slightly long for one page.`;
    suggestions.push('Consider trimming to 700 words. Remove older roles or consolidate bullet points.');
  } else if (words < 300) {
    score = 30;
    detail = `${words} words — too short.`;
    suggestions.push('Resume is too sparse. Add detailed bullet points, a summary, and skills to reach 400+ words.');
  } else {
    score = 50;
    detail = `${words} words — too long.`;
    suggestions.push('Resume exceeds 2 pages. Cut oldest experience, trim bullets to 3–4 per role.');
  }

  return {
    key: 'length',
    label: 'Resume Length',
    score,
    maxScore: 100,
    level: level(score),
    details: detail,
    suggestions,
  };
}

function scoreReadability(parsed: ParsedResume): ScoreParameter {
  const text = parsed.rawText;
  const suggestions: string[] = [];
  let score = 0;

  // Avg sentence/bullet length
  const bullets = parsed.experience.flatMap((e) => e.bullets);
  const avgBulletWords = bullets.length > 0
    ? bullets.reduce((a, b) => a + b.split(/\s+/).length, 0) / bullets.length
    : 0;

  if (avgBulletWords >= 8 && avgBulletWords <= 20) {
    score += 30;
  } else if (avgBulletWords > 20) {
    score += 15;
    suggestions.push('Some bullet points are too long. Keep each under 20 words for scannability.');
  } else if (avgBulletWords > 0) {
    score += 10;
    suggestions.push('Bullet points are too brief. Add more context and results.');
  }

  // Consistent tense (past tense for old roles)
  const pastTenseVerbs = (text.match(/\b\w+ed\b/g) ?? []).length;
  const presentTenseVerbs = (text.match(/\b(manage|develop|build|lead|create|design)\b/gi) ?? []).length;
  if (pastTenseVerbs > presentTenseVerbs * 2) {
    score += 20;
  } else {
    score += 10;
    suggestions.push('Use past tense consistently for previous roles. Present tense only for current role.');
  }

  // No personal pronouns (I, me, my, we)
  const pronounCount = (text.match(/\b(I|me|my|we|our)\b/g) ?? []).length;
  if (pronounCount === 0) {
    score += 25;
  } else {
    score += 5;
    suggestions.push(`Remove ${pronounCount} personal pronoun(s) (I, me, my). ATS and hiring managers prefer third-person implied style.`);
  }

  // Consistent formatting (bullets present)
  const totalBullets = parsed.experience.reduce((a, e) => a + e.bullets.length, 0);
  if (totalBullets >= 6) {
    score += 25;
  } else {
    score += 10;
    suggestions.push('Add more bullet points across experience entries for better scannability.');
  }

  return {
    key: 'readability',
    label: 'Readability',
    score: clamp(score),
    maxScore: 100,
    level: level(score),
    details: `Avg bullet length: ${avgBulletWords.toFixed(1)} words. ${pronounCount} personal pronouns.`,
    suggestions,
  };
}

function scoreActionVerbs(parsed: ParsedResume): ScoreParameter {
  const allBullets = parsed.experience.flatMap((e) => e.bullets);
  const suggestions: string[] = [];
  let score = 0;

  if (allBullets.length === 0) {
    return {
      key: 'action_verbs',
      label: 'Action Verbs',
      score: 0,
      maxScore: 100,
      level: 'poor',
      details: 'No bullet points to analyze.',
      suggestions: ['Add bullet points to experience entries starting with strong action verbs.'],
    };
  }

  const verbsFound = new Set<string>();
  const bulletsWithVerb = allBullets.filter((b) => {
    const firstWord = b.split(/\s+/)[0]?.toLowerCase() ?? '';
    if (ACTION_VERBS.has(firstWord)) {
      verbsFound.add(firstWord);
      return true;
    }
    return false;
  });

  const ratio = bulletsWithVerb.length / allBullets.length;

  if (ratio >= 0.8) score += 50;
  else if (ratio >= 0.5) { score += 30; suggestions.push(`${Math.round((1 - ratio) * allBullets.length)} bullet(s) don't start with action verbs. Fix them to start with Developed, Built, Led, etc.`); }
  else { score += 10; suggestions.push('Most bullets lack action verbs. Every bullet should start with a strong verb: Architected, Shipped, Optimized, Deployed...'); }

  // Variety of verbs
  if (verbsFound.size >= 6) score += 30;
  else if (verbsFound.size >= 3) { score += 15; suggestions.push('Diversify your action verbs — avoid repeating the same verb.'); }
  else suggestions.push('Use a variety of action verbs to show different competencies.');

  // No weak starts
  const weakStarts = ['worked', 'helped', 'assisted', 'supported', 'was', 'did', 'made'];
  const weakCount = allBullets.filter((b) => weakStarts.includes(b.split(/\s+/)[0]?.toLowerCase() ?? '')).length;
  if (weakCount === 0) score += 20;
  else { suggestions.push(`Replace ${weakCount} weak verb(s) (worked, helped, assisted) with stronger alternatives.`); }

  return {
    key: 'action_verbs',
    label: 'Action Verbs',
    score: clamp(score),
    maxScore: 100,
    level: level(score),
    details: `${bulletsWithVerb.length}/${allBullets.length} bullets start with action verbs. ${verbsFound.size} unique verbs.`,
    suggestions,
  };
}

// ── Keyword Density Analysis ─────────────────────────────────────────────────

function buildKeywordDensity(parsed: ParsedResume): KeywordDensityItem[] {
  const text = parsed.rawText.toLowerCase();
  const wordCount = parsed.wordCount || 1;
  const items: KeywordDensityItem[] = [];

  const allKeywords = [
    ...TECH_KEYWORDS.map((k) => ({ k, cat: 'Technical' })),
    ...SOFT_KEYWORDS.map((k) => ({ k, cat: 'Soft Skill' })),
    ...POWER_WORDS.map((k) => ({ k, cat: 'Power Word' })),
  ];

  for (const { k, cat } of allKeywords) {
    const count = countOccurrences(text, k);
    if (count > 0) {
      items.push({
        keyword: k,
        count,
        density: parseFloat(((count / wordCount) * 100).toFixed(2)),
        category: cat,
      });
    }
  }

  return items.sort((a, b) => b.count - a.count).slice(0, 30);
}

// ── Improvement Suggestions ──────────────────────────────────────────────────

function buildImprovements(
  params: ScoreParameter[],
  parsed: ParsedResume
): ImprovementSuggestion[] {
  const improvements: ImprovementSuggestion[] = [];

  params.forEach((p) => {
    p.suggestions.slice(0, 2).forEach((s) => {
      const priority: ImprovementSuggestion['priority'] =
        p.score < 30 ? 'critical' : p.score < 60 ? 'high' : p.score < 80 ? 'medium' : 'low';
      improvements.push({
        priority,
        category: p.label,
        title: s.split('.')[0] + '.',
        description: s,
      });
    });
  });

  // Sort: critical → high → medium → low
  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  return improvements.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
}

// ── Grade Calculator ─────────────────────────────────────────────────────────

function calcGrade(score: number): ATSScoreResult['grade'] {
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

// ── Main Scorer ──────────────────────────────────────────────────────────────

export function scoreResume(parsed: ParsedResume): ATSScoreResult {
  // Weights (must sum to 1.0)
  const WEIGHTS: Record<string, number> = {
    structure: 0.12,
    contact: 0.10,
    summary: 0.10,
    skills: 0.12,
    experience: 0.18,
    projects: 0.10,
    keywords: 0.10,
    ats_compat: 0.08,
    length: 0.05,
    readability: 0.03,
    action_verbs: 0.02,
  };

  const parameters: ScoreParameter[] = [
    scoreResumeStructure(parsed),
    scoreContactInfo(parsed),
    scoreSummary(parsed),
    scoreSkills(parsed),
    scoreExperience(parsed),
    scoreProjects(parsed),
    scoreKeywordDensity(parsed),
    scoreATSCompatibility(parsed),
    scoreResumeLength(parsed),
    scoreReadability(parsed),
    scoreActionVerbs(parsed),
  ];

  // Weighted overall score
  const overallScore = clamp(
    Math.round(
      parameters.reduce((sum, p) => sum + p.score * (WEIGHTS[p.key] ?? 0.05), 0)
    )
  );

  const weakAreas = parameters
    .filter((p) => p.score < 60)
    .sort((a, b) => a.score - b.score)
    .map((p) => p.label);

  const formattingIssues: string[] = [];
  const atsParam = parameters.find((p) => p.key === 'ats_compat');
  if (atsParam && atsParam.score < 80) {
    formattingIssues.push(...atsParam.suggestions.filter((s) => !s.includes('Great')));
  }
  if (parsed.wordCount < 300) formattingIssues.push('Resume is too short — likely missing content.');
  if (parsed.wordCount > 1000) formattingIssues.push('Resume exceeds recommended length — trim to 2 pages maximum.');

  // Missing keywords (tech keywords not found in resume)
  const foundTech = TECH_KEYWORDS.filter((k) => parsed.rawText.toLowerCase().includes(k));
  const missingKeywords = TECH_KEYWORDS.filter((k) => !foundTech.includes(k)).slice(0, 15);

  // Action verbs
  const allBullets = parsed.experience.flatMap((e) => e.bullets);
  const actionVerbsFound = Array.from(
    new Set(
      allBullets
        .map((b) => b.split(/\s+/)[0]?.toLowerCase() ?? '')
        .filter((w) => ACTION_VERBS.has(w))
    )
  ).map((w) => w.charAt(0).toUpperCase() + w.slice(1));

  const actionVerbsMissing = RECOMMENDED_ACTION_VERBS.filter(
    (v) => !actionVerbsFound.map((a) => a.toLowerCase()).includes(v.toLowerCase())
  ).slice(0, 12);

  const improvements = buildImprovements(parameters, parsed);
  const keywordDensity = buildKeywordDensity(parsed);

  return {
    overallScore,
    grade: calcGrade(overallScore),
    parameters,
    weakAreas,
    missingSections: parsed.sectionsMissing,
    missingKeywords,
    formattingIssues,
    improvements,
    keywordDensity,
    actionVerbsFound,
    actionVerbsMissing,
  };
}
