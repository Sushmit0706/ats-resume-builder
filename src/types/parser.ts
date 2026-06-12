// ─── Parsed Resume Structure ───────────────────────────────────────────────

export interface ParsedContact {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  portfolio: string;
  location: string;
}

export interface ParsedExperience {
  position: string;
  company: string;
  duration: string;
  bullets: string[];
  actionVerbsUsed: string[];
}

export interface ParsedEducation {
  institution: string;
  degree: string;
  field: string;
  year: string;
  gpa: string;
}

export interface ParsedProject {
  name: string;
  techStack: string[];
  bullets: string[];
}

export interface ParsedCertification {
  name: string;
  issuer: string;
}

export interface ParsedResume {
  rawText: string;
  wordCount: number;
  charCount: number;
  contact: ParsedContact;
  summary: string;
  skills: string[];
  experience: ParsedExperience[];
  education: ParsedEducation[];
  projects: ParsedProject[];
  certifications: ParsedCertification[];
  achievements: string[];
  languages: string[];
  sectionsFound: string[];
  sectionsMissing: string[];
}

// ─── ATS Score Breakdown ───────────────────────────────────────────────────

export type ScoreLevel = 'excellent' | 'good' | 'fair' | 'poor';

export interface ScoreParameter {
  key: string;
  label: string;
  score: number;          // 0–100
  maxScore: number;       // weight
  level: ScoreLevel;
  details: string;
  suggestions: string[];
}

export interface ATSScoreResult {
  overallScore: number;   // 0–100
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  parameters: ScoreParameter[];
  weakAreas: string[];
  missingSections: string[];
  missingKeywords: string[];
  formattingIssues: string[];
  improvements: ImprovementSuggestion[];
  keywordDensity: KeywordDensityItem[];
  actionVerbsFound: string[];
  actionVerbsMissing: string[];
}

export interface ImprovementSuggestion {
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  title: string;
  description: string;
}

export interface KeywordDensityItem {
  keyword: string;
  count: number;
  density: number;        // percentage
  category: string;
}

// ─── Parser State ──────────────────────────────────────────────────────────

export type ParserStatus =
  | 'idle'
  | 'uploading'
  | 'parsing'
  | 'scoring'
  | 'done'
  | 'error';

export interface ParserState {
  status: ParserStatus;
  fileName: string;
  fileSize: number;
  fileType: 'pdf' | 'docx' | null;
  parsedResume: ParsedResume | null;
  atsScore: ATSScoreResult | null;
  error: string | null;
  progress: number;       // 0–100
}
