
import { v4 as uuidv4 } from 'uuid';

export interface Card {
  id: string;
  name: string;
  type: 'credit' | 'debit';
  lastFourDigits: string;
  expiryDate: string;
  color: string;
  isDefault?: boolean;
}

// Retrieve cards from localStorage
export const getCards = (): Card[] => {
  const savedCards = localStorage.getItem('spendwise-cards');
  return savedCards ? JSON.parse(savedCards) : [];
};

// Get default card
export const getDefaultCard = (): Card | undefined => {
  const cards = getCards();
  return cards.find(card => card.isDefault);
};

// Add a new card
export const addCard = (cardData: Omit<Card, 'id'>): Card[] => {
  const cards = getCards();
  const newCard: Card = {
    ...cardData,
    id: uuidv4()
  };
  
  // If it's the first card or explicitly set as default
  if (cards.length === 0 || cardData.isDefault) {
    // Reset any existing default cards
    cards.forEach(card => card.isDefault = false);
    newCard.isDefault = true;
  }
  
  const updatedCards = [...cards, newCard];
  localStorage.setItem('spendwise-cards', JSON.stringify(updatedCards));
  return updatedCards;
};

// Update a card
export const updateCard = (cardId: string, updatedData: Partial<Card>): Card[] => {
  const cards = getCards();
  
  // If setting this card as default, unset others
  if (updatedData.isDefault) {
    cards.forEach(card => card.isDefault = false);
  }
  
  const updatedCards = cards.map(card => 
    card.id === cardId ? { ...card, ...updatedData } : card
  );
  
  localStorage.setItem('spendwise-cards', JSON.stringify(updatedCards));
  return updatedCards;
};

// Delete a card
export const deleteCard = (cardId: string): Card[] => {
  const cards = getCards();
  const cardToDelete = cards.find(card => card.id === cardId);
  const updatedCards = cards.filter(card => card.id !== cardId);
  
  // If we deleted the default card and there are other cards, make another one default
  if (cardToDelete?.isDefault && updatedCards.length > 0) {
    updatedCards[0].isDefault = true;
  }
  
  localStorage.setItem('spendwise-cards', JSON.stringify(updatedCards));
  return updatedCards;
};
