
import React from 'react';
import { motion } from 'framer-motion';

interface ProgressDotsProps {
  currentStep: number;
  totalSteps: number;
}

const ProgressDots: React.FC<ProgressDotsProps> = ({ currentStep, totalSteps }) => {
  return (
    <div className="flex items-center space-x-2">
      {Array.from({ length: totalSteps }).map((_, index) => (
        <motion.div
          key={index}
          className={`h-2 rounded-full ${
            index + 1 === currentStep
              ? 'w-6 bg-spendwise-blue'
              : index + 1 < currentStep
              ? 'w-2 bg-spendwise-blue'
              : 'w-2 bg-spendwise-lightGray'
          }`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.1, duration: 0.3 }}
        />
      ))}
    </div>
  );
};

export default ProgressDots;
