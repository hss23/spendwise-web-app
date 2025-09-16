
import React from 'react';
import { Crown, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { hasPremiumAccess } from '@/services/SubscriptionService';
import { useNavigate } from 'react-router-dom';

interface FreePlanAdProps {
  featureName?: string;
  limitReached?: boolean;
  className?: string;
  variant?: 'inline' | 'banner' | 'small';
}

const FreePlanAd: React.FC<FreePlanAdProps> = ({ 
  featureName, 
  limitReached = false, 
  className = '',
  variant = 'banner'
}) => {
  const navigate = useNavigate();
  const isPremium = hasPremiumAccess();
  
  if (isPremium) return null;
  
  const handleUpgradeClick = () => {
    navigate('/subscription-plans');
  };
  
  if (variant === 'small') {
    return (
      <div className={`flex items-center justify-between p-2 bg-primary/10 rounded-md ${className}`}>
        <div className="flex items-center space-x-2">
          <Crown className="h-4 w-4 text-primary" />
          <span className="text-xs font-medium">Upgrade to Premium</span>
        </div>
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={handleUpgradeClick}>
          Upgrade
        </Button>
      </div>
    );
  }
  
  if (variant === 'inline') {
    return (
      <div className={`flex items-center justify-between p-3 bg-primary/10 rounded-lg shadow-sm ${className}`}>
        <div className="flex items-center">
          <div className="bg-primary/20 p-2 rounded-full mr-3">
            <Crown className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h4 className="font-medium text-sm">
              {limitReached ? 'Limit Reached' : 'Unlock More with Premium'}
            </h4>
            <p className="text-xs text-muted-foreground">
              {featureName ? `Upgrade to get unlimited ${featureName}` : 'Get more features with Premium'}
            </p>
          </div>
        </div>
        <Button size="sm" onClick={handleUpgradeClick}>Upgrade</Button>
      </div>
    );
  }
  
  // Default banner
  return (
    <Card className={`border-primary/20 ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center">
          <Crown className="h-5 w-5 text-primary mr-2" />
          <CardTitle className="text-base">Upgrade to Premium</CardTitle>
        </div>
        <CardDescription>
          {limitReached 
            ? `You've reached your free plan limit${featureName ? ` for ${featureName}` : ''}.` 
            : 'Get more out of SpendWise with Premium'}
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-2 text-sm">
        <ul className="space-y-1">
          <li className="flex items-center">
            <span className="mr-2 text-primary">✓</span> Unlimited budgets & categories
          </li>
          <li className="flex items-center">
            <span className="mr-2 text-primary">✓</span> Receipt scanning
          </li>
          <li className="flex items-center">
            <span className="mr-2 text-primary">✓</span> Detailed reports & insights
          </li>
        </ul>
      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={handleUpgradeClick}>
          Upgrade Now
        </Button>
      </CardFooter>
    </Card>
  );
};

export default FreePlanAd;
