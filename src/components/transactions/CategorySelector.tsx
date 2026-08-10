
import React, { useEffect, useState } from 'react';
import { getCategoryName } from '@/utils/categoryUtils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface CategorySelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const CategorySelector = ({ value, onChange }: CategorySelectorProps) => {
  const [categories, setCategories] = useState<Array<{id: string, name: string}>>([
    { id: 'food', name: getCategoryName('food') },
    { id: 'transport', name: getCategoryName('transport') },
    { id: 'housing', name: getCategoryName('housing') },
    { id: 'utilities', name: getCategoryName('utilities') },
    { id: 'entertainment', name: getCategoryName('entertainment') },
    { id: 'shopping', name: getCategoryName('shopping') },
    { id: 'health', name: getCategoryName('health') },
    { id: 'education', name: getCategoryName('education') },
    { id: 'travel', name: getCategoryName('travel') },
    { id: 'other', name: getCategoryName('other') },
  ]);
  
  // Update category names when they change in localStorage
  useEffect(() => {
    const updateCategoryNames = () => {
      setCategories([
        { id: 'food', name: getCategoryName('food') },
        { id: 'transport', name: getCategoryName('transport') },
        { id: 'housing', name: getCategoryName('housing') },
        { id: 'utilities', name: getCategoryName('utilities') },
        { id: 'entertainment', name: getCategoryName('entertainment') },
        { id: 'shopping', name: getCategoryName('shopping') },
        { id: 'health', name: getCategoryName('health') },
        { id: 'education', name: getCategoryName('education') },
        { id: 'travel', name: getCategoryName('travel') },
        { id: 'other', name: getCategoryName('other') },
      ]);
    };
    
    // Listen for storage events to update category names
    window.addEventListener('storage', (e) => {
      if (e.key === 'spendwise-custom-categories') {
        updateCategoryNames();
      }
    });
    
    // Initial load
    updateCategoryNames();
    
    return () => {
      window.removeEventListener('storage', () => {});
    };
  }, []);

  return (
    <div>
      <label className="text-sm text-spendwise-gray block mb-1">Category</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="All Categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          {categories.map(category => (
            <SelectItem key={category.id} value={category.id}>
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default CategorySelector;
