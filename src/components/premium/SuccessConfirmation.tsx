
import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, ArrowRight, CalendarClock, CreditCard, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { SubscriptionPlan, MicrotransactionFeature } from '@/services/SubscriptionService';

interface SuccessConfirmationProps {
  selectedPlan?: SubscriptionPlan;
  selectedFeature?: MicrotransactionFeature;
  onContinue: () => void;
}

const SuccessConfirmation: React.FC<SuccessConfirmationProps> = ({
  selectedPlan,
  selectedFeature,
  onContinue
}) => {
  const itemName = selectedPlan?.name || selectedFeature?.name || '';
  const isPlan = !!selectedPlan;
  
  // Calculate next billing date if applicable
  const getNextBillingDate = () => {
    if (!selectedPlan || selectedPlan.billingCycle === 'lifetime') return null;
    
    const date = new Date();
    if (selectedPlan.billingCycle === 'monthly') {
      date.setMonth(date.getMonth() + 1);
    } else if (selectedPlan.billingCycle === 'annual') {
      date.setFullYear(date.getFullYear() + 1);
    }
    
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };
  
  const nextBillingDate = getNextBillingDate();
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="max-w-md mx-auto"
    >
      <Card className="border border-green-200 bg-green-50/50">
        <CardHeader className="text-center pb-0">
          <div className="mx-auto mb-4 bg-green-100 p-3 rounded-full w-16 h-16 flex items-center justify-center">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle className="text-xl text-green-800">Purchase Successful!</CardTitle>
          <CardDescription className="text-green-700">
            {isPlan 
              ? `You're now subscribed to ${itemName}`
              : `You've successfully unlocked ${itemName}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <div className="my-6 space-y-4">
            {isPlan && (
              <div className="space-y-2">
                <div className="flex items-center justify-center">
                  <Crown className="h-5 w-5 mr-2 text-primary" />
                  <span className="font-medium">Premium Features Unlocked</span>
                </div>
                
                {nextBillingDate && (
                  <div className="flex items-center justify-center text-sm text-muted-foreground">
                    <CalendarClock className="h-4 w-4 mr-2" />
                    <span>Next billing date: {nextBillingDate}</span>
                  </div>
                )}
                
                {selectedPlan?.billingCycle === 'lifetime' && (
                  <div className="flex items-center justify-center text-sm text-muted-foreground">
                    <CreditCard className="h-4 w-4 mr-2" />
                    <span>One-time payment, no further charges</span>
                  </div>
                )}
              </div>
            )}
            
            {!isPlan && (
              <div className="space-y-2">
                <div className="flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 mr-2 text-primary" />
                  <span className="font-medium">{selectedFeature?.name} Activated</span>
                </div>
                
                <div className="flex items-center justify-center text-sm text-muted-foreground">
                  <span>This feature is now permanently unlocked</span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex justify-center pb-6">
          <Button onClick={onContinue} className="px-6">
            Continue to Dashboard
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default SuccessConfirmation;
