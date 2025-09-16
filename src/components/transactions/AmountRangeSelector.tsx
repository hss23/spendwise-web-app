
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AmountRangeSelectorProps {
  value: string;
  onChange: (value: string) => void;
  getCurrencySymbol: () => string;
}

const AmountRangeSelector = ({ value, onChange, getCurrencySymbol }: AmountRangeSelectorProps) => {
  const currencySymbol = getCurrencySymbol();
  
  return (
    <div className="w-full">
      <label className="text-sm text-spendwise-gray block mb-1">Amount Range</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Any Amount" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="any">Any Amount</SelectItem>
          <SelectItem value="low">Low ({currencySymbol}0 - {currencySymbol}50)</SelectItem>
          <SelectItem value="medium">Medium ({currencySymbol}50 - {currencySymbol}200)</SelectItem>
          <SelectItem value="high">High (&gt; {currencySymbol}200)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default AmountRangeSelector;
