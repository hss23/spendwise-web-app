
import React from 'react';
import { motion } from 'framer-motion';
import SavingsGoal from '../SavingsGoal';

interface DashboardSavingsGoalProps {
  goal: any;
  currencySymbol: string;
}

const DashboardSavingsGoal: React.FC<DashboardSavingsGoalProps> = ({ goal, currencySymbol }) => {
  return (
    <motion.div 
      className="px-6 mb-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.4 }}
    >
      <SavingsGoal goal={goal} currencySymbol={currencySymbol} />
    </motion.div>
  );
};

export default DashboardSavingsGoal;
