
import React from 'react';
import { Check, X, Crown, Clock, Infinity, CreditCard, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { SubscriptionPlan } from '@/services/SubscriptionService';

interface PricingCardProps {
  plan: SubscriptionPlan;
  isActive: boolean;
  isProcessing: boolean;
  onSelect: (plan: SubscriptionPlan) => void;
}

const PricingCard: React.FC<PricingCardProps> = ({ 
  plan, 
  isActive,
  isProcessing,
  onSelect
}) => {
  // Helper function to get the appropriate icon based on the feature description
  const getFeatureIcon = (feature: string) => {
    if (feature.includes('budget') || feature.includes('categor')) return <Check className="h-4 w-4" />;
    if (feature.includes('security')) return <Check className="h-4 w-4" />;
    if (feature.includes('report') || feature.includes('insight')) return <Check className="h-4 w-4" />;
    if (feature.includes('scan')) return <Check className="h-4 w-4" />;
    if (feature.includes('backup') || feature.includes('sync')) return <Check className="h-4 w-4" />;
    if (feature.includes('month')) return <Clock className="h-4 w-4" />;
    if (feature.includes('lifetime') || feature.includes('never')) return <Infinity className="h-4 w-4" />;
    return <Check className="h-4 w-4" />;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full"
    >
      <Card className={`border h-full overflow-hidden ${plan.isPopular ? 'border-primary shadow-md' : ''} ${isActive ? 'ring-2 ring-primary' : ''}`}>
        {plan.isPopular && (
          <div className="bg-primary text-primary-foreground text-xs font-medium text-center py-1">
            MOST POPULAR
          </div>
        )}
        <CardHeader>
          <CardTitle>{plan.name}</CardTitle>
          <CardDescription>
            {plan.id === 'free' 
              ? 'Basic financial tracking'
              : plan.id === 'premium-trial'
              ? 'Try premium features for free'
              : 'Complete financial management'
            }
          </CardDescription>
          <div className="mt-2">
            <span className="text-3xl font-bold">{plan.currency === 'USD' ? '$' : ''}{plan.price}</span>
            {plan.price > 0 && (
              <span className="text-muted-foreground ml-1">
                {plan.billingCycle === 'monthly' 
                  ? '/month' 
                  : plan.billingCycle === 'annual' 
                  ? '/year'
                  : ' one-time'}
              </span>
            )}
            
            {plan.originalPrice && (
              <div className="text-sm text-muted-foreground mt-1">
                <span className="line-through">${plan.originalPrice.toFixed(2)}</span>
                <span className="ml-2 text-spendwise-success">
                  Save {plan.savingsPercentage}%
                </span>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {plan.features.map((feature, index) => (
              <li key={index} className="flex items-start">
                <span className="mr-2 text-primary mt-0.5">
                  {getFeatureIcon(feature)}
                </span>
                <span className="text-sm">{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            disabled={isProcessing}
            variant={plan.id === 'free' ? 'outline' : plan.isPopular ? 'default' : 'outline'}
            onClick={() => onSelect(plan)}
          >
            {isProcessing ? 'Processing...' : 
              plan.id === 'free' ? 'Current Plan' : 
              isActive ? 'Selected' : 'Select Plan'}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default PricingCard;
