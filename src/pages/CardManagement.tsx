
import React, { useState, useEffect } from 'react';
import { Plus, CreditCard } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import CardList from '@/components/cards/CardList';
import AddCardForm from '@/components/cards/AddCardForm';
import { Card as CardType } from '@/services/CardService';
import { getCards } from '@/services/CardService';
import BaseHeader from '@/components/ui/BaseHeader';

const CardManagement: React.FC = () => {
  const [cards, setCards] = useState<CardType[]>([]);
  const [showAddCardForm, setShowAddCardForm] = useState(false);

  useEffect(() => {
    const savedCards = getCards();
    setCards(savedCards);
  }, []);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const rightContent = (
    <Button 
      onClick={() => setShowAddCardForm(true)}
      className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-sm"
      size="sm"
    >
      <Plus className="h-4 w-4 mr-1" />
      <span className="hidden sm:inline">Add Card</span>
    </Button>
  );

  return (
    <div className="min-h-screen bg-spendwise-offWhite">
      <BaseHeader 
        title="Card Management" 
        backTo="/dashboard"
        rightContent={rightContent}
      />

      <div className="container max-w-4xl mx-auto py-6 px-4">
        {cards.length > 0 && (
          <div className="mb-4 text-muted-foreground">
            <p>You have {cards.length} card{cards.length !== 1 ? 's' : ''}</p>
          </div>
        )}

        <motion.div 
          className="bg-card rounded-lg border shadow-sm p-4 sm:p-6"
          variants={container}
          initial="hidden"
          animate="show"
        >
          {cards.length > 0 ? (
            <CardList cards={cards} setCards={setCards} />
          ) : (
            <motion.div 
              className="py-8 sm:py-10 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex justify-center mb-4">
                <CreditCard className="h-10 sm:h-12 w-10 sm:w-12 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-base sm:text-lg mb-2">No cards added yet</h3>
              <p className="text-muted-foreground mb-4 sm:mb-6 text-sm sm:text-base">Add your credit and debit cards to track expenses by card</p>
              <Button 
                onClick={() => setShowAddCardForm(true)}
                className="bg-spendwise-blue hover:bg-spendwise-darkBlue dark:bg-blue-600 dark:hover:bg-blue-700"
              >
                Add Your First Card
              </Button>
            </motion.div>
          )}
        </motion.div>
      </div>

      <Dialog open={showAddCardForm} onOpenChange={setShowAddCardForm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Card</DialogTitle>
          </DialogHeader>
          <AddCardForm 
            setCards={setCards} 
            onClose={() => setShowAddCardForm(false)} 
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CardManagement;
