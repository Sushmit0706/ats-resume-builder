import type { ParsedResume } from '@/types/parser';
import type { ParsedJD, JDMatchResult, JDSuggestion, GapSection, KeywordMatchItem } from '@/types/jdAnalyzer';

// ── Normalise token for fuzzy matching ───────────────────────────────────────

function tok(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// Checks if skill `a` is in text considering common abbreviations and plurals
function skillInText(skill: string, text: string): 'exact' | 'partial' | null {
  const sl   = skill.toLowerCase();
  const tl   = text.toLowerCase();
  const st   = tok(skill);

  // Exact word boundary match
  const exactRe = new RegExp(`\\b${sl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  if (exactRe.test(tl)) return 'exact';

  // Token match (handles "Node.js" vs "nodejs" vs "node")
  if (st.length > 3 && tl.includes(st)) return 'partial';

  // Alias map — common abbreviations
  const ALIASES: Record<string, string[]> = {
    javascript: ['js', 'es6', 'es2015', 'ecmascript'],
    typescript: ['ts'],
    python: ['py'],
    react: ['reactjs', 'react.js'],
    node: ['nodejs', 'node.js'],
    kubernetes: ['k8s'],
    postgresql: ['postgres', 'psql'],
    mongodb: ['mongo'],
    'c#': ['csharp', 'dotnet', '.net'],
    'c++': ['cpp'],
    graphql: ['gql'],
    'ci/cd': ['cicd', 'ci cd', 'continuous integration', 'continuous deployment'],
  };

  const aliases = ALIASES[sl] ?? [];
  for (const alias of aliases) {
    if (tl.includes(alias)) return 'partial';
  }

  return null;
}

function countInText(word: string, text: string): number {
  const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
  return (text.match(re) ?? []).length;
}

function gradeFromScore(score: number): JDMatchResult['grade'] {
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

// ── Individual comparison functions ──────────────────────────────────────────

function compareSkills(resumeText: string, jd: ParsedJD) {
  const allJDSkills = [...new Set([...jd.requiredSkills, ...jd.niceToHaveSkills])];
  const matched: string[] = [];
  const missing: string[] = [];
  const partial: string[] = [];

  for (const skill of allJDSkills) {
    const result = skillInText(skill, resumeText);
    if (result === 'exact') matched.push(skill);
    else if (result === 'partial') partial.push(skill);
    else missing.push(skill);
  }

  const score = allJDSkills.length === 0
    ? 100
    : Math.round(((matched.length + partial.length * 0.5) / allJDSkills.length) * 100);

  return { matched, missing, partial, score };
}

function compareKeywords(resumeText: string, jd: ParsedJD): {
  matched: string[];
  missing: string[];
  items: KeywordMatchItem[];
  score: number;
} {
  const items: KeywordMatchItem[] = [];
  let matchedCount = 0;

  for (const kw of jd.keywords) {
    const inResume   = countInText(kw, resumeText);
    const inJD       = countInText(kw, jd.rawText);
    const found      = inResume > 0;
    if (found) matchedCount++;
    items.push({ keyword: kw, inResume: found, frequency: inResume, jdFrequency: inJD });
  }

  items.sort((a, b) => b.jdFrequency - a.jdFrequency);

  const score     = jd.keywords.length === 0 ? 100 : Math.round((matchedCount / jd.keywords.length) * 100);
  const matched   = items.filter(i => i.inResume).map(i => i.keyword);
  const missing   = items.filter(i => !i.inResume).map(i => i.keyword);

  return { matched, missing, items, score };
}

function compareTech(resumeText: string, jd: ParsedJD) {
  const matched: string[] = [];
  const missing: string[] = [];

  for (const tech of jd.techKeywords) {
    if (skillInText(tech, resumeText)) matched.push(tech);
    else missing.push(tech);
  }

  const total = jd.techKeywords.length;
  const score = total === 0 ? 100 : Math.round((matched.length / total) * 100);
  return { matched, missing, score };
}

function compareExperience(resumeText: string, jd: ParsedJD): number {
  if (!jd.requiredExperience) return 75; // no requirement stated → neutral

  const yearsMatch = jd.requiredExperience.match(/(\d+)/);
  const required   = yearsMatch ? parseInt(yearsMatch[1], 10) : 0;

  // Check resume for year mentions
  const resumeYears = resumeText.match(/(\d+)\+?\s*years?/gi) ?? [];
  let maxFound = 0;
  for (const y of resumeYears) {
    const n = parseInt(y, 10);
    if (!isNaN(n) && n < 30) maxFound = Math.max(maxFound, n);
  }

  if (!required) return 75;
  if (maxFound >= required)          return 100;
  if (maxFound >= required * 0.75)   return 75;
  if (maxFound >= required * 0.5)    return 50;
  return 30;
}

function compareResponsibilities(resumeText: string, jd: ParsedJD): number {
  if (!jd.responsibilities.length) return 75;

  let matches = 0;
  for (const resp of jd.responsibilities) {
    const keywords = resp.toLowerCase().split(/\s+/).filter(w => w.length > 4);
    const matchCount = keywords.filter(w => resumeText.toLowerCase().includes(w)).length;
    if (matchCount >= Math.ceil(keywords.length * 0.4)) matches++;
  }

  return Math.round((matches / jd.responsibilities.length) * 100);
}

// ── Strengths & Weaknesses ────────────────────────────────────────────────────

function deriveStrengths(
  resumeText: string,
  skillsScore: number,
  kwScore: number,
  techScore: number,
  matched: string[],
): string[] {
  const s: string[] = [];

  if (skillsScore >= 70) s.push(`Strong skills alignment — ${matched.length} required skills matched`);
  if (techScore >= 70)   s.push('Technology stack well-matched to the role');
  if (kwScore >= 65)     s.push('Good keyword density for ATS optimization');
  if (/\d+%|\d+x|\$\d+|\d+k\+/i.test(resumeText)) s.push('Resume includes quantified achievements with metrics');
  if (/lead|led|managed|mentor/i.test(resumeText)) s.push('Demonstrates leadership and team management experience');
  if (/aws|gcp|azure|cloud/i.test(resumeText) && /cloud|aws|gcp|azure/i.test(matched.join(' '))) {
    s.push('Cloud platform experience matches JD requirements');
  }

  return s.slice(0, 5);
}

function deriveWeaknesses(
  missing: string[],
  missingKw: string[],
  expScore: number,
  respScore: number,
): string[] {
  const w: string[] = [];

  if (missing.length > 4)        w.push(`${missing.length} required skills not found in resume`);
  if (missingKw.length > 5)      w.push('Several JD keywords missing — ATS may filter out resume');
  if (expScore < 50)             w.push('Experience level may not meet the stated requirements');
  if (respScore < 50)            w.push('Resume responsibilities do not closely match JD duties');
  if (missing.some(s => /lead|manage|architect/i.test(s))) {
    w.push('Missing leadership/architecture skills that the role requires');
  }

  return w.slice(0, 5);
}

// ── Gap sections ─────────────────────────────────────────────────────────────

function buildGapSections(
  skillsMatched: string[],
  skillsMissing: string[],
  kwMatched: string[],
  kwMissing: string[],
  techMatched: string[],
  techMissing: string[],
): GapSection[] {
  const pct = (m: string[], t: string[]) =>
    t.length === 0 ? 100 : Math.round((m.length / (m.length + t.length)) * 100);

  return [
    {
      category: 'Skills',
      matched: skillsMatched,
      missing: skillsMissing,
      matchPct: pct(skillsMatched, skillsMissing),
    },
    {
      category: 'Keywords',
      matched: kwMatched,
      missing: kwMissing.slice(0, 15),
      matchPct: pct(kwMatched, kwMissing),
    },
    {
      category: 'Technologies',
      matched: techMatched,
      missing: techMissing,
      matchPct: pct(techMatched, techMissing),
    },
  ];
}

// ── Suggestions ───────────────────────────────────────────────────────────────

function buildSuggestions(
  missing: string[],
  missingKw: string[],
  expScore: number,
  jd: ParsedJD,
): JDSuggestion[] {
  const suggestions: JDSuggestion[] = [];

  if (missing.length > 0) {
    const top = missing.slice(0, 4).join(', ');
    suggestions.push({
      priority: 'critical',
      category: 'Skills',
      title: 'Add missing required skills',
      description: `The JD requires: ${top}${missing.length > 4 ? ` and ${missing.length - 4} more` : ''}. Add these to your Skills section if you have experience with them.`,
    });
  }

  if (missingKw.length > 3) {
    suggestions.push({
      priority: 'high',
      category: 'Keywords',
      title: 'Mirror JD keywords in your resume',
      description: `Include keywords like "${missingKw.slice(0,3).join('", "')}" naturally in your experience bullets to improve ATS match rate.`,
    });
  }

  if (jd.responsibilities.length > 0) {
    suggestions.push({
      priority: 'high',
      category: 'Experience',
      title: 'Align bullet points to JD responsibilities',
      description: 'Rewrite experience bullets to directly address the responsibilities listed in the JD. Use similar language and terminology.',
    });
  }

  if (expScore < 60) {
    suggestions.push({
      priority: 'high',
      category: 'Experience',
      title: 'Highlight relevant years of experience',
      description: `This role requires ${jd.requiredExperience}. Make sure your experience timeline is clear and prominently shows total relevant years.`,
    });
  }

  suggestions.push({
    priority: 'medium',
    category: 'Tailoring',
    title: 'Customise your professional summary',
    description: `Update your summary to mention "${jd.jobTitle || 'the target role'}" and reflect the key themes in the JD (${jd.keywords.slice(0,3).join(', ')}).`,
  });

  if (jd.softSkills.length > 0) {
    suggestions.push({
      priority: 'low',
      category: 'Soft Skills',
      title: 'Include soft skill demonstrations',
      description: `The JD values: ${jd.softSkills.slice(0,3).join(', ')}. Add brief examples of these in your bullets or summary.`,
    });
  }

  return suggestions;
}

// ── Tailoring tips ────────────────────────────────────────────────────────────

function buildTailoringTips(jd: ParsedJD, matchPct: number): string[] {
  const tips: string[] = [];

  if (jd.jobTitle)
    tips.push(`Use "${jd.jobTitle}" as your designation/headline — ATS matches on exact title strings.`);

  if (jd.requiredExperience)
    tips.push(`Mention "${jd.requiredExperience}" of relevant experience explicitly in your summary.`);

  tips.push('Copy the exact spelling of technology names from the JD (e.g. "Node.js" not "NodeJS" if JD uses that form).');

  if (matchPct < 60)
    tips.push('Consider restructuring your most relevant experience to the top, reordering to prioritise JD-relevant items.');

  if (jd.seniorityLevel !== 'unknown')
    tips.push(`The role targets ${jd.seniorityLevel}-level candidates — make sure your tone and responsibilities reflect this.`);

  return tips;
}

// ── Main matcher ──────────────────────────────────────────────────────────────

export function analyzeJobMatch(parsed: ParsedResume, jd: ParsedJD): JDMatchResult {
  const resumeText = parsed.rawText;

  const skills   = compareSkills(resumeText, jd);
  const keywords = compareKeywords(resumeText, jd);
  const tech     = compareTech(resumeText, jd);
  const expScore = compareExperience(resumeText, jd);
  const respScore= compareResponsibilities(resumeText, jd);

  // Weighted overall score
  const overall = Math.round(
    skills.score   * 0.30 +
    keywords.score * 0.25 +
    tech.score     * 0.20 +
    expScore       * 0.15 +
    respScore      * 0.10
  );

  const strengths = deriveStrengths(resumeText, skills.score, keywords.score, tech.score, skills.matched);
  const weaknesses = deriveWeaknesses(skills.missing, keywords.missing, expScore, respScore);
  const suggestions = buildSuggestions(skills.missing, keywords.missing, expScore, jd);
  const gaps = buildGapSections(skills.matched, skills.missing, keywords.matched, keywords.missing, tech.matched, tech.missing);
  const tailoringTips = buildTailoringTips(jd, overall);

  return {
    overallMatch:          overall,
    grade:                 gradeFromScore(overall),
    skillsMatch:           skills.score,
    keywordsMatch:         keywords.score,
    experienceMatch:       expScore,
    techMatch:             tech.score,
    responsibilitiesMatch: respScore,
    matchedSkills:         skills.matched,
    missingSkills:         skills.missing,
    partialSkills:         skills.partial,
    matchedKeywords:       keywords.matched,
    missingKeywords:       keywords.missing,
    keywordItems:          keywords.items,
    matchedTech:           tech.matched,
    missingTech:           tech.missing,
    gaps,
    strengths,
    weaknesses,
    suggestions,
    parsedJD:              jd,
    tailoringTips,
  };
}
