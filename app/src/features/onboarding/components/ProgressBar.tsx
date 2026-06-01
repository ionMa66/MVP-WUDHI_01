import { Check } from 'lucide-react';

interface ProgressBarProps {
  currentStep: number;
  totalSteps?: number;
}

export default function ProgressBar({ currentStep, totalSteps = 3 }: ProgressBarProps) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {Array.from({ length: totalSteps }, (_, i) => {
        const step = i + 1;
        const isCompleted = step < currentStep;
        const isCurrent = step === currentStep;

        return (
          <div key={step} className="flex items-center gap-2">
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold transition-all duration-300 ${
                isCompleted
                  ? 'bg-[#6d28d9] text-white'
                  : isCurrent
                  ? 'bg-[#6d28d9] text-white ring-4 ring-violet-100'
                  : 'bg-white border-2 border-gray-200 text-gray-400'
              }`}
            >
              {isCompleted ? (
                <Check className="h-4 w-4" />
              ) : (
                step
              )}
            </div>
            {step < totalSteps && (
              <div
                className={`w-12 h-0.5 rounded-full transition-all duration-300 ${
                  isCompleted ? 'bg-[#6d28d9]' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
