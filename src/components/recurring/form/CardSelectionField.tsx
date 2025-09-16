
import React from 'react';
import { Button } from '@/components/ui/button';
import { CreditCard } from 'lucide-react';
import {
  RadioGroup,
  RadioGroupItem,
} from '@/components/ui/radio-group';
import { Card } from '@/services/CardService';

interface CardSelectionFieldProps {
  paymentMethod: string;
  cards: Card[];
  selectedCardId: string;
  setSelectedCardId: (id: string) => void;
}

const CardSelectionField: React.FC<CardSelectionFieldProps> = ({
  paymentMethod,
  cards,
  selectedCardId,
  setSelectedCardId,
}) => {
  if (!(paymentMethod === 'credit' || paymentMethod === 'debit') || cards.length === 0) {
    return null;
  }

  const filteredCards = cards.filter(
    card => paymentMethod === 'credit' 
      ? card.type === 'credit' 
      : paymentMethod === 'debit' 
        ? card.type === 'debit' 
        : true
  );

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-spendwise-darkGray text-left block">
        Select Card*
      </label>
      <RadioGroup value={selectedCardId} onValueChange={setSelectedCardId} className="gap-3">
        {filteredCards.map(card => (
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
      {filteredCards.length === 0 && (
        <div className="text-sm text-spendwise-gray text-center p-3">
          No {paymentMethod === 'credit' ? 'credit' : 'debit'} cards available. <Button variant="link" className="p-0 h-auto" onClick={() => window.location.href = '/card-management'}>Add a card</Button>
        </div>
      )}
    </div>
  );
};

export default CardSelectionField;
