
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChartPie, TrendingUp, BadgeDollarSign, CreditCard, Home, ArrowLeft, Calendar, Crown } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Button } from "@/components/ui/button";
import SpendingChart from '../components/SpendingChart';
import ExpenseTrends from '../components/reports/ExpenseTrends';
import CategoryComparison from '../components/reports/CategoryComparison';
import SavingsSummary from '../components/reports/SavingsSummary';
import { updateSpendingData } from '../services/ExpenseService';
import { useExpenses } from '@/hooks/api/useExpenses';
import { hasPremiumAccess } from '../services/SubscriptionService';
import FreePlanAd from '../components/FreePlanAd';

const Reports = () => {
  const navigate = useNavigate();
  const [currency, setCurrency] = useState(localStorage.getItem('spendwise-currency') || 'USD');
  const [trendPeriod, setTrendPeriod] = useState<'lastSixMonths' | 'thisYear' | 'lastYear'>('lastSixMonths');
  const [comparisonPeriod, setComparisonPeriod] = useState<'currentVsPrevious' | 'yearVsYear'>('currentVsPrevious');
  const isPremium = hasPremiumAccess();
  
  const { expenses } = useExpenses();
  const spendingData = updateSpendingData(expenses);
  
  const getCurrencySymbol = () => {
    const currencyCode = currency;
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

  return (
    <div className="min-h-screen bg-spendwise-offWhite pb-20 lg:pb-8">
      <motion.header 
        className="bg-spendwise-blue text-white p-6 relative overflow-hidden"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
          <motion.div 
            className="absolute top-[-10%] right-[-10%] w-48 h-48 rounded-full bg-white/10"
            animate={{ 
              rotate: 360,
              x: [0, 10, 0],
              y: [0, -10, 0],
            }}
            transition={{ 
              rotate: { duration: 20, repeat: Infinity, ease: "linear" },
              x: { duration: 6, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 8, repeat: Infinity, ease: "easeInOut" },
            }}
          />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center mb-4">
            <button 
              onClick={() => navigate(-1)} 
              className="mr-3 p-1 rounded-full bg-white/20"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold">Reports & Insights</h1>
              <p className="text-white/70 text-sm">View your spending patterns</p>
            </div>
          </div>
        </div>
      </motion.header>
      
      <Tabs defaultValue="overview" className="pt-4">
        <div className="px-6">
          <TabsList className="w-full bg-white mb-4 p-1 grid grid-cols-3">
            <TabsTrigger value="overview" className="text-xs rounded">Overview</TabsTrigger>
            <TabsTrigger value="trends" className="text-xs rounded">Trends</TabsTrigger>
            <TabsTrigger value="savings" className="text-xs rounded">Savings</TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="overview" className="px-6 space-y-4">
          <motion.div 
            className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center mb-4">
              <div className="bg-spendwise-blue/10 rounded-full p-2 mr-3">
                <ChartPie className="w-5 h-5 text-spendwise-blue" />
              </div>
              <h2 className="text-lg font-semibold text-spendwise-darkGray">Spending Breakdown</h2>
            </div>
            <SpendingChart data={spendingData} height={250} />
          </motion.div>
          
          {isPremium ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-lg font-semibold text-spendwise-darkGray">Category Comparison</h2>
                <Select 
                  value={comparisonPeriod} 
                  onValueChange={(val) => setComparisonPeriod(val as 'currentVsPrevious' | 'yearVsYear')}
                >
                  <SelectTrigger className="w-[140px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="currentVsPrevious">Month vs Month</SelectItem>
                    <SelectItem value="yearVsYear">Year vs Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <CategoryComparison 
                currencySymbol={getCurrencySymbol()} 
                period={comparisonPeriod} 
              />
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <div className="relative">
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-xl">
                  <div className="text-center p-6 max-w-xs">
                    <Crown className="h-10 w-10 text-primary mx-auto mb-2" />
                    <h3 className="text-lg font-semibold mb-2">Premium Feature</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Unlock detailed category comparisons and spending trends with Premium.
                    </p>
                    <Button onClick={() => navigate('/subscription-plans')}>
                      Upgrade to Premium
                    </Button>
                  </div>
                </div>
                <div className="opacity-40 pointer-events-none">
                  <div className="flex justify-between items-center mb-3">
                    <h2 className="text-lg font-semibold text-spendwise-darkGray">Category Comparison</h2>
                    <div className="w-[140px] h-8 bg-background border rounded-md"></div>
                  </div>
                  <div className="h-64 bg-background rounded-xl border"></div>
                </div>
              </div>
            </motion.div>
          )}
        </TabsContent>
        
        <TabsContent value="trends" className="px-6 space-y-4">
          {isPremium ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center">
                  <div className="bg-spendwise-blue/10 rounded-full p-2 mr-3">
                    <TrendingUp className="w-5 h-5 text-spendwise-blue" />
                  </div>
                  <h2 className="text-lg font-semibold text-spendwise-darkGray">Expense Trends</h2>
                </div>
                <Select 
                  value={trendPeriod} 
                  onValueChange={(val) => setTrendPeriod(val as 'lastSixMonths' | 'thisYear' | 'lastYear')}
                >
                  <SelectTrigger className="w-[140px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lastSixMonths">Last 6 Months</SelectItem>
                    <SelectItem value="thisYear">This Year</SelectItem>
                    <SelectItem value="lastYear">Last Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <ExpenseTrends currencySymbol={getCurrencySymbol()} period={trendPeriod} />
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <FreePlanAd />
            </motion.div>
          )}
          
          <motion.div 
            className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <div className="flex items-center mb-4">
              <div className="bg-spendwise-success/10 rounded-full p-2 mr-3">
                <BadgeDollarSign className="w-5 h-5 text-spendwise-success" />
              </div>
              <h2 className="text-base font-semibold text-spendwise-darkGray">Top Expenses This Month</h2>
            </div>
            <div className="space-y-3">
              {spendingData.slice(0, 3).map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center mr-3"
                      style={{ backgroundColor: `${item.color}20`, color: item.color }}
                    >
                      <BadgeDollarSign className="w-4 h-4" />
                    </div>
                    <div className="text-sm font-medium">{item.name}</div>
                  </div>
                  <div className="text-sm font-semibold">{getCurrencySymbol()}{item.value.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </TabsContent>
        
        <TabsContent value="savings" className="px-6 space-y-4">
          {isPremium ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center mb-3">
                <div className="bg-spendwise-success/10 rounded-full p-2 mr-3">
                  <BadgeDollarSign className="w-5 h-5 text-spendwise-success" />
                </div>
                <h2 className="text-lg font-semibold text-spendwise-darkGray">Savings Analysis</h2>
              </div>
              <SavingsSummary currencySymbol={getCurrencySymbol()} />
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="relative">
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-xl">
                  <div className="text-center p-6 max-w-xs">
                    <Crown className="h-10 w-10 text-primary mx-auto mb-2" />
                    <h3 className="text-lg font-semibold mb-2">Premium Feature</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Unlock advanced savings analytics and goal tracking with Premium.
                    </p>
                    <Button onClick={() => navigate('/subscription-plans')}>
                      Upgrade to Premium
                    </Button>
                  </div>
                </div>
                <div className="opacity-40 pointer-events-none bg-white rounded-xl shadow-sm border p-4">
                  <div className="flex items-center mb-3">
                    <div className="bg-spendwise-success/10 rounded-full p-2 mr-3">
                      <BadgeDollarSign className="w-5 h-5 text-spendwise-success" />
                    </div>
                    <h2 className="text-lg font-semibold text-spendwise-darkGray">Savings Analysis</h2>
                  </div>
                  <div className="h-64 bg-background rounded-xl"></div>
                </div>
              </div>
            </motion.div>
          )}
        </TabsContent>
      </Tabs>
      
      <motion.div 
        className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-spendwise-lightGray/50 py-2 px-6 lg:hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <div className="flex justify-between items-center">
          <Link to="/dashboard" className="flex flex-col items-center p-2 text-spendwise-gray">
            <Home className="w-6 h-6" />
            <span className="text-xs mt-1">Home</span>
          </Link>
          
          <Link to="/transaction-history" className="flex flex-col items-center p-2 text-spendwise-gray">
            <CreditCard className="w-6 h-6" />
            <span className="text-xs mt-1">Transactions</span>
          </Link>
          
          <Link to="/recurring-expenses" className="flex flex-col items-center p-2 text-spendwise-gray">
            <Calendar className="w-6 h-6" />
            <span className="text-xs mt-1">Recurring</span>
          </Link>
          
          <div className="flex flex-col items-center p-2 text-spendwise-blue">
            <ChartPie className="w-6 h-6" />
            <span className="text-xs mt-1">Reports</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Reports;
