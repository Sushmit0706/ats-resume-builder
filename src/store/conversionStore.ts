import { create } from 'zustand';
import type { ConversionState, ConversionStep, ConversionResult } from '@/types/conversion';

interface ConversionStore extends ConversionState {
  setStep: (step: ConversionStep) => void;
  setResult: (result: ConversionResult) => void;
  reset: () => void;
}

const initial: ConversionState = {
  step: 'idle',
  result: null,
};

export const useConversionStore = create<ConversionStore>((set) => ({
  ...initial,
  setStep:   (step)   => set({ step }),
  setResult: (result) => set({ result }),
  reset:     ()       => set(initial),
}));
