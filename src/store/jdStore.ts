import { create } from 'zustand';
import type { JDAnalyzerState, JDMatchResult } from '@/types/jdAnalyzer';

interface JDAnalyzerStore extends JDAnalyzerState {
  setJDText:    (text: string) => void;
  setAnalyzing: () => void;
  setDone:      (result: JDMatchResult) => void;
  setError:     (msg: string) => void;
  reset:        () => void;
}

const initial: JDAnalyzerState = {
  status:   'idle',
  jdText:   '',
  fileName: '',
  fileSize: 0,
  result:   null,
  error:    null,
};

export const useJDStore = create<JDAnalyzerStore>((set) => ({
  ...initial,
  setJDText:    (jdText)  => set({ jdText }),
  setAnalyzing: ()        => set({ status: 'analyzing', error: null }),
  setDone:      (result)  => set({ status: 'done', result }),
  setError:     (error)   => set({ status: 'error', error }),
  reset:        ()        => set(initial),
}));
