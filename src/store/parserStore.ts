import { create } from 'zustand';
import type { ParserState, ParsedResume, ATSScoreResult } from '@/types/parser';

interface ParserStore extends ParserState {
  setUploading: (fileName: string, fileSize: number, fileType: 'pdf' | 'docx') => void;
  setParsing: () => void;
  setScoring: () => void;
  setProgress: (progress: number) => void;
  setDone: (parsedResume: ParsedResume, atsScore: ATSScoreResult) => void;
  setError: (error: string) => void;
  reset: () => void;
}

const initialState: ParserState = {
  status: 'idle',
  fileName: '',
  fileSize: 0,
  fileType: null,
  parsedResume: null,
  atsScore: null,
  error: null,
  progress: 0,
};

export const useParserStore = create<ParserStore>((set) => ({
  ...initialState,

  setUploading: (fileName, fileSize, fileType) =>
    set({ status: 'uploading', fileName, fileSize, fileType, error: null, progress: 10 }),

  setParsing: () => set({ status: 'parsing', progress: 35 }),

  setScoring: () => set({ status: 'scoring', progress: 75 }),

  setProgress: (progress) => set({ progress }),

  setDone: (parsedResume, atsScore) =>
    set({ status: 'done', parsedResume, atsScore, progress: 100 }),

  setError: (error) => set({ status: 'error', error, progress: 0 }),

  reset: () => set(initialState),
}));
