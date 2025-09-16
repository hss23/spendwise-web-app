
import React from 'react';
import { Crown, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { hasPremiumAccess } from '@/services/SubscriptionService';

interface StaticAdProps {
  className?: string;
  variant?: 'banner' | 'inline' | 'sidebar';
}

const StaticAd: React.FC<StaticAdProps> = ({ 
  className = '',
  variant = 'banner'
}) => {
  const navigate = useNavigate();
  
  // Don't show ad for premium users
  if (hasPremiumAccess()) return null;
  
  const handleClick = () => {
    navigate('/subscription-plans');
  };
  
  // Sidebar variant (taller, more narrow)
  if (variant === 'sidebar') {
    return (
      <div className={`bg-[#F2FCE2] border border-primary/20 rounded-lg p-4 ${className}`}>
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="bg-primary/20 p-3 rounded-full">
              <Crown className="h-6 w-6 text-primary" />
            </div>
          </div>
          
          <div className="text-center">
            <h3 className="font-medium text-base mb-1">Upgrade to Premium</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Unlock exclusive features and remove ads
            </p>
          </div>
          
          <ul className="space-y-2 text-sm mb-4">
            <li className="flex items-center">
              <span className="mr-2 text-primary">✓</span> 
              <span>Unlimited budgets</span>
            </li>
            <li className="flex items-center">
              <span className="mr-2 text-primary">✓</span> 
              <span>Smart insights</span>
            </li>
            <li className="flex items-center">
              <span className="mr-2 text-primary">✓</span> 
              <span>Ad-free experience</span>
            </li>
          </ul>
          
          <Button className="w-full" onClick={handleClick}>
            Get Premium
          </Button>
        </div>
      </div>
    );
  }
  
  // Inline variant (horizontal compact)
  if (variant === 'inline') {
    return (
      <div className={`bg-[#FFDEE2] flex items-center justify-between p-3 rounded-lg shadow-sm ${className}`}>
        <div className="flex items-center">
          <div className="bg-primary/20 p-2 rounded-full mr-3">
            <Crown className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h4 className="font-medium text-sm">
              Remove Ads with Premium
            </h4>
            <p className="text-xs text-muted-foreground">
              Get an ad-free experience and more features
            </p>
          </div>
        </div>
        <Button size="sm" onClick={handleClick}>Upgrade</Button>
      </div>
    );
  }
  
  // Default banner (full size)
  return (
    <div className={`bg-[#D3E4FD] border border-primary/20 rounded-lg overflow-hidden ${className}`}>
      <div className="p-4">
        <div className="flex items-center mb-3">
          <Crown className="h-5 w-5 text-primary mr-2" />
          <h3 className="font-medium">Enhance Your Financial Journey</h3>
        </div>
        
        <p className="text-sm mb-3">
          SpendWise Premium unlocks advanced reports, receipt scanning, and unlimited budgets.
        </p>
        
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">
            Starting at $4.99/month
          </span>
          <Button size="sm" onClick={handleClick}>
            Learn More
          </Button>
        </div>
      </div>
      
      <div className="bg-slate-100 px-3 py-1.5 text-xs text-center text-muted-foreground">
        Advertisement
      </div>
    </div>
  );
};

export default StaticAd;
