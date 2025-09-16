
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, ArrowDownAZ, Calendar } from 'lucide-react';
import CategorySelector from './CategorySelector';
import AmountRangeSelector from './AmountRangeSelector';
import DateRangeSelector from './DateRangeSelector';
import { Separator } from '@/components/ui/separator';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';

interface FilterPanelProps {
  showFilters: boolean;
  filterCategory: string;
  setFilterCategory: (category: string) => void;
  filterAmount: string;
  setFilterAmount: (amount: string) => void;
  filterStartDate: Date | undefined;
  setFilterStartDate: (date: Date | undefined) => void;
  filterEndDate: Date | undefined;
  setFilterEndDate: (date: Date | undefined) => void;
  getCurrencySymbol: () => string;
  sortOrder: string;
  setSortOrder: (order: string) => void;
}

const FilterPanel = ({
  showFilters,
  filterCategory,
  setFilterCategory,
  filterAmount,
  setFilterAmount,
  filterStartDate,
  setFilterStartDate,
  filterEndDate,
  setFilterEndDate,
  getCurrencySymbol,
  sortOrder,
  setSortOrder
}: FilterPanelProps) => {
  return (
    <AnimatePresence>
      {showFilters && (
        <motion.div 
          className="bg-white rounded-lg p-5 mb-5 shadow-sm border border-spendwise-lightGray/30"
          initial={{ opacity: 0, height: 0, marginBottom: 0 }}
          animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium flex items-center gap-2 text-spendwise-darkGray">
              <Filter className="h-4 w-4" />
              Filter Options
            </h3>
            
            <div className="flex items-center gap-2">
              <span className="text-xs text-spendwise-gray">Sort by:</span>
              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger className="h-8 w-[140px] text-xs">
                  <SelectValue placeholder="Date (newest)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date-desc">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>Date (newest)</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="date-asc">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>Date (oldest)</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="amount-desc">
                    <div className="flex items-center gap-1">
                      <ArrowDownAZ className="h-3 w-3" />
                      <span>Amount (highest)</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="amount-asc">
                    <div className="flex items-center gap-1">
                      <ArrowDownAZ className="h-3 w-3" />
                      <span>Amount (lowest)</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <Separator className="mb-4" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CategorySelector 
              value={filterCategory} 
              onChange={setFilterCategory} 
            />
            
            <AmountRangeSelector 
              value={filterAmount} 
              onChange={setFilterAmount} 
              getCurrencySymbol={getCurrencySymbol} 
            />
            
            <DateRangeSelector 
              label="Start Date" 
              selectedDate={filterStartDate} 
              onDateChange={setFilterStartDate} 
            />
            
            <DateRangeSelector 
              label="End Date" 
              selectedDate={filterEndDate} 
              onDateChange={setFilterEndDate} 
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FilterPanel;
