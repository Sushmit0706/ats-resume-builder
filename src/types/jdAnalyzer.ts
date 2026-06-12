// ─── Job Description Parsed ────────────────────────────────────────────────

export interface ParsedJD {
  rawText: string;
  jobTitle: string;
  company: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  requiredExperience: string;        // e.g. "3-5 years"
  requiredEducation: string;
  responsibilities: string[];
  keywords: string[];
  techKeywords: string[];
  softSkills: string[];
  seniorityLevel: 'intern' | 'junior' | 'mid' | 'senior' | 'lead' | 'manager' | 'unknown';
}

// ─── Match Result ──────────────────────────────────────────────────────────

export interface SkillMatchItem {
  skill: string;
  found: boolean;
  source: 'exact' | 'partial' | 'related';  // how it was matched
}

export interface KeywordMatchItem {
  keyword: string;
  inResume: boolean;
  frequency: number;  // times appears in resume
  jdFrequency: number;
}

export interface GapSection {
  category: string;
  missing: string[];
  matched: string[];
  matchPct: number;
}

export interface JDMatchResult {
  overallMatch: number;           // 0–100
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  skillsMatch: number;
  keywordsMatch: number;
  experienceMatch: number;
  techMatch: number;
  responsibilitiesMatch: number;

  matchedSkills: string[];
  missingSkills: string[];
  partialSkills: string[];

  matchedKeywords: string[];
  missingKeywords: string[];
  keywordItems: KeywordMatchItem[];

  matchedTech: string[];
  missingTech: string[];

  gaps: GapSection[];

  strengths: string[];
  weaknesses: string[];
  suggestions: JDSuggestion[];

  parsedJD: ParsedJD;
  tailoringTips: string[];
}

export interface JDSuggestion {
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  title: string;
  description: string;
}

// ─── Store State ───────────────────────────────────────────────────────────

export type JDAnalyzerStatus = 'idle' | 'analyzing' | 'done' | 'error';

export interface JDAnalyzerState {
  status: JDAnalyzerStatus;
  jdText: string;
  fileName: string;
  fileSize: number;
  result: JDMatchResult | null;
  error: string | null;
}
