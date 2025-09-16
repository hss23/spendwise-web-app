
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

// Import form components
import FormHeader from './form/FormHeader';
import TitleField from './form/TitleField';
import AmountField from './form/AmountField';
import CategoryField from './form/CategoryField';
import FrequencyField from './form/FrequencyField';
import DateField from './form/DateField';
import ReminderField from './form/ReminderField';
import PaymentMethodField from './form/PaymentMethodField';
import CardSelectionField from './form/CardSelectionField';
import NotesField from './form/NotesField';
import SubmitButton from './form/SubmitButton';

// Import services and utilities
import { RecurringExpense, calculateNextDueDate } from '@/services/RecurringExpenseService';
import { convertCurrency, getCurrencySymbol } from '@/utils/CurrencyUtils';
import { Card, getCards, getDefaultCard } from '@/services/CardService';

interface RecurringExpenseFormProps {
  onClose: () => void;
  onAddRecurringExpense: (expense: RecurringExpense) => void;
  currencySymbol: string;
}

const RecurringExpenseForm: React.FC<RecurringExpenseFormProps> = ({ 
  onClose, 
  onAddRecurringExpense, 
  currencySymbol 
}) => {
  // Form state
  const [title, setTitle] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [reminderDays, setReminderDays] = useState<string>('3');
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [currency, setCurrency] = useState<string>(localStorage.getItem('spendwise-currency') || 'USD');
  const [selectedCardId, setSelectedCardId] = useState<string>('');
  const [cards, setCards] = useState<Card[]>([]);
  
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

  // Update selected card when payment method changes
  useEffect(() => {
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

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow numbers and decimal point
    const value = e.target.value.replace(/[^0-9.]/g, '');
    setAmount(value);
  };

  const handleReminderDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow positive integers
    const value = e.target.value.replace(/[^0-9]/g, '');
    setReminderDays(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !amount || !category || !frequency || !paymentMethod) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate card selection for card payment methods
    if ((paymentMethod === 'credit' || paymentMethod === 'debit') && !selectedCardId && cards.length > 0) {
      toast.error('Please select a card for this payment method');
      return;
    }

    // Calculate the next due date based on start date and frequency
    const nextDueDate = calculateNextDueDate(startDate, frequency);

    const parsedAmount = parseFloat(amount);
    const defaultCurrency = localStorage.getItem('spendwise-currency') || 'USD';
    
    // Store original amount and currency if it's different from the default
    const originalAmount = currency !== defaultCurrency ? parsedAmount : undefined;
    
    // Convert to default currency if needed
    const convertedAmount = currency !== defaultCurrency 
      ? convertCurrency(parsedAmount, currency, defaultCurrency)
      : parsedAmount;

    const recurringExpense: RecurringExpense = {
      id: uuidv4(),
      title,
      amount: convertedAmount,
      category,
      frequency,
      startDate: startDate.toISOString(),
      nextDueDate: nextDueDate.toISOString(),
      reminderDays: parseInt(reminderDays) || 3,
      paymentMethod,
      notes,
      currency: currency !== defaultCurrency ? currency : undefined,
      originalAmount,
      cardId: selectedCardId || undefined,
    };

    onAddRecurringExpense(recurringExpense);
    
    // Show currency conversion toast if needed
    if (currency !== defaultCurrency) {
      toast.success(`Recurring expense added: ${getCurrencySymbol(currency)}${parsedAmount.toFixed(2)} converted to ${getCurrencySymbol(defaultCurrency)}${convertedAmount.toFixed(2)}`);
    } else {
      toast.success('Recurring expense added successfully');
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
        <FormHeader onClose={onClose} />

        <form onSubmit={handleSubmit} className="space-y-5">
          <TitleField title={title} setTitle={setTitle} />
          
          <AmountField 
            amount={amount} 
            currency={currency} 
            handleAmountChange={handleAmountChange} 
            setCurrency={setCurrency} 
          />
          
          <CategoryField category={category} setCategory={setCategory} />
          
          <FrequencyField frequency={frequency} setFrequency={setFrequency} />
          
          <DateField date={startDate} setDate={setStartDate} label="Start Date" />
          
          <ReminderField 
            reminderDays={reminderDays} 
            handleReminderDaysChange={handleReminderDaysChange} 
          />
          
          <PaymentMethodField 
            paymentMethod={paymentMethod} 
            setPaymentMethod={setPaymentMethod} 
          />
          
          <CardSelectionField 
            paymentMethod={paymentMethod}
            cards={cards}
            selectedCardId={selectedCardId}
            setSelectedCardId={setSelectedCardId}
          />
          
          <NotesField notes={notes} setNotes={setNotes} />
          
          <SubmitButton />
        </form>
      </motion.div>
    </motion.div>
  );
};

export default RecurringExpenseForm;
