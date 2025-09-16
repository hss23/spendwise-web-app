
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card as CardType, updateCard } from '@/services/CardService';
import { toast } from 'sonner';

interface EditCardFormProps {
  card: CardType;
  setCards: React.Dispatch<React.SetStateAction<CardType[]>>;
  onClose: () => void;
}

const EditCardForm: React.FC<EditCardFormProps> = ({ card, setCards, onClose }) => {
  // Parse the expiry date from MM/YY format
  const parseExpiryDate = (expiryDate: string): [string, string] => {
    const [month, shortYear] = expiryDate.split('/');
    const fullYear = shortYear.length === 2 ? `20${shortYear}` : shortYear;
    return [month, fullYear];
  };

  const [expiryMonth, expiryYear] = parseExpiryDate(card.expiryDate);
  
  const [name, setName] = useState(card.name);
  const [type, setType] = useState<'credit' | 'debit'>(card.type);
  const [lastFourDigits, setLastFourDigits] = useState(card.lastFourDigits);
  const [month, setMonth] = useState(expiryMonth);
  const [year, setYear] = useState(expiryYear);
  const [color, setColor] = useState(card.color);
  const [isDefault, setIsDefault] = useState(card.isDefault || false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const colorOptions = [
    { value: 'blue', label: 'Blue' },
    { value: 'red', label: 'Red' },
    { value: 'green', label: 'Green' },
    { value: 'purple', label: 'Purple' },
    { value: 'orange', label: 'Orange' },
    { value: 'pink', label: 'Pink' },
    { value: 'indigo', label: 'Indigo' },
    { value: 'gray', label: 'Gray' },
    { value: 'black', label: 'Black' },
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!name.trim()) newErrors.name = 'Card name is required';
    
    if (!lastFourDigits.trim()) {
      newErrors.lastFourDigits = 'Last 4 digits are required';
    } else if (!/^\d{4}$/.test(lastFourDigits)) {
      newErrors.lastFourDigits = 'Enter exactly 4 digits';
    }
    
    if (!month.trim()) {
      newErrors.month = 'Month is required';
    } else if (!/^(0?[1-9]|1[0-2])$/.test(month)) {
      newErrors.month = 'Enter a valid month (1-12)';
    }
    
    if (!year.trim()) {
      newErrors.year = 'Year is required';
    } else if (!/^\d{4}$/.test(year) || parseInt(year) < new Date().getFullYear()) {
      newErrors.year = 'Enter a valid future year';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    // Format expiry date
    const formattedMonth = month.padStart(2, '0');
    const expiryDate = `${formattedMonth}/${year.substring(2)}`;
    
    const updatedCardData = {
      name,
      type,
      lastFourDigits,
      expiryDate,
      color,
      isDefault
    };
    
    const updatedCards = updateCard(card.id, updatedCardData);
    setCards(updatedCards);
    toast.success('Card updated successfully');
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="edit-name">Card Name</Label>
        <Input
          id="edit-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. My Visa Card"
          className={errors.name ? 'border-red-500' : ''}
        />
        {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
      </div>
      
      <div className="space-y-2">
        <Label>Card Type</Label>
        <RadioGroup 
          value={type} 
          onValueChange={(value) => setType(value as 'credit' | 'debit')}
          className="flex gap-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="credit" id="edit-credit" />
            <Label htmlFor="edit-credit">Credit</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="debit" id="edit-debit" />
            <Label htmlFor="edit-debit">Debit</Label>
          </div>
        </RadioGroup>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="edit-lastFourDigits">Last 4 Digits</Label>
        <Input
          id="edit-lastFourDigits"
          value={lastFourDigits}
          onChange={(e) => setLastFourDigits(e.target.value.replace(/\D/g, '').substring(0, 4))}
          placeholder="1234"
          maxLength={4}
          inputMode="numeric"
          className={errors.lastFourDigits ? 'border-red-500' : ''}
        />
        {errors.lastFourDigits && <p className="text-red-500 text-xs">{errors.lastFourDigits}</p>}
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="edit-month">Expiry Month</Label>
          <Input
            id="edit-month"
            value={month}
            onChange={(e) => setMonth(e.target.value.replace(/\D/g, '').substring(0, 2))}
            placeholder="MM"
            maxLength={2}
            inputMode="numeric"
            className={errors.month ? 'border-red-500' : ''}
          />
          {errors.month && <p className="text-red-500 text-xs">{errors.month}</p>}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="edit-year">Expiry Year</Label>
          <Input
            id="edit-year"
            value={year}
            onChange={(e) => setYear(e.target.value.replace(/\D/g, '').substring(0, 4))}
            placeholder="YYYY"
            maxLength={4}
            inputMode="numeric"
            className={errors.year ? 'border-red-500' : ''}
          />
          {errors.year && <p className="text-red-500 text-xs">{errors.year}</p>}
        </div>
      </div>
      
      <div className="space-y-2">
        <Label>Card Color</Label>
        <div className="grid grid-cols-3 gap-2">
          {colorOptions.map((colorOption) => (
            <div 
              key={colorOption.value}
              className={`
                h-8 rounded-md cursor-pointer flex items-center justify-center
                ${color === colorOption.value ? 'ring-2 ring-offset-2 ring-primary' : ''}
                bg-${colorOption.value}-500
              `}
              onClick={() => setColor(colorOption.value)}
              title={colorOption.label}
            >
              {color === colorOption.value && (
                <span className="text-white">✓</span>
              )}
            </div>
          ))}
        </div>
      </div>
      
      <div className="flex items-center space-x-2 pt-2">
        <input
          type="checkbox"
          id="edit-isDefault"
          checked={isDefault}
          onChange={(e) => setIsDefault(e.target.checked)}
          className="rounded"
        />
        <Label htmlFor="edit-isDefault" className="text-sm font-normal">Set as default card</Label>
      </div>
      
      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Update Card</Button>
      </div>
    </form>
  );
};

export default EditCardForm;
