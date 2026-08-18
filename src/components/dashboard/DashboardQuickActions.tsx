
import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, FileText, CreditCard, Crown, Gift, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
// Purchase plans disabled
// import { getTrialDaysRemaining, hasUsedTrial, getUserReferralCode } from '@/services/SubscriptionService';

interface DashboardQuickActionsProps {
  toggleBudgetForm: () => void;
  showPremiumUpgrade?: (featureName?: string, limitReached?: boolean) => void;
  isPremium?: boolean;
}

const DashboardQuickActions: React.FC<DashboardQuickActionsProps> = ({ 
  toggleBudgetForm,
  showPremiumUpgrade = () => {},
  isPremium = false
}) => {
  // Purchase plans disabled - no trial to offer and no referral programme.
  const showTrialButton = false;
  const showReferralButton = false;

  return (
    <motion.div 
      className="grid grid-cols-4 gap-3 px-6 py-3"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.4 }}
    >
      <Button 
        variant="outline" 
        className="flex flex-col items-center justify-center gap-1 h-auto py-3"
        onClick={toggleBudgetForm}
      >
        <PieChart className="h-5 w-5" />
        <span className="text-xs">Set Budget</span>
      </Button>
      
      <Link to="/reports" className="w-full">
        <Button variant="outline" className="flex flex-col items-center justify-center gap-1 h-auto py-3 w-full">
          <FileText className="h-5 w-5" />
          <span className="text-xs">Budget Report</span>
        </Button>
      </Link>
      
      <Link to="/card-management" className="w-full">
        <Button variant="outline" className="flex flex-col items-center justify-center gap-1 h-auto py-3 w-full">
          <CreditCard className="h-5 w-5" />
          <span className="text-xs">Card</span>
        </Button>
      </Link>

      <Link to="/groups" className="w-full">
        <Button variant="outline" className="flex flex-col items-center justify-center gap-1 h-auto py-3 w-full">
          <Users className="h-5 w-5" />
          <span className="text-xs">Groups</span>
        </Button>
      </Link>

      {showTrialButton && (
        <Button 
          className="flex flex-col items-center justify-center gap-1 h-auto py-3 col-span-3 bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20"
          onClick={() => showPremiumUpgrade()}
        >
          <Crown className="h-5 w-5" />
          <span className="text-xs">Try Premium Free</span>
        </Button>
      )}

      {showReferralButton && (
        <Link to="/subscription-plans?tab=referral" className="col-span-3 w-full">
          <Button 
            className="flex flex-col items-center justify-center gap-1 h-auto py-3 w-full bg-[#FCF0E3] text-[#D97706] hover:bg-[#FCE7C5] border border-[#D97706]/20"
          >
            <Gift className="h-5 w-5" />
            <span className="text-xs">Refer & Get Premium Free</span>
          </Button>
        </Link>
      )}
    </motion.div>
  );
};

export default DashboardQuickActions;
