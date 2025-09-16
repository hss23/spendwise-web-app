
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { BadgeDollarSign } from 'lucide-react';
import WelcomeAnimation from '@/components/WelcomeAnimation';
import OnboardingLayout from '@/components/OnboardingLayout';

const Index = () => {
  const navigate = useNavigate();
  
  const handleGetStarted = () => {
    navigate('/login');
  };

  return (
    <OnboardingLayout 
      currentStep={1} 
      totalSteps={4}
      showBackButton={false}
    >
      <div className="flex-1 flex flex-col justify-center items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center"
        >
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="mb-4"
          >
            <div className="flex items-center justify-center">
              <div className="bg-gradient-to-r from-spendwise-blue to-spendwise-accent text-white rounded-2xl p-4 shadow-lg">
                <BadgeDollarSign className="w-10 h-10" strokeWidth={2} />
              </div>
            </div>
          </motion.div>
          
          <WelcomeAnimation />
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            <h1 className="text-3xl font-bold mb-2 text-spendwise-darkBlue">
              SpendWise
            </h1>
            <p className="text-lg mb-6 text-spendwise-gray">
              Your personal finance companion
            </p>
            <p className="text-spendwise-gray mb-10 max-w-xs mx-auto">
              Track expenses, manage budgets, and achieve your financial goals with ease
            </p>
          </motion.div>
        </motion.div>

        <motion.button
          className="btn-primary w-full max-w-sm"
          onClick={handleGetStarted}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          Get Started
        </motion.button>
      </div>
    </OnboardingLayout>
  );
};

export default Index;
