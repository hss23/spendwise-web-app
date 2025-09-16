
import React, { useState } from 'react';
import { Share2, Check, Copy, Crown } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface ReferralCardProps {
  userReferralCode: string;
  referralCode: string;
  setReferralCode: (code: string) => void;
  isProcessing: boolean;
  onApplyCode: () => void;
  onCopyLink: () => void;
}

const ReferralCard: React.FC<ReferralCardProps> = ({ 
  userReferralCode, 
  referralCode, 
  setReferralCode,
  isProcessing,
  onApplyCode,
  onCopyLink
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopyLink();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader>
          <div className="flex items-center">
            <Crown className="mr-2 h-5 w-5 text-primary" />
            <CardTitle className="text-xl">Invite Friends & Get Rewarded</CardTitle>
          </div>
          <CardDescription>
            Share your referral code with friends and both get benefits
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-primary/10 p-4 rounded-lg space-y-2">
            <h3 className="font-medium text-sm flex items-center">
              <Share2 className="h-4 w-4 mr-2" />
              Your Referral Link
            </h3>
            <div className="flex items-center gap-2">
              <Input 
                readOnly 
                value={`${window.location.origin}/subscription-plans?ref=${userReferralCode}`}
                className="bg-background text-sm"
              />
              <Button size="sm" onClick={handleCopy} className="min-w-20">
                {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Share this link with friends to give them 50% off their first month
            </p>
          </div>
          
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="benefits">
              <AccordionTrigger className="text-sm font-medium">
                Referral Benefits
              </AccordionTrigger>
              <AccordionContent className="text-sm space-y-2">
                <div className="flex items-start">
                  <Check className="h-4 w-4 mr-2 text-primary mt-0.5" />
                  <span>You get <strong>1 month of Premium free</strong> for each friend who subscribes</span>
                </div>
                <div className="flex items-start">
                  <Check className="h-4 w-4 mr-2 text-primary mt-0.5" />
                  <span>Your friend gets <strong>50% off</strong> their first month</span>
                </div>
                <div className="flex items-start">
                  <Check className="h-4 w-4 mr-2 text-primary mt-0.5" />
                  <span>No limit to how many friends you can refer</span>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          
          <div className="pt-2 border-t">
            <h3 className="font-medium text-sm mb-2">Have a referral code?</h3>
            <div className="flex gap-2">
              <Input 
                placeholder="Enter code here" 
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                className="text-sm"
              />
              <Button 
                disabled={isProcessing || !referralCode}
                onClick={onApplyCode}
              >
                {isProcessing ? 'Applying...' : 'Apply'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ReferralCard;
