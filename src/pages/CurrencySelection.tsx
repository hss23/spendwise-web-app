import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import OnboardingLayout from '@/components/OnboardingLayout';
import CurrencyOption from '@/components/CurrencyOption';

interface Currency {
  symbol: string;
  code: string;
  name: string;
}

const CurrencySelection = () => {
  const navigate = useNavigate();
  const [selectedCurrency, setSelectedCurrency] = useState<string>('');
  
  const currencies: Currency[] = [
    { symbol: '$', code: 'USD', name: 'United States Dollar' },
    { symbol: '€', code: 'EUR', name: 'Euro' },
    { symbol: '£', code: 'GBP', name: 'British Pound Sterling' },
    { symbol: '¥', code: 'JPY', name: 'Japanese Yen' },
    { symbol: '₹', code: 'INR', name: 'Indian Rupee' },
    { symbol: 'C$', code: 'CAD', name: 'Canadian Dollar' },
    { symbol: 'A$', code: 'AUD', name: 'Australian Dollar' },
    { symbol: '₣', code: 'CHF', name: 'Swiss Franc' },
    { symbol: '¥', code: 'CNY', name: 'Chinese Yuan' },
  ];
  
  const handleCurrencySelect = (code: string) => {
    setSelectedCurrency(code);
  };
  
  const handleContinue = () => {
    if (selectedCurrency) {
      localStorage.setItem('spendwise-currency', selectedCurrency);
      navigate('/security-setup');
    }
  };

  return (
    <OnboardingLayout 
      currentStep={2} 
      totalSteps={4}
      backTo="/login"
    >
      <div className="flex-1 flex flex-col">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <h1 className="text-2xl font-bold mb-2 text-spendwise-darkBlue">
            Select Your Currency
          </h1>
          <p className="text-spendwise-gray">
            Choose the primary currency you'll use for transactions
          </p>
        </motion.div>
        
        <div className="flex-1 overflow-auto lg:flex-none lg:overflow-visible">
          <div className="space-y-3 mb-6 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-3">
            {currencies.map((currency, index) => (
              <motion.div
                key={currency.code}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05, duration: 0.3 }}
              >
                <CurrencyOption
                  symbol={currency.symbol}
                  code={currency.code}
                  name={currency.name}
                  isSelected={selectedCurrency === currency.code}
                  onClick={() => handleCurrencySelect(currency.code)}
                />
              </motion.div>
            ))}
          </div>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.3 }}
        >
          <button
            className={`btn-primary w-full ${!selectedCurrency ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={handleContinue}
            disabled={!selectedCurrency}
          >
            Continue
          </button>
        </motion.div>
      </div>
    </OnboardingLayout>
  );
};

export default CurrencySelection;
