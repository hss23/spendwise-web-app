
import React from 'react';
import { motion } from 'framer-motion';
import { Play, Gift, Video } from 'lucide-react';
import StaticAd from '../StaticAd';
import FreePlanAd from '../FreePlanAd';
import { Button } from '@/components/ui/button';
import { hasReachedAdUnlockLimit, freeUserLimits } from '@/services/SubscriptionService';

interface DashboardAdsProps {
  isPremium: boolean;
  position: 'top' | 'middle' | 'bottom';
  budgetLimitReached?: boolean;
  activeTab?: 'spending' | 'budgets';
  recurringExpensesLimitReached?: boolean;
  onWatchAdForFeature?: (featureType: 'budget' | 'expense') => void;
}

const DashboardAds: React.FC<DashboardAdsProps> = ({ 
  isPremium, 
  position, 
  budgetLimitReached, 
  activeTab,
  recurringExpensesLimitReached,
  onWatchAdForFeature
}) => {
  if (isPremium) {
    return null; // Don't show ads for premium users
  }

  const adLimitReached = hasReachedAdUnlockLimit();
  const adLimitMessage = adLimitReached 
    ? `Daily limit of ${freeUserLimits.maxAdUnlocksPerDay} ad unlocks reached` 
    : null;

  // Top banner ad
  if (position === 'top') {
    return (
      <motion.div 
        className="px-6 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
      >
        <StaticAd variant="banner" />
      </motion.div>
    );
  }

  // Middle ad - shows budget limit warning or inline ad
  if (position === 'middle') {
    if (activeTab === 'budgets' && budgetLimitReached) {
      return (
        <div className="px-6 mb-6">
          <div className="flex flex-col space-y-2">
            <FreePlanAd 
              featureName="budget categories" 
              limitReached={true} 
              variant="inline"
            />
            {onWatchAdForFeature && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex justify-between items-center">
                <div className="flex items-center">
                  <div className="bg-amber-100 p-2 rounded-full mr-3">
                    <Video className="h-4 w-4 text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">Watch Ad to Unlock</h4>
                    <p className="text-xs text-muted-foreground">
                      Watch a short ad to unlock one additional budget category
                    </p>
                    {adLimitMessage && (
                      <p className="text-xs text-amber-600 mt-1">{adLimitMessage}</p>
                    )}
                  </div>
                </div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="bg-amber-100 border-amber-200 text-amber-800 hover:bg-amber-200"
                  onClick={() => onWatchAdForFeature('budget')}
                  disabled={adLimitReached}
                >
                  Watch Ad
                </Button>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null; // No middle ad if conditions aren't met
  }

  // Bottom ads - shows recurring expenses limit warning or inline ad
  if (position === 'bottom') {
    return (
      <>
        {recurringExpensesLimitReached && (
          <div className="px-6 mb-6">
            <FreePlanAd 
              featureName="recurring expenses" 
              limitReached={true} 
              variant="inline"
            />
          </div>
        )}
        <div className="px-6 mb-6">
          <div className="flex flex-col space-y-2">
            <StaticAd variant="inline" className="bg-[#FDE1D3]" />
            {onWatchAdForFeature && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex justify-between items-center">
                <div className="flex items-center">
                  <div className="bg-blue-100 p-2 rounded-full mr-3">
                    <Gift className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">Watch Ad to Unlock</h4>
                    <p className="text-xs text-muted-foreground">
                      Watch a short ad to unlock one additional expense
                    </p>
                    {adLimitMessage && (
                      <p className="text-xs text-blue-600 mt-1">{adLimitMessage}</p>
                    )}
                  </div>
                </div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="bg-blue-100 border-blue-200 text-blue-800 hover:bg-blue-200"
                  onClick={() => onWatchAdForFeature('expense')}
                  disabled={adLimitReached}
                >
                  Watch Ad
                </Button>
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  return null;
};

export default DashboardAds;
