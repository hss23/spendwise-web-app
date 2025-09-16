
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { ArrowLeft, Filter, MoreVertical, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

// Components
import RecurringExpenseList from '@/components/recurring/RecurringExpenseList';
import RecurringExpenseForm from '@/components/recurring/RecurringExpenseForm';

// Services
import { 
  RecurringExpense, 
  getRecurringExpenses, 
  addRecurringExpense,
  deleteRecurringExpense,
  checkDueExpenses 
} from '@/services/RecurringExpenseService';
import { getCurrencySymbol } from '@/utils/CurrencyUtils';

const RecurringExpenses: React.FC = () => {
  const navigate = useNavigate();
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [currencyCode, setCurrencyCode] = useState<string>('USD');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  useEffect(() => {
    // Get saved currency
    const savedCurrency = localStorage.getItem('spendwise-currency') || 'USD';
    setCurrencyCode(savedCurrency);
    
    // Load recurring expenses
    loadRecurringExpenses();
    
    // Check for due expenses when the component mounts
    checkDueExpenses();
    
    // Set up a timer to check for due expenses periodically
    const timer = setInterval(() => {
      checkDueExpenses();
    }, 60000); // Check every minute
    
    return () => clearInterval(timer);
  }, []);

  const loadRecurringExpenses = () => {
    let expenses = getRecurringExpenses();
    
    // Apply category filter if not 'all'
    if (filterCategory !== 'all') {
      expenses = expenses.filter(expense => expense.category === filterCategory);
    }
    
    // Apply sorting
    if (sortBy === 'date') {
      expenses.sort((a, b) => new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime());
    } else if (sortBy === 'amount') {
      expenses.sort((a, b) => b.amount - a.amount);
    }
    
    setRecurringExpenses(expenses);
  };

  // Apply filters and sorting
  useEffect(() => {
    loadRecurringExpenses();
  }, [sortBy, filterCategory]);

  const handleAddRecurringExpense = (expense: RecurringExpense) => {
    const updatedExpenses = addRecurringExpense(expense);
    toast.success('Recurring expense added successfully');
    setRecurringExpenses(updatedExpenses);
  };

  const handleDeleteExpense = (id: string) => {
    const updatedExpenses = deleteRecurringExpense(id);
    setRecurringExpenses(updatedExpenses);
    toast.success('Recurring expense deleted');
  };

  // Get currency symbol wrapper function that matches the expected signature
  const getCurrentCurrencySymbol = () => {
    return getCurrencySymbol(currencyCode);
  };

  // Helper function to get category info
  const getCategoryInfo = (categoryId: string) => {
    const categoryColors: Record<string, string> = {
      food: '#10B981',      // Green
      transport: '#F59E0B',  // Amber
      housing: '#3B82F6',    // Blue
      utilities: '#6366F1',  // Indigo
      entertainment: '#EC4899', // Pink
      shopping: '#8B5CF6',   // Purple
      health: '#EF4444',     // Red
      education: '#0EA5E9',  // Sky
      travel: '#F97316',     // Orange
      bills: '#8B5CF6',      // Purple
      other: '#64748B',      // Gray
    };
    
    const categoryNames: Record<string, string> = {
      food: 'Food & Dining',
      transport: 'Transportation',
      housing: 'Housing',
      utilities: 'Utilities',
      entertainment: 'Entertainment',
      shopping: 'Shopping',
      health: 'Healthcare',
      education: 'Education',
      travel: 'Travel',
      bills: 'Bills & Subscriptions',
      other: 'Other',
    };
    
    return {
      name: categoryNames[categoryId] || categoryId,
      color: categoryColors[categoryId] || '#64748B',
    };
  };

  // Get unique categories for filtering
  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'food', name: 'Food & Dining' },
    { id: 'transport', name: 'Transportation' },
    { id: 'housing', name: 'Housing' },
    { id: 'utilities', name: 'Utilities' },
    { id: 'entertainment', name: 'Entertainment' },
    { id: 'shopping', name: 'Shopping' },
    { id: 'health', name: 'Healthcare' },
    { id: 'education', name: 'Education' },
    { id: 'travel', name: 'Travel' },
    { id: 'bills', name: 'Bills & Subscriptions' },
    { id: 'other', name: 'Other' },
  ];

  return (
    <motion.div
      className="container max-w-3xl mx-auto px-4 py-6 sm:py-8 min-h-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header with back button */}
      <div className="flex items-center mb-6">
        <Button 
          variant="ghost" 
          size="icon" 
          className="mr-3 -ml-2" 
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <ArrowLeft className="h-5 w-5 text-spendwise-gray" />
        </Button>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-spendwise-darkGray">Recurring Expenses</h1>
          <p className="text-sm text-spendwise-gray mt-0.5">
            Manage bills, subscriptions, and automatic payments
          </p>
        </div>
      </div>

      {/* Filter and Sort Controls - Mobile Friendly */}
      <div className="flex flex-wrap gap-2 mb-4 items-center justify-between">
        <div className="flex gap-2">
          <select 
            className="px-3 py-1.5 text-sm rounded-lg border border-spendwise-lightGray/50 bg-white text-spendwise-darkGray"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            aria-label="Filter by category"
          >
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          
          <select
            className="px-3 py-1.5 text-sm rounded-lg border border-spendwise-lightGray/50 bg-white text-spendwise-darkGray"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
            aria-label="Sort by"
          >
            <option value="date">Sort by Due Date</option>
            <option value="amount">Sort by Amount</option>
          </select>
        </div>
        
        <Button
          onClick={() => setShowAddForm(true)}
          className="bg-spendwise-blue hover:bg-spendwise-darkBlue text-white text-sm py-1.5 px-3 rounded-lg flex items-center gap-1.5"
        >
          <PlusCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Add New</span>
          <span className="sm:hidden">New</span>
        </Button>
      </div>

      {/* Expenses List */}
      <div className="mb-8">
        <RecurringExpenseList
          recurringExpenses={recurringExpenses}
          getCategoryInfo={getCategoryInfo}
          getCurrencySymbol={getCurrentCurrencySymbol}
          onDeleteExpense={handleDeleteExpense}
          onAddNew={() => setShowAddForm(true)}
        />
      </div>

      {/* Add Form Modal */}
      {showAddForm && (
        <RecurringExpenseForm
          onClose={() => setShowAddForm(false)}
          onAddRecurringExpense={handleAddRecurringExpense}
          currencySymbol={getCurrencySymbol(currencyCode)}
        />
      )}
      
      {/* Fixed Add Button for Mobile */}
      <div className="sm:hidden fixed bottom-6 right-6">
        <Button 
          onClick={() => setShowAddForm(true)} 
          size="icon" 
          className="h-14 w-14 rounded-full bg-spendwise-blue shadow-lg hover:bg-spendwise-darkBlue text-white"
        >
          <PlusCircle className="h-7 w-7" />
        </Button>
      </div>
    </motion.div>
  );
};

export default RecurringExpenses;
