import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface OnboardingState {
  completed: boolean;
  step: number;
  sellerName: string;
  sellerCategory: string;
  setStep: (step: number) => void;
  setSellerName: (name: string) => void;
  setSellerCategory: (cat: string) => void;
  completeOnboarding: () => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      completed: false,
      step: 1,
      sellerName: '',
      sellerCategory: '',

      setStep: (step) => set({ step }),
      setSellerName: (name) => set({ sellerName: name }),
      setSellerCategory: (cat) => set({ sellerCategory: cat }),
      completeOnboarding: () => set({ completed: true, step: 1 }),
      reset: () => set({ completed: false, step: 1, sellerName: '', sellerCategory: '' }),
    }),
    {
      name: 'wudhi-onboarding',
    }
  )
);
