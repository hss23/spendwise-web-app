
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Crown, Shield, Clock, ArrowRight, 
  ScanText, Currency, Share2, LifeBuoy, Infinity, ChevronDown } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  subscriptionPlans, 
  microtransactionFeatures,
  SubscriptionPlan, 
  MicrotransactionFeature,
  updateSubscriptionStatus,
  hasPremiumAccess,
  applyReferralCode,
  getUserReferralCode,
  unlockFeature,
  hasUsedTrial,
  markTrialAsUsed
} from '@/services/SubscriptionService';
import StaticAd from '@/components/StaticAd';
import { Input } from '@/components/ui/input';
import PricingCard from '@/components/premium/PricingCard';
import MicrotransactionCard from '@/components/premium/MicrotransactionCard';
import ReferralCard from '@/components/premium/ReferralCard';
import CheckoutForm from '@/components/premium/CheckoutForm';
import SuccessConfirmation from '@/components/premium/SuccessConfirmation';

const SubscriptionPlans = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState<'browse' | 'checkout' | 'success'>('browse');
  const [billingOption, setBillingOption] = useState<'subscription' | 'microtransaction' | 'referral'>('subscription');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual' | 'lifetime'>('monthly');
  const [isProcessing, setIsProcessing] = useState(false);
  const [referralCode, setReferralCode] = useState(searchParams.get('ref') || '');
  const [userReferralCode, setUserReferralCode] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | undefined>();
  const [selectedFeature, setSelectedFeature] = useState<MicrotransactionFeature | undefined>();

  useEffect(() => {
    setUserReferralCode(getUserReferralCode());
    
    if (searchParams.get('ref')) {
      setBillingOption('referral');
    }
  }, [searchParams]);
  
  const handleSelectPlan = (plan: SubscriptionPlan) => {
    if (plan.id === 'free') return;
    
    setSelectedPlan(plan);
    setSelectedFeature(undefined);
    setStep('checkout');
  };

  const handleSelectFeature = (feature: MicrotransactionFeature) => {
    setSelectedFeature(feature);
    setSelectedPlan(undefined);
    setStep('checkout');
  };

  const handlePurchaseComplete = () => {
    // Don't set isProcessing to true here anymore since
    // the loading animation handles the visual feedback
    
    if (selectedPlan) {
      let expiryDate: Date | null = null;
      
      if (selectedPlan.billingCycle === 'monthly') {
        expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      } else if (selectedPlan.billingCycle === 'annual') {
        expiryDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
      }
      
      updateSubscriptionStatus({
        isSubscribed: selectedPlan.id !== 'free',
        plan: selectedPlan.id,
        expiresAt: expiryDate ? expiryDate.toISOString() : undefined,
        paymentMethod: 'Credit Card'
      });
    } else if (selectedFeature) {
      unlockFeature(selectedFeature.id);
    }
    
    setStep('success');
  };

  const handleApplyReferralCode = () => {
    if (!referralCode) {
      toast.error("Please enter a referral code");
      return;
    }

    setIsProcessing(true);
    
    setTimeout(() => {
      const success = applyReferralCode(referralCode);
      
      setIsProcessing(false);
      if (success) {
        toast.success("Referral code applied successfully!", {
          description: "You've received 1 month of premium for free!"
        });
        setStep('success');
      } else {
        toast.error("Invalid referral code", {
          description: "Please check your code and try again."
        });
      }
    }, 1000);
  };
  
  const handleCopyReferralCode = () => {
    navigator.clipboard.writeText(
      `${window.location.origin}/subscription-plans?ref=${userReferralCode}`
    );
    toast.success("Referral link copied to clipboard!");
  };
  
  const handleStartFreeTrial = () => {
    setIsProcessing(true);
    
    setTimeout(() => {
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 7);
      
      updateSubscriptionStatus({
        isSubscribed: true,
        plan: 'premium-trial',
        expiresAt: trialEndDate.toISOString(),
        paymentMethod: 'trial'
      });
      
      markTrialAsUsed();
      
      setIsProcessing(false);
      setStep('success');
      
      toast.success("You're now on Premium!", {
        description: "Enjoy all premium features for the next 7 days."
      });
    }, 1000);
  };
  
  const handleBackToOptions = () => {
    setStep('browse');
    setSelectedPlan(undefined);
    setSelectedFeature(undefined);
  };
  
  const handleContinueToDashboard = () => {
    navigate('/dashboard');
  };
  
  const filteredPlans = subscriptionPlans.filter(plan => {
    if (plan.id === 'free' || plan.id === 'premium-trial') {
      return true;
    }
    
    if (billingCycle === 'monthly') {
      return plan.id === 'premium-monthly';
    } else if (billingCycle === 'annual') {
      return plan.id === 'premium-annual';
    } else {
      return plan.id === 'premium-lifetime';
    }
  }).filter(plan => plan.id !== 'premium-trial' || !hasUsedTrial());
  
  const renderStepContent = () => {
    if (step === 'checkout') {
      return (
        <div className="max-w-md mx-auto">
          <CheckoutForm 
            selectedPlan={selectedPlan}
            selectedFeature={selectedFeature}
            isProcessing={isProcessing}
            onBack={handleBackToOptions}
            onComplete={handlePurchaseComplete}
          />
        </div>
      );
    }
    
    if (step === 'success') {
      return (
        <SuccessConfirmation
          selectedPlan={selectedPlan}
          selectedFeature={selectedFeature}
          onContinue={handleContinueToDashboard}
        />
      );
    }
    
    return (
      <>
        <div className="flex justify-center mb-6">
          <Tabs 
            defaultValue="subscription"
            value={billingOption}
            onValueChange={(value) => setBillingOption(value as any)}
            className="w-full max-w-md"
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="subscription">Subscription</TabsTrigger>
              <TabsTrigger value="microtransaction">Individual Features</TabsTrigger>
              <TabsTrigger value="referral">Referral</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {billingOption === 'subscription' && (
          <>
            <div className="flex justify-center mb-6">
              <Tabs 
                defaultValue="monthly"
                value={billingCycle}
                onValueChange={(value) => setBillingCycle(value as any)}
                className="w-full max-w-xs"
              >
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="monthly">Monthly</TabsTrigger>
                  <TabsTrigger value="annual">
                    Annual
                    <span className="ml-1 text-xs bg-spendwise-success text-white rounded-full px-1.5 py-0.5">
                      Save 45%
                    </span>
                  </TabsTrigger>
                  <TabsTrigger value="lifetime">Lifetime</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
              {filteredPlans.map((plan) => (
                <PricingCard
                  key={plan.id}
                  plan={plan}
                  isActive={selectedPlan?.id === plan.id}
                  isProcessing={isProcessing}
                  onSelect={handleSelectPlan}
                />
              ))}
              
              {!hasUsedTrial() && (
                <div className="md:col-span-2 lg:col-span-3 max-w-md mx-auto">
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.2 }}
                  >
                    <div className="bg-green-50 border border-green-200 rounded-lg p-5 mt-4">
                      <div className="flex items-center mb-3">
                        <div className="bg-green-100 p-2 rounded-full">
                          <Clock className="h-5 w-5 text-green-600" />
                        </div>
                        <h3 className="font-medium ml-3">Not sure yet? Try Premium free for 7 days</h3>
                      </div>
                      <p className="text-sm mb-4">Get full access to all premium features without any payment information required.</p>
                      <Button 
                        onClick={handleStartFreeTrial} 
                        disabled={isProcessing}
                        className="w-full bg-green-600 hover:bg-green-700"
                      >
                        {isProcessing ? 'Processing...' : 'Start 7-Day Free Trial'}
                      </Button>
                      <p className="text-xs text-center text-muted-foreground mt-2">
                        No credit card required. Cancel anytime.
                      </p>
                    </div>
                  </motion.div>
                </div>
              )}
            </div>
          </>
        )}
        
        {billingOption === 'microtransaction' && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            <div className="md:col-span-2 lg:col-span-3">
              <div className="text-center mb-2">
                <h2 className="text-lg font-medium">Unlock Individual Features</h2>
                <p className="text-sm text-muted-foreground">
                  Only pay for what you need
                </p>
              </div>
            </div>
            
            {microtransactionFeatures.map((feature) => (
              <MicrotransactionCard
                key={feature.id}
                feature={feature}
                isUnlocked={hasPremiumAccess(feature.id)}
                isProcessing={isProcessing}
                onSelect={handleSelectFeature}
              />
            ))}
            
            <div className="md:col-span-2 lg:col-span-3 text-center mt-4">
              <div className="text-sm text-muted-foreground mb-2">
                <p>Get all features and more with a subscription</p>
              </div>
              <Button variant="outline" onClick={() => setBillingOption('subscription')}>
                View Subscription Plans
              </Button>
            </div>
          </div>
        )}
        
        {billingOption === 'referral' && (
          <div className="grid gap-6 max-w-lg mx-auto">
            <ReferralCard
              userReferralCode={userReferralCode}
              referralCode={referralCode}
              setReferralCode={setReferralCode}
              isProcessing={isProcessing}
              onApplyCode={handleApplyReferralCode}
              onCopyLink={handleCopyReferralCode}
            />
          </div>
        )}
        
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>All plans include our core expense tracking features.</p>
          <p className="mt-2">
            Need help choosing? <button className="text-primary underline">Contact support</button>
          </p>
        </div>
        
        {!hasPremiumAccess() && (
          <div className="max-w-4xl mx-auto px-6 mt-12">
            <StaticAd variant="inline" className="bg-[#E5DEFF]" />
          </div>
        )}
      </>
    );
  };
  
  return (
    <div className="min-h-screen bg-spendwise-offWhite pb-20">
      <motion.header 
        className="bg-spendwise-blue p-6 relative text-white"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute top-6 left-4 text-white" 
          onClick={() => step !== 'browse' ? handleBackToOptions() : navigate('/dashboard')}
        >
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <div className="text-center pt-2">
          <Crown className="h-8 w-8 mx-auto mb-2" />
          <h1 className="text-xl font-bold">SpendWise Premium</h1>
          <p className="opacity-80 mt-1">Unlock the full potential of your finances</p>
        </div>
      </motion.header>
      
      <div className="px-6 py-8">
        {renderStepContent()}
      </div>
    </div>
  );
};

export default SubscriptionPlans;
