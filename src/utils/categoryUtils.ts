
import React from 'react';
import { BadgeDollarSign, Home, CreditCard, AlertTriangle } from 'lucide-react';

export const getCategoryInfo = (categoryId: string) => {
  // Get potentially custom name
  const categoryName = getCategoryName(categoryId);
  
  const categories: Record<string, { name: string, color: string, icon: JSX.Element }> = {
    food: { 
      name: 'Food & Dining', 
      color: 'spendwise-success', 
      icon: React.createElement(BadgeDollarSign, { className: "w-5 h-5 text-spendwise-success" })
    },
    transport: { 
      name: 'Transportation', 
      color: 'spendwise-warning', 
      icon: React.createElement(CreditCard, { className: "w-5 h-5 text-spendwise-warning" })
    },
    housing: { 
      name: 'Housing', 
      color: 'spendwise-blue', 
      icon: React.createElement(Home, { className: "w-5 h-5 text-spendwise-blue" })
    },
    utilities: { 
      name: 'Utilities', 
      color: 'spendwise-blue', 
      icon: React.createElement(BadgeDollarSign, { className: "w-5 h-5 text-spendwise-blue" })
    },
    entertainment: { 
      name: 'Entertainment', 
      color: 'spendwise-warning', 
      icon: React.createElement(BadgeDollarSign, { className: "w-5 h-5 text-spendwise-warning" })
    },
    shopping: { 
      name: 'Shopping', 
      color: 'spendwise-blue', 
      icon: React.createElement(BadgeDollarSign, { className: "w-5 h-5 text-spendwise-blue" })
    },
    health: { 
      name: 'Healthcare', 
      color: 'spendwise-danger', 
      icon: React.createElement(AlertTriangle, { className: "w-5 h-5 text-spendwise-danger" })
    },
    education: { 
      name: 'Education', 
      color: 'spendwise-blue', 
      icon: React.createElement(BadgeDollarSign, { className: "w-5 h-5 text-spendwise-blue" })
    },
    travel: { 
      name: 'Travel', 
      color: 'spendwise-warning', 
      icon: React.createElement(BadgeDollarSign, { className: "w-5 h-5 text-spendwise-warning" })
    },
    other: { 
      name: 'Other', 
      color: 'spendwise-gray', 
      icon: React.createElement(BadgeDollarSign, { className: "w-5 h-5 text-spendwise-gray" })
    },
  };
  
  const info = categories[categoryId] || { 
    name: 'Unknown', 
    color: 'spendwise-gray', 
    icon: React.createElement(BadgeDollarSign, { className: "w-5 h-5 text-spendwise-gray" })
  };
  
  // Return the info but with the potentially custom name
  return {
    ...info,
    name: categoryName
  };
};

export const getCategoryName = (categoryId: string): string => {
  // Check for custom category names first
  const customCategories = JSON.parse(localStorage.getItem('spendwise-custom-categories') || '[]');
  const customCategory = customCategories.find((cat: any) => cat.id === categoryId);
  
  if (customCategory && customCategory.customName) {
    return customCategory.customName;
  }
  
  // Fall back to default names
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
    other: 'Other',
  };
  
  return categoryNames[categoryId] || categoryId;
};
