
import React from 'react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getAvailableCurrencies, getCurrencySymbol } from '@/utils/CurrencyUtils';

interface AmountFieldProps {
  amount: string;
  currency: string;
  handleAmountChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  setCurrency: (value: string) => void;
}

const AmountField: React.FC<AmountFieldProps> = ({ 
  amount, 
  currency, 
  handleAmountChange, 
  setCurrency 
}) => {
  const availableCurrencies = getAvailableCurrencies();
  const defaultCurrency = localStorage.getItem('spendwise-currency') || 'USD';
  
  return (
    <div className="space-y-2">
      <label htmlFor="amount" className="text-sm font-medium text-spendwise-darkGray text-left block">
        Amount*
      </label>
      <div className="grid grid-cols-3 gap-2">
        <div className="col-span-2 relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-spendwise-gray">
            {getCurrencySymbol(currency)}
          </span>
          <Input
            id="amount"
            type="text"
            value={amount}
            onChange={handleAmountChange}
            className="pl-8"
            placeholder="0.00"
            required
          />
        </div>
        <Select value={currency} onValueChange={setCurrency}>
          <SelectTrigger className="border-spendwise-lightGray/50">
            <SelectValue placeholder="Currency" />
          </SelectTrigger>
          <SelectContent>
            {availableCurrencies.map((curr) => (
              <SelectItem key={curr.code} value={curr.code}>
                <div className="flex items-center">
                  <span className="mr-2">{curr.symbol}</span>
                  <span>{curr.code}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {currency !== defaultCurrency && (
        <div className="text-xs text-spendwise-blue text-left">
          Will be converted to {defaultCurrency} (default)
        </div>
      )}
    </div>
  );
};

export default AmountField;
