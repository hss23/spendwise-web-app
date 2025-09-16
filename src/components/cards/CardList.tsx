
import React, { useState } from 'react';
import { 
  CreditCard, 
  Pencil, 
  Trash2, 
  Star, 
  MoreVertical, 
  Check
} from 'lucide-react';
import { motion } from 'framer-motion';
import { 
  Card, 
  CardContent 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card as CardType, updateCard, deleteCard } from '@/services/CardService';
import { toast } from 'sonner';
import EditCardForm from './EditCardForm';

interface CardListProps {
  cards: CardType[];
  setCards: React.Dispatch<React.SetStateAction<CardType[]>>;
}

const CardList: React.FC<CardListProps> = ({ cards, setCards }) => {
  const [editingCard, setEditingCard] = useState<CardType | null>(null);
  
  const handleSetDefault = (cardId: string) => {
    const updatedCards = updateCard(cardId, { isDefault: true });
    setCards(updatedCards);
    toast.success('Default card updated');
  };
  
  const handleDeleteCard = (card: CardType) => {
    if (confirm(`Are you sure you want to delete the card "${card.name}"?`)) {
      const updatedCards = deleteCard(card.id);
      setCards(updatedCards);
      toast.success('Card deleted successfully');
    }
  };

  const getCardBackground = (color: string) => {
    const colorMap: Record<string, string> = {
      'blue': 'bg-blue-500',
      'red': 'bg-red-500',
      'green': 'bg-green-500',
      'purple': 'bg-purple-500',
      'orange': 'bg-orange-500',
      'pink': 'bg-pink-500',
      'indigo': 'bg-indigo-500',
      'gray': 'bg-gray-500',
      'black': 'bg-black dark:bg-gray-800',
    };
    
    return colorMap[color] || 'bg-gray-500';
  };

  const cardItem = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
      {cards.map((card) => (
        <motion.div 
          key={card.id}
          variants={cardItem}
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="overflow-hidden h-full shadow-sm hover:shadow-md transition-shadow">
            <div className={`${getCardBackground(card.color)} p-4 sm:p-5 relative`}>
              <div className="absolute top-2 right-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-white opacity-80 hover:opacity-100 hover:bg-white/10">
                      <MoreVertical className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setEditingCard(card)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    {!card.isDefault && (
                      <DropdownMenuItem onClick={() => handleSetDefault(card.id)}>
                        <Star className="mr-2 h-4 w-4" />
                        Set as Default
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem 
                      className="text-red-500 dark:text-red-400"
                      onClick={() => handleDeleteCard(card)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="mt-4 sm:mt-6 text-white">
                <div className="flex items-center mb-3 sm:mb-4">
                  <CreditCard className="h-5 sm:h-6 w-5 sm:w-6 mr-2 opacity-80" />
                  <span className="opacity-80 uppercase text-xs sm:text-sm">{card.type} Card</span>
                </div>
                <div className="font-mono tracking-wider text-base sm:text-lg mb-2">
                  •••• •••• •••• {card.lastFourDigits}
                </div>
                <div className="text-xs sm:text-sm opacity-90 mt-3 sm:mt-4">
                  Expires: {card.expiryDate}
                </div>
              </div>
            </div>
            <CardContent className="p-3 sm:p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-base sm:text-lg">{card.name}</h3>
                </div>
                {card.isDefault && (
                  <div className="flex items-center text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 rounded-full px-2 py-1">
                    <Check className="h-3 w-3 mr-1" />
                    Default
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}

      {/* Edit Card Dialog */}
      <Dialog open={editingCard !== null} onOpenChange={(isOpen) => !isOpen && setEditingCard(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Card</DialogTitle>
          </DialogHeader>
          {editingCard && (
            <EditCardForm 
              card={editingCard} 
              setCards={setCards}
              onClose={() => setEditingCard(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CardList;
