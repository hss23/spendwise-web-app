
import React from 'react';
import ProgressDots from './ProgressDots';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface OnboardingLayoutProps {
  children: React.ReactNode;
  currentStep: number;
  totalSteps: number;
  showBackButton?: boolean;
  backTo?: string;
}

const OnboardingLayout: React.FC<OnboardingLayoutProps> = ({
  children,
  currentStep,
  totalSteps,
  showBackButton = true,
  backTo
}) => {
  const navigate = useNavigate();
  
  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-spendwise-offWhite">
      {/* Header */}
      <header className="py-4 px-6 flex items-center justify-between lg:px-8">
        {showBackButton && currentStep > 1 ? (
          <button
            onClick={handleBack}
            className="btn-icon"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5 text-spendwise-darkGray" />
          </button>
        ) : (
          <div className="w-10"></div> /* Placeholder for alignment */
        )}

        <ProgressDots
          currentStep={currentStep}
          totalSteps={totalSteps}
        />

        <div className="w-10"></div> {/* Placeholder for alignment */}
      </header>

      {/* Content. Full-bleed on mobile, unchanged; from `lg` up the content is
          centered in a readable column and set inside a card instead of
          stretching edge to edge across the whole screen. */}
      <motion.main
        className="flex-1 flex flex-col px-6 py-4 lg:items-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        <div className="w-full lg:max-w-2xl lg:bg-white lg:rounded-2xl lg:border lg:border-spendwise-lightGray/60 lg:shadow-sm lg:p-10 lg:my-6 flex flex-col flex-1 lg:flex-none">
          {children}
        </div>
      </motion.main>
    </div>
  );
};

export default OnboardingLayout;
