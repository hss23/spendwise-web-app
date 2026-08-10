// Purchase plans are disabled. Flip to true to re-enable the paid tier.
// While false, every gate below reports "unlocked" so no feature is capped and
// no upgrade/ad UI renders (FreePlanAd, StaticAd and DashboardAds all self-hide
// when hasPremiumAccess() is true). The paid-tier logic is left intact underneath.
const PURCHASES_ENABLED = false;

// Status reported to the rest of the app while purchases are disabled.
const UNLOCKED_STATUS: SubscriptionStatus = {
  isSubscribed: true,
  plan: 'free',
  unlockedFeatures: [],
  referredUsers: [],
  adUnlocks: {
    budgetCount: 0,
    expenseCount: 0,
    reportCount: 0,
    lastUnlockDate: '',
    todayUnlockCount: 0,
  },
};

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  features: string[];
  isPopular?: boolean;
  billingCycle?: 'monthly' | 'annual' | 'lifetime';
  originalPrice?: number;
  savingsPercentage?: number;
}

export interface MicrotransactionFeature {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  icon: string;
}

export interface SubscriptionStatus {
  isSubscribed: boolean;
  plan?: string;
  expiresAt?: string;
  paymentMethod?: string;
  unlockedFeatures?: string[]; // For microtransactions
  referralCode?: string;
  referredUsers?: string[];
  adUnlocks?: {
    budgetCount: number;
    expenseCount: number;
    reportCount: number;
    lastUnlockDate: string;
    todayUnlockCount: number;
  };
}

// Available subscription plans
export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free Plan',
    price: 0,
    currency: 'USD',
    features: [
      'Basic expense tracking',
      'Up to 3 budget categories',
      'Monthly transaction summary',
      'Up to 3 recurring expenses',
      'Basic security (PIN login)',
      'Last 3 months data visible offline',
      'Budget overage alerts'
    ]
  },
  {
    id: 'premium-monthly',
    name: 'Premium Monthly',
    price: 2.99,
    currency: 'USD',
    billingCycle: 'monthly',
    features: [
      'Unlimited budgets & categories',
      'Detailed reports & insights',
      'Goal-based savings tracking',
      'Multi-currency support',
      'Receipt & bill scanning (OCR)',
      'Smart AI insights',
      'Cloud backup & data sync',
      'Custom reminders for due bills',
      'Export to CSV/PDF',
      'Advanced security',
      'Exclusive themes & customization',
      'Ad-free experience'
    ]
  },
  {
    id: 'premium-annual',
    name: 'Premium Annual',
    price: 19.99,
    currency: 'USD',
    billingCycle: 'annual',
    originalPrice: 35.88, // 12 * 2.99
    savingsPercentage: 45,
    features: [
      'All Monthly Premium features',
      'Save ~45% compared to monthly',
      'Priority customer support'
    ],
    isPopular: true
  },
  {
    id: 'premium-lifetime',
    name: 'Lifetime Access',
    price: 39.99,
    currency: 'USD',
    billingCycle: 'lifetime',
    features: [
      'All Premium features',
      'One-time payment',
      'Never pay again',
      'Lifetime updates',
      'VIP customer support'
    ]
  },
  {
    id: 'premium-trial',
    name: 'Premium Trial',
    price: 0,
    currency: 'USD',
    features: [
      'All Premium features',
      '7-day free trial'
    ]
  }
];

// Individual feature microtransactions
export const microtransactionFeatures: MicrotransactionFeature[] = [
  {
    id: 'receipt-scanning',
    name: 'Receipt Scanning OCR',
    description: 'Automatically extract data from receipts using our advanced OCR technology',
    price: 4.99,
    currency: 'USD',
    icon: 'ScanText'
  },
  {
    id: 'multi-currency',
    name: 'Multi-Currency Support',
    description: 'Track expenses across multiple currencies with automatic conversion',
    price: 3.99,
    currency: 'USD',
    icon: 'Currency'
  },
  {
    id: 'custom-reports',
    name: 'Custom Reports & Insights',
    description: 'Generate detailed reports with custom visualization and insights',
    price: 5.99,
    currency: 'USD',
    icon: 'BarChart'
  }
];

// Feature limits for free plan
export const freeUserLimits = {
  maxBudgetCategories: 3,
  maxRecurringExpenses: 3,
  maxVisibleTransactionMonths: 3,
  maxExportDays: 30,
  maxSavingsGoals: 1,
  maxExpenses: 10,
  maxAdUnlocksPerDay: 3
};

// Ad unlock options for free users
export const adUnlockOptions = [
  {
    id: 'budget',
    name: 'Budget Category',
    description: 'Unlock one additional budget category',
    adDurationSeconds: 5
  },
  {
    id: 'expense',
    name: 'Expense Entry',
    description: 'Unlock one additional expense entry',
    adDurationSeconds: 5
  },
  {
    id: 'report',
    name: 'Detailed Report',
    description: 'Unlock detailed insights for 24 hours',
    adDurationSeconds: 10,
    expiresInHours: 24
  }
];

// Check if user is subscribed
export const checkSubscriptionStatus = (): SubscriptionStatus => {
  if (!PURCHASES_ENABLED) return { ...UNLOCKED_STATUS };

  const status = localStorage.getItem('spendwise-subscription');
  if (status) {
    const parsedStatus = JSON.parse(status);
    
    // Check if trial or subscription has expired
    if (parsedStatus.expiresAt && parsedStatus.plan !== 'premium-lifetime') {
      const expiryDate = new Date(parsedStatus.expiresAt);
      if (expiryDate < new Date()) {
        // Subscription has expired, revert to free
        const expiredStatus = { 
          isSubscribed: false, 
          plan: 'free',
          expiresAt: null,
          paymentMethod: null,
          unlockedFeatures: parsedStatus.unlockedFeatures || [],
          referralCode: parsedStatus.referralCode,
          referredUsers: parsedStatus.referredUsers || [],
          adUnlocks: parsedStatus.adUnlocks || {
            budgetCount: 0,
            expenseCount: 0,
            reportCount: 0,
            lastUnlockDate: "",
            todayUnlockCount: 0
          }
        };
        localStorage.setItem('spendwise-subscription', JSON.stringify(expiredStatus));
        return expiredStatus;
      }
    }
    
    return parsedStatus;
  }
  
  // Default to free plan with empty unlocked features and ad unlocks
  return { 
    isSubscribed: false, 
    plan: 'free',
    unlockedFeatures: [],
    referredUsers: [],
    adUnlocks: {
      budgetCount: 0,
      expenseCount: 0,
      reportCount: 0,
      lastUnlockDate: "",
      todayUnlockCount: 0
    }
  };
};

// Save subscription status (would connect to payment processor in production)
export const updateSubscriptionStatus = (status: SubscriptionStatus): void => {
  if (!PURCHASES_ENABLED) return;

  localStorage.setItem('spendwise-subscription', JSON.stringify(status));
  
  // Dispatch event to notify components about subscription changes
  window.dispatchEvent(new CustomEvent('subscription-updated'));
};

// Get the user's referral code or generate a new one
export const getUserReferralCode = (): string => {
  const status = checkSubscriptionStatus();
  
  if (status.referralCode) {
    return status.referralCode;
  }
  
  // Generate a new referral code
  const referralCode = generateReferralCode();
  
  // Save the referral code
  updateSubscriptionStatus({
    ...status,
    referralCode
  });
  
  return referralCode;
};

// Generate a random referral code
const generateReferralCode = (): string => {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

// Apply a referral to get benefits
export const applyReferralCode = (referralCode: string): boolean => {
  // Validate the referral code
  // In a real app, this would verify with a backend
  if (!referralCode || referralCode.length !== 8) {
    return false;
  }
  
  const currentStatus = checkSubscriptionStatus();
  
  // Don't allow using your own referral code
  if (currentStatus.referralCode === referralCode) {
    return false;
  }
  
  // Add free month to the referred user (current user)
  const today = new Date();
  const oneMonthLater = new Date(today);
  oneMonthLater.setMonth(today.getMonth() + 1);
  
  updateSubscriptionStatus({
    ...currentStatus,
    isSubscribed: true,
    plan: 'premium-monthly',
    expiresAt: oneMonthLater.toISOString(),
    paymentMethod: 'referral'
  });
  
  // In a real app, you would also update the referrer's status
  // to add them to the referredUsers list
  
  return true;
};

// Check if a specific feature is unlocked via microtransaction
export const hasUnlockedFeature = (featureId: string): boolean => {
  if (!PURCHASES_ENABLED) return true;

  const status = checkSubscriptionStatus();
  
  // Premium users have access to all features
  if (status.isSubscribed) {
    return true;
  }
  
  // Check if the specific feature is unlocked
  return status.unlockedFeatures?.includes(featureId) || false;
};

// Unlock a specific feature via microtransaction
export const unlockFeature = (featureId: string): void => {
  if (!PURCHASES_ENABLED) return;

  const status = checkSubscriptionStatus();
  
  // Don't need to unlock if already subscribed
  if (status.isSubscribed) {
    return;
  }
  
  const unlockedFeatures = status.unlockedFeatures || [];
  
  // Add the feature if not already unlocked
  if (!unlockedFeatures.includes(featureId)) {
    updateSubscriptionStatus({
      ...status,
      unlockedFeatures: [...unlockedFeatures, featureId]
    });
  }
};

// Method to check if user has access to a premium feature
export const hasPremiumAccess = (featureId?: string): boolean => {
  if (!PURCHASES_ENABLED) return true;

  const status = checkSubscriptionStatus();
  
  // Full premium subscribers have access to all features
  if (status.isSubscribed) {
    return true;
  }
  
  // If a specific feature ID is provided, check if it's unlocked
  if (featureId && status.unlockedFeatures?.includes(featureId)) {
    return true;
  }
  
  return false;
};

// Get the appropriate feature limit based on subscription status
export const getFeatureLimit = (limitName: keyof typeof freeUserLimits): number => {
  if (!PURCHASES_ENABLED) return Number.MAX_SAFE_INTEGER;

  const status = checkSubscriptionStatus();
  
  if (status.isSubscribed) {
    return Number.MAX_SAFE_INTEGER; // Unlimited for premium users
  }
  
  return freeUserLimits[limitName];
};

// Get days remaining in trial, returns 0 if not on trial
export const getTrialDaysRemaining = (): number => {
  if (!PURCHASES_ENABLED) return 0;

  const status = checkSubscriptionStatus();
  
  if (status.plan === 'premium-trial' && status.expiresAt) {
    const expiryDate = new Date(status.expiresAt);
    const today = new Date();
    
    // Calculate days difference
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
  }
  
  return 0;
};

// Check if the user has already done a trial before
export const hasUsedTrial = (): boolean => {
  const trialUsed = localStorage.getItem('spendwise-trial-used');
  return trialUsed === 'true';
};

// Mark that user has used their trial
export const markTrialAsUsed = (): void => {
  localStorage.setItem('spendwise-trial-used', 'true');
};

// SECTION: AD-BASED UNLOCKS
// -------------------------

// Get total number of ad-unlocked items
export const getAdUnlockedCount = (unlockType: 'budget' | 'expense' | 'report'): number => {
  if (!PURCHASES_ENABLED) return 0;

  const status = checkSubscriptionStatus();
  
  // Premium users don't need ad unlocks
  if (status.isSubscribed) {
    return 0;
  }
  
  // Check if adUnlocks exists
  if (!status.adUnlocks) {
    status.adUnlocks = {
      budgetCount: 0,
      expenseCount: 0,
      reportCount: 0,
      lastUnlockDate: "",
      todayUnlockCount: 0
    };
    updateSubscriptionStatus(status);
  }
  
  switch (unlockType) {
    case 'budget':
      return status.adUnlocks.budgetCount || 0;
    case 'expense':
      return status.adUnlocks.expenseCount || 0;
    case 'report':
      return status.adUnlocks.reportCount || 0;
    default:
      return 0;
  }
};

// Check if user has reached the daily ad unlock limit
export const hasReachedAdUnlockLimit = (): boolean => {
  if (!PURCHASES_ENABLED) return false;

  const status = checkSubscriptionStatus();
  
  // Premium users don't have ad unlock limits
  if (status.isSubscribed) {
    return false;
  }
  
  // Check if adUnlocks exists
  if (!status.adUnlocks) {
    status.adUnlocks = {
      budgetCount: 0,
      expenseCount: 0,
      reportCount: 0,
      lastUnlockDate: "",
      todayUnlockCount: 0
    };
    updateSubscriptionStatus(status);
    return false;
  }
  
  // Check if it's a new day
  const today = new Date().toDateString();
  if (status.adUnlocks.lastUnlockDate !== today) {
    // Reset daily count for new day
    status.adUnlocks.lastUnlockDate = today;
    status.adUnlocks.todayUnlockCount = 0;
    updateSubscriptionStatus(status);
    return false;
  }
  
  // Check if daily limit reached
  return status.adUnlocks.todayUnlockCount >= freeUserLimits.maxAdUnlocksPerDay;
};

// Unlock an item through ad watching
export const unlockThroughAd = (unlockType: 'budget' | 'expense' | 'report'): boolean => {
  if (!PURCHASES_ENABLED) return false;

  const status = checkSubscriptionStatus();
  
  // Premium users don't need ad unlocks
  if (status.isSubscribed) {
    return false;
  }
  
  // Check if daily limit reached
  if (hasReachedAdUnlockLimit()) {
    return false;
  }
  
  // Ensure adUnlocks exists
  if (!status.adUnlocks) {
    status.adUnlocks = {
      budgetCount: 0,
      expenseCount: 0,
      reportCount: 0,
      lastUnlockDate: "",
      todayUnlockCount: 0
    };
  }
  
  // Update today's date if needed
  const today = new Date().toDateString();
  if (status.adUnlocks.lastUnlockDate !== today) {
    status.adUnlocks.lastUnlockDate = today;
    status.adUnlocks.todayUnlockCount = 0;
  }
  
  // Increment the appropriate counter
  switch (unlockType) {
    case 'budget':
      status.adUnlocks.budgetCount = (status.adUnlocks.budgetCount || 0) + 1;
      break;
    case 'expense':
      status.adUnlocks.expenseCount = (status.adUnlocks.expenseCount || 0) + 1;
      break;
    case 'report':
      status.adUnlocks.reportCount = (status.adUnlocks.reportCount || 0) + 1;
      break;
  }
  
  // Increment daily count
  status.adUnlocks.todayUnlockCount = (status.adUnlocks.todayUnlockCount || 0) + 1;
  
  // Save changes
  updateSubscriptionStatus(status);
  return true;
};
