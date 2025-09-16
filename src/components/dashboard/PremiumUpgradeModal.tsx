
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Crown, X, CheckCircle2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { updateSubscriptionStatus, markTrialAsUsed, hasUsedTrial } from '@/services/SubscriptionService';

interface PremiumUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName?: string;
  limitReached?: boolean;
}

const PremiumUpgradeModal: React.FC<PremiumUpgradeModalProps> = ({
  isOpen,
  onClose,
  featureName,
  limitReached = false
}) => {
  const navigate = useNavigate();
  const [option, setOption] = useState<'trial' | 'subscription' | 'individual'>('trial');
  const [isProcessing, setIsProcessing] = useState(false);
  const trialUsed = hasUsedTrial();
  
  // If trial was used, default to subscription tab
  React.useEffect(() => {
    if (trialUsed) {
      setOption('subscription');
    }
  }, [trialUsed]);
  
  const startFreeTrial = () => {
    setIsProcessing(true);
    
    // Set a trial subscription that expires in 7 days
    const trialEndDate = new Date();
    trialEndDate.setDate(trialEndDate.getDate() + 7);
    
    setTimeout(() => {
      updateSubscriptionStatus({
        isSubscribed: true,
        plan: 'premium-trial',
        expiresAt: trialEndDate.toISOString(),
        paymentMethod: 'trial'
      });
      
      // Mark that the user has used their trial
      markTrialAsUsed();
      
      setIsProcessing(false);
      
      toast.success("You're now on Premium!", {
        description: "Enjoy all premium features for the next 7 days."
      });
      
      onClose();
    }, 1000);
  };
  
  const goToSubscriptionPlans = () => {
    navigate('/subscription-plans');
    onClose();
  };

  const goToIndividualFeatures = () => {
    navigate('/subscription-plans', { state: { tab: 'microtransaction' } });
    onClose();
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center">
            <div className="bg-primary/20 p-2 rounded-full mr-3">
              <Crown className="h-6 w-6 text-primary" />
            </div>
            <DialogTitle>Unlock Premium Features</DialogTitle>
          </div>
          <DialogDescription>
            {limitReached 
              ? `You've reached the free limit${featureName ? ` for ${featureName}` : '.'}` 
              : 'Get more out of SpendWise with Premium'}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          <Tabs value={option} onValueChange={(v) => setOption(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="trial" disabled={trialUsed}>
                {trialUsed ? 'Trial Used' : 'Free Trial'}
              </TabsTrigger>
              <TabsTrigger value="subscription">Subscribe</TabsTrigger>
              <TabsTrigger value="individual">Individual</TabsTrigger>
            </TabsList>
          </Tabs>
          
          {option === 'trial' && !trialUsed && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Try Premium free for 7 days:</h4>
              <ul className="space-y-2">
                <li className="flex items-start">
                  <CheckCircle2 className="mr-2 h-5 w-5 text-primary flex-shrink-0" />
                  <span>Unlimited budgets & categories</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="mr-2 h-5 w-5 text-primary flex-shrink-0" />
                  <span>Smart insights and detailed reports</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="mr-2 h-5 w-5 text-primary flex-shrink-0" />
                  <span>Receipt scanning & cloud backup</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="mr-2 h-5 w-5 text-primary flex-shrink-0" />
                  <span>Ad-free experience</span>
                </li>
              </ul>
              
              <Button 
                className="w-full" 
                onClick={startFreeTrial}
                disabled={isProcessing}
              >
                {isProcessing ? 'Starting trial...' : 'Start Your 7-Day Free Trial'}
              </Button>
              
              <p className="text-xs text-center text-muted-foreground">
                No credit card required. Cancel anytime.
              </p>
            </div>
          )}
          
          {option === 'trial' && trialUsed && (
            <div className="space-y-3">
              <div className="bg-muted/50 p-4 rounded-lg text-center">
                <p className="text-sm">You've already used your free trial.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Please choose a subscription or individual feature.
                </p>
              </div>
            </div>
          )}
          
          {option === 'subscription' && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Subscribe to Premium:</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between bg-muted/50 p-3 rounded-lg">
                  <div>
                    <p className="font-medium">Monthly</p>
                    <p className="text-xs text-muted-foreground">Billed monthly</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">$2.99</p>
                    <p className="text-xs text-muted-foreground">per month</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between bg-primary/10 p-3 rounded-lg border border-primary/20">
                  <div>
                    <p className="font-medium">Annual</p>
                    <p className="text-xs text-muted-foreground">Billed yearly</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">$19.99</p>
                    <p className="text-xs text-spendwise-success">Save 45%</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between bg-muted/50 p-3 rounded-lg">
                  <div>
                    <p className="font-medium">Lifetime</p>
                    <p className="text-xs text-muted-foreground">One-time payment</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">$39.99</p>
                    <p className="text-xs text-muted-foreground">Forever</p>
                  </div>
                </div>
              </div>
              
              <Button className="w-full" onClick={goToSubscriptionPlans}>
                View All Plans
              </Button>
            </div>
          )}
          
          {option === 'individual' && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Unlock individual features:</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between bg-muted/50 p-3 rounded-lg">
                  <div>
                    <p className="font-medium">Receipt Scanning OCR</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">$4.99</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between bg-muted/50 p-3 rounded-lg">
                  <div>
                    <p className="font-medium">Multi-Currency Support</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">$3.99</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between bg-muted/50 p-3 rounded-lg">
                  <div>
                    <p className="font-medium">Custom Reports & Insights</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">$5.99</p>
                  </div>
                </div>
              </div>
              
              <Button className="w-full" onClick={goToIndividualFeatures}>
                View Individual Features <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          )}
          
          <div className="border-t pt-3">
            <div className="flex justify-center">
              <Button variant="link" onClick={onClose} className="text-sm">
                Maybe later
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PremiumUpgradeModal;
