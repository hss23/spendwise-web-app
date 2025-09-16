
export const getCurrencySymbol = (currencyCode: string): string => {
  const symbols: Record<string, string> = {
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'JPY': '¥',
    'INR': '₹',
    'CAD': 'C$',
    'AUD': 'A$',
    'CHF': '₣',
    'CNY': '¥',
  };
  return symbols[currencyCode] || '$';
};

export const formatCurrency = (
  amount: number, 
  currencyCode: string, 
  options: Intl.NumberFormatOptions = {}
): string => {
  const symbol = getCurrencySymbol(currencyCode);
  
  const formatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options
  });
  
  return `${symbol}${formatter.format(amount)}`;
};

// Exchange rates (mock data - in a production app, these would come from an API)
// The rates are relative to USD (1 USD = X of currency)
const exchangeRates: Record<string, number> = {
  'USD': 1,
  'EUR': 0.93,   // 1 USD = 0.93 EUR
  'GBP': 0.79,   // 1 USD = 0.79 GBP
  'JPY': 151.82, // 1 USD = 151.82 JPY
  'INR': 83.48,  // 1 USD = 83.48 INR
  'CAD': 1.38,   // 1 USD = 1.38 CAD
  'AUD': 1.53,   // 1 USD = 1.53 AUD
  'CHF': 0.91,   // 1 USD = 0.91 CHF
  'CNY': 7.23,   // 1 USD = 7.23 CNY
};

// Get all available currencies
export const getAvailableCurrencies = (): { code: string; name: string; symbol: string }[] => {
  return [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    { code: 'CHF', name: 'Swiss Franc', symbol: '₣' },
    { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  ];
};

// Convert amount from one currency to another
export const convertCurrency = (
  amount: number,
  fromCurrency: string,
  toCurrency: string
): number => {
  // If currencies are the same, return the original amount
  if (fromCurrency === toCurrency) return amount;
  
  // First convert to USD (our base currency for rates)
  const amountInUSD = amount / exchangeRates[fromCurrency];
  
  // Then convert from USD to target currency
  return amountInUSD * exchangeRates[toCurrency];
};
