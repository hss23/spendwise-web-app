
import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ExpenseData } from '../components/ExpenseForm';
import { getExpenses } from '../services/ExpenseService';
import { getCategoryInfo } from '../utils/CategoryUtils';
import { getCurrencySymbol } from '../utils/CurrencyUtils';
import TransactionHeader from '../components/transactions/TransactionHeader';
import TransactionSearch from '../components/transactions/TransactionSearch';
import FilterButtons from '../components/transactions/FilterButtons';
import FilterPanel from '../components/transactions/FilterPanel';
import TransactionList from '../components/transactions/TransactionList';
import { toast } from 'sonner';

const TransactionHistory = () => {
  // State for expenses and filters
  const [expenses, setExpenses] = useState<ExpenseData[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<ExpenseData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterAmount, setFilterAmount] = useState<string>('any');
  const [filterStartDate, setFilterStartDate] = useState<Date | undefined>(undefined);
  const [filterEndDate, setFilterEndDate] = useState<Date | undefined>(undefined);
  const [showFilters, setShowFilters] = useState(false);
  const [currency, setCurrency] = useState('USD');
  const [sortOrder, setSortOrder] = useState('date-desc');

  // Load initial data
  useEffect(() => {
    const savedCurrency = localStorage.getItem('spendwise-currency') || 'USD';
    setCurrency(savedCurrency);
    
    const loadedExpenses = getExpenses();
    setExpenses(loadedExpenses);
    setFilteredExpenses(loadedExpenses);
  }, []);

  // Filter expenses when any filter changes
  useEffect(() => {
    let result = expenses;

    // Search query filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(expense => 
        (expense.notes && expense.notes.toLowerCase().includes(query)) ||
        getCategoryInfo(expense.category).name.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (filterCategory && filterCategory !== 'all') {
      result = result.filter(expense => expense.category === filterCategory);
    }

    // Amount filter
    if (filterAmount && filterAmount !== 'any') {
      switch (filterAmount) {
        case 'low':
          result = result.filter(expense => expense.amount <= 50);
          break;
        case 'medium':
          result = result.filter(expense => expense.amount > 50 && expense.amount <= 200);
          break;
        case 'high':
          result = result.filter(expense => expense.amount > 200);
          break;
      }
    }

    // Date range filters
    if (filterStartDate) {
      const startDateObj = new Date(filterStartDate);
      startDateObj.setHours(0, 0, 0, 0);
      result = result.filter(expense => new Date(expense.date) >= startDateObj);
    }
    
    if (filterEndDate) {
      const endDateObj = new Date(filterEndDate);
      endDateObj.setHours(23, 59, 59, 999);
      result = result.filter(expense => new Date(expense.date) <= endDateObj);
    }

    // Apply sorting
    result = sortExpenses(result, sortOrder);

    setFilteredExpenses(result);
  }, [expenses, searchQuery, filterCategory, filterAmount, filterStartDate, filterEndDate, sortOrder]);

  // Helper function to sort expenses
  const sortExpenses = (expensesToSort: ExpenseData[], order: string) => {
    const sortedExpenses = [...expensesToSort];
    
    switch (order) {
      case 'date-desc':
        return sortedExpenses.sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
      case 'date-asc':
        return sortedExpenses.sort((a, b) => 
          new Date(a.date).getTime() - new Date(b.date).getTime()
        );
      case 'amount-desc':
        return sortedExpenses.sort((a, b) => b.amount - a.amount);
      case 'amount-asc':
        return sortedExpenses.sort((a, b) => a.amount - b.amount);
      default:
        return sortedExpenses;
    }
  };

  // Helper function to get currency symbol
  const getCurrencySymbolForPage = () => {
    return getCurrencySymbol(currency);
  };

  // Reset all filters
  const clearFilters = () => {
    setSearchQuery('');
    setFilterCategory('');
    setFilterAmount('any');
    setFilterStartDate(undefined);
    setFilterEndDate(undefined);
    setSortOrder('date-desc');
    toast.success('All filters cleared');
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, 'MMM d, yyyy');
  };

  // Calculate active filter count
  const getActiveFilterCount = () => {
    let count = 0;
    if (filterCategory) count++;
    if (filterAmount && filterAmount !== 'any') count++;
    if (filterStartDate) count++;
    if (filterEndDate) count++;
    if (sortOrder !== 'date-desc') count++;
    return count;
  };

  return (
    <div className="min-h-screen bg-spendwise-offWhite pb-20">
      <TransactionHeader />

      <div className="px-6 pt-4">
        <TransactionSearch 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
        />

        <FilterButtons 
          showFilters={showFilters}
          setShowFilters={setShowFilters}
          hasActiveFilters={!!(filterCategory || (filterAmount && filterAmount !== 'any') || filterStartDate || filterEndDate || sortOrder !== 'date-desc')}
          clearFilters={clearFilters}
          activeFilterCount={getActiveFilterCount()}
        />

        <FilterPanel
          showFilters={showFilters}
          filterCategory={filterCategory}
          setFilterCategory={setFilterCategory}
          filterAmount={filterAmount}
          setFilterAmount={setFilterAmount}
          filterStartDate={filterStartDate}
          setFilterStartDate={setFilterStartDate}
          filterEndDate={filterEndDate}
          setFilterEndDate={setFilterEndDate}
          getCurrencySymbol={getCurrencySymbolForPage}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
        />
      </div>

      <TransactionList
        filteredExpenses={filteredExpenses}
        getCategoryInfo={getCategoryInfo}
        getCurrencySymbol={getCurrencySymbolForPage}
        formatDate={formatDate}
        clearFilters={clearFilters}
      />
    </div>
  );
};

export default TransactionHistory;
