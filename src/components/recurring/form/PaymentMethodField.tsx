
import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface PaymentMethodFieldProps {
  paymentMethod: string;
  setPaymentMethod: (value: string) => void;
}

const PaymentMethodField: React.FC<PaymentMethodFieldProps> = ({ 
  paymentMethod, 
  setPaymentMethod 
}) => {
  // Sample payment methods
  const paymentMethods = [
    { id: 'cash', name: 'Cash' },
    { id: 'credit', name: 'Credit Card' },
    { id: 'debit', name: 'Debit Card' },
    { id: 'digital', name: 'Digital Wallet' },
    { id: 'transfer', name: 'Bank Transfer' },
    { id: 'autopay', name: 'Auto-Pay' },
  ];

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-spendwise-darkGray text-left block">
        Payment Method*
      </label>
      <Select value={paymentMethod} onValueChange={setPaymentMethod} required>
        <SelectTrigger>
          <SelectValue placeholder="Select payment method" />
        </SelectTrigger>
        <SelectContent>
          {paymentMethods.map((method) => (
            <SelectItem key={method.id} value={method.id}>
              {method.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default PaymentMethodField;
