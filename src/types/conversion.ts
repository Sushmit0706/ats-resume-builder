import type { ResumeData } from './resume';

// Confidence level for each parsed field
export type FieldConfidence = 'confirmed' | 'uncertain' | 'missing';

export interface FieldMeta {
  confidence: FieldConfidence;
  originalValue: string;
  hint?: string; // shown as tooltip/warning in the editor
}

// Map of fieldPath → FieldMeta  (e.g. "personalInfo.fullName" → {...})
export type ConversionFieldMap = Record<string, FieldMeta>;

export interface ConversionResult {
  resumeData: ResumeData;
  fieldMap: ConversionFieldMap;
  improvements: ConversionImprovement[];
  stats: ConversionStats;
}

export interface ConversionImprovement {
  field: string;
  type: 'reordered' | 'standardized' | 'enhanced' | 'missing' | 'uncertain';
  message: string;
}

export interface ConversionStats {
  sectionsPopulated: number;
  fieldsConfirmed: number;
  fieldsUncertain: number;
  fieldsMissing: number;
  bulletPointsImproved: number;
}

// Store state for the conversion flow
export type ConversionStep =
  | 'idle'          // no analysis done yet
  | 'prompt'        // show "Convert?" dialog after analysis
  | 'converting'    // mapping in progress
  | 'review'        // show review editor
  | 'done';         // handed off to builder

export interface ConversionState {
  step: ConversionStep;
  result: ConversionResult | null;
}
