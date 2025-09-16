
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Calendar, Receipt, X, Check, DollarSign, CreditCard } from 'lucide-react';
import { toast } from 'sonner';

// Import UI components
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  RadioGroup,
  RadioGroupItem,
} from '@/components/ui/radio-group';

// Import currency utilities
import { getAvailableCurrencies, getCurrencySymbol, convertCurrency } from '@/utils/CurrencyUtils';
import { Card, getCards, getDefaultCard } from '@/services/CardService';

interface ExpenseFormProps {
  onClose: () => void;
  onAddExpense: (expense: ExpenseData) => void;
  currencySymbol: string;
}

export interface ExpenseData {
  id: string;
  amount: number;
  category: string;
  date: Date;
  paymentMethod: string;
  notes: string;
  receiptUrl?: string;
  currency?: string;
  originalAmount?: number;
  cardId?: string;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ onClose, onAddExpense, currencySymbol }) => {
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [date, setDate] = useState<Date>(new Date());
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [currency, setCurrency] = useState<string>(localStorage.getItem('spendwise-currency') || 'USD');
  const [selectedCardId, setSelectedCardId] = useState<string>('');
  const [cards, setCards] = useState<Card[]>([]);
  
  // Get available currencies
  const availableCurrencies = getAvailableCurrencies();

  // Load cards on component mount
  useEffect(() => {
    const loadedCards = getCards();
    setCards(loadedCards);
    
    // Set default card if available
    const defaultCard = getDefaultCard();
    if (defaultCard) {
      setSelectedCardId(defaultCard.id);
    }
  }, []);

  useEffect(() => {
    // When payment method changes to credit or debit, set card if available
    if (paymentMethod === 'credit' || paymentMethod === 'debit') {
      // If no card is selected but we have cards, select the default one
      if (!selectedCardId && cards.length > 0) {
        const defaultCard = getDefaultCard();
        if (defaultCard) {
          setSelectedCardId(defaultCard.id);
        } else {
          // Just use the first card if no default
          setSelectedCardId(cards[0].id);
        }
      }
    } else {
      // Reset selected card if payment method is not card-based
      setSelectedCardId('');
    }
  }, [paymentMethod, cards]);

  // Sample categories
  const categories = [
    { id: 'food', name: 'Food & Dining' },
    { id: 'transport', name: 'Transportation' },
    { id: 'housing', name: 'Housing' },
    { id: 'utilities', name: 'Utilities' },
    { id: 'entertainment', name: 'Entertainment' },
    { id: 'shopping', name: 'Shopping' },
    { id: 'health', name: 'Healthcare' },
    { id: 'education', name: 'Education' },
    { id: 'travel', name: 'Travel' },
    { id: 'other', name: 'Other' },
  ];

  // Sample payment methods
  const paymentMethods = [
    { id: 'cash', name: 'Cash' },
    { id: 'credit', name: 'Credit Card' },
    { id: 'debit', name: 'Debit Card' },
    { id: 'digital', name: 'Digital Wallet' },
    { id: 'transfer', name: 'Bank Transfer' },
  ];

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow numbers and decimal point
    const value = e.target.value.replace(/[^0-9.]/g, '');
    setAmount(value);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      
      // Simulate upload delay
      setTimeout(() => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setReceiptImage(reader.result as string);
          setIsUploading(false);
          toast.success('Receipt uploaded successfully');
        };
        reader.readAsDataURL(file);
      }, 1000);
    }
  };

  const removeReceipt = () => {
    setReceiptImage(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || !category || !paymentMethod) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate card selection for card payment methods
    if ((paymentMethod === 'credit' || paymentMethod === 'debit') && !selectedCardId && cards.length > 0) {
      toast.error('Please select a card for this payment method');
      return;
    }

    const parsedAmount = parseFloat(amount);
    const defaultCurrency = localStorage.getItem('spendwise-currency') || 'USD';
    
    // Store original amount and currency if it's different from the default
    const originalAmount = currency !== defaultCurrency ? parsedAmount : undefined;
    
    // Convert to default currency if needed
    const convertedAmount = currency !== defaultCurrency 
      ? convertCurrency(parsedAmount, currency, defaultCurrency)
      : parsedAmount;

    const expenseData: ExpenseData = {
      id: Date.now().toString(),
      amount: convertedAmount,
      category,
      date,
      paymentMethod,
      notes,
      receiptUrl: receiptImage || undefined,
      currency: currency !== defaultCurrency ? currency : undefined,
      originalAmount,
      cardId: selectedCardId || undefined,
    };

    onAddExpense(expenseData);
    
    // Show currency conversion toast if needed
    if (currency !== defaultCurrency) {
      toast.success(`Expense added: ${getCurrencySymbol(currency)}${parsedAmount.toFixed(2)} converted to ${getCurrencySymbol(defaultCurrency)}${convertedAmount.toFixed(2)}`);
    } else {
      toast.success('Expense added successfully');
    }
    
    onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:w-[480px] max-h-[90vh] overflow-y-auto p-5"
        initial={{ y: 50 }}
        animate={{ y: 0 }}
        exit={{ y: 50 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold text-spendwise-darkGray">Add Expense</h2>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose}
            className="h-9 w-9 rounded-full"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Amount and Currency */}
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
            {currency !== (localStorage.getItem('spendwise-currency') || 'USD') && (
              <div className="text-xs text-spendwise-blue text-left">
                Will be converted to {localStorage.getItem('spendwise-currency') || 'USD'} (default)
              </div>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-spendwise-darkGray text-left block">
              Category*
            </label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-spendwise-darkGray text-left block">
              Date
            </label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  {format(date, 'PPP')}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent
                  mode="single"
                  selected={date}
                  onSelect={(date) => date && setDate(date)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Payment Method */}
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

          {/* Card Selection - Only show when credit/debit card is selected */}
          {(paymentMethod === 'credit' || paymentMethod === 'debit') && cards.length > 0 && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-spendwise-darkGray text-left block">
                Select Card*
              </label>
              <RadioGroup value={selectedCardId} onValueChange={setSelectedCardId} className="gap-3">
                {cards
                  .filter(card => paymentMethod === 'credit' ? card.type === 'credit' : paymentMethod === 'debit' ? card.type === 'debit' : true)
                  .map(card => (
                    <div key={card.id} className={`flex items-center space-x-2 p-3 border rounded-lg ${card.isDefault ? 'border-spendwise-blue' : 'border-gray-200'}`}>
                      <RadioGroupItem value={card.id} id={`card-${card.id}`} />
                      <label htmlFor={`card-${card.id}`} className="flex flex-1 items-center cursor-pointer">
                        <div className={`w-8 h-8 rounded-full bg-${card.color} flex items-center justify-center mr-3`}>
                          <CreditCard className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <div className="font-medium">{card.name}</div>
                          <div className="text-xs text-spendwise-gray">
                            **** {card.lastFourDigits} {card.isDefault && <span className="text-spendwise-blue">(Default)</span>}
                          </div>
                        </div>
                      </label>
                    </div>
                  ))}
              </RadioGroup>
              {cards.filter(card => paymentMethod === 'credit' ? card.type === 'credit' : paymentMethod === 'debit' ? card.type === 'debit' : true).length === 0 && (
                <div className="text-sm text-spendwise-gray text-center p-3">
                  No {paymentMethod === 'credit' ? 'credit' : 'debit'} cards available. <Button variant="link" className="p-0 h-auto" onClick={() => window.location.href = '/card-management'}>Add a card</Button>
                </div>
              )}
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <label htmlFor="notes" className="text-sm font-medium text-spendwise-darkGray text-left block">
              Notes (Optional)
            </label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this expense..."
              className="min-h-[100px]"
            />
          </div>

          {/* Receipt Upload */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-spendwise-darkGray text-left block">
              Attach Receipt (Optional)
            </label>
            
            {!receiptImage ? (
              <div className="border-2 border-dashed border-spendwise-lightGray rounded-xl p-6 text-center">
                <Receipt className="h-8 w-8 mx-auto mb-2 text-spendwise-gray" />
                <p className="text-sm text-spendwise-gray mb-3">
                  Drag & drop your receipt here or click to browse
                </p>
                <label className="relative">
                  <Button 
                    type="button" 
                    variant="outline"
                    disabled={isUploading}
                  >
                    {isUploading ? 'Uploading...' : 'Upload Receipt'}
                  </Button>
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={handleFileChange}
                    disabled={isUploading}
                  />
                </label>
              </div>
            ) : (
              <div className="relative border border-spendwise-lightGray rounded-xl overflow-hidden">
                <img 
                  src={receiptImage} 
                  alt="Receipt" 
                  className="w-full h-auto max-h-[200px] object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-8 w-8 rounded-full"
                  onClick={removeReceipt}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full bg-spendwise-blue hover:bg-spendwise-darkBlue"
          >
            <Check className="mr-2 h-4 w-4" /> Save Expense
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default ExpenseForm;
