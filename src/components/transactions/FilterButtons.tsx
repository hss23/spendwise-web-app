
import React from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal, X, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface FilterButtonsProps {
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;
  hasActiveFilters: boolean;
  clearFilters: () => void;
  activeFilterCount: number;
}

const FilterButtons = ({ 
  showFilters, 
  setShowFilters, 
  hasActiveFilters, 
  clearFilters,
  activeFilterCount 
}: FilterButtonsProps) => {
  return (
    <div className="flex justify-between items-center mb-4">
      <Button 
        variant={showFilters ? "default" : "outline"} 
        size="sm" 
        onClick={() => setShowFilters(!showFilters)}
        className={`flex items-center gap-2 ${showFilters ? 'bg-spendwise-blue text-white' : ''}`}
      >
        {showFilters ? (
          <Filter className="h-4 w-4" />
        ) : (
          <SlidersHorizontal className="h-4 w-4" />
        )}
        Filters
        {activeFilterCount > 0 && (
          <Badge variant="secondary" className="ml-1 bg-white/20 text-white text-xs">
            {activeFilterCount}
          </Badge>
        )}
      </Button>
      
      {hasActiveFilters && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
        >
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearFilters}
            className="text-spendwise-blue flex items-center gap-1"
          >
            <X className="h-4 w-4" />
            Clear All
          </Button>
        </motion.div>
      )}
    </div>
  );
};

export default FilterButtons;
