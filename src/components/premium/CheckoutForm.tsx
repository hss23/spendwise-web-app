
import React, { useState } from 'react';
import { CreditCard, Shield, ArrowRight, Phone, IndianRupee, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { SubscriptionPlan, MicrotransactionFeature } from '@/services/SubscriptionService';
import PaymentProcessingLoader from './PaymentProcessingLoader';
import OtpVerification from './OtpVerification';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface CheckoutFormProps {
  selectedPlan?: SubscriptionPlan;
  selectedFeature?: MicrotransactionFeature;
  isProcessing: boolean;
  onBack: () => void;
  onComplete: () => void;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({
  selectedPlan,
  selectedFeature,
  isProcessing,
  onBack,
  onComplete
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'paypal'>('card');
  const [cardType, setCardType] = useState<'credit' | 'debit'>('credit');
  const [upiProvider, setUpiProvider] = useState<'phonepe' | 'cred'>('phonepe');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [showProcessing, setShowProcessing] = useState(false);
  const [showOtpVerification, setShowOtpVerification] = useState(false);
  
  const itemName = selectedPlan?.name || selectedFeature?.name || '';
  const price = selectedPlan?.price || selectedFeature?.price || 0;
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // For card or PayPal payments, show OTP verification first
    if (paymentMethod === 'card' || paymentMethod === 'paypal') {
      setShowOtpVerification(true);
    } else {
      // For UPI, go straight to processing
      setShowProcessing(true);
    }
  };
  
  const handleOtpVerified = () => {
    setShowOtpVerification(false);
    setShowProcessing(true);
  };
  
  if (showOtpVerification) {
    return (
      <Card className="border border-primary/20">
        <CardContent className="pt-6">
          <OtpVerification 
            onVerified={handleOtpVerified} 
            onCancel={() => setShowOtpVerification(false)}
          />
        </CardContent>
      </Card>
    );
  }
  
  if (showProcessing) {
    return (
      <Card className="border border-primary/20">
        <CardContent className="pt-6">
          <PaymentProcessingLoader onComplete={onComplete} />
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="border border-primary/20">
      <CardHeader>
        <CardTitle className="text-xl">Complete Your Purchase</CardTitle>
        <CardDescription>
          {selectedPlan 
            ? `You're about to subscribe to ${itemName}`
            : `You're about to unlock ${itemName}`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-muted/30 p-3 rounded-md mb-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-medium">{itemName}</h3>
                {selectedPlan?.billingCycle && (
                  <p className="text-sm text-muted-foreground">
                    {selectedPlan.billingCycle === 'monthly' 
                      ? 'Billed monthly' 
                      : selectedPlan.billingCycle === 'annual'
                      ? 'Billed annually'
                      : 'One-time payment'}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="font-medium">${price.toFixed(2)}</p>
                {selectedPlan?.originalPrice && (
                  <p className="text-xs text-spendwise-success">
                    Save {selectedPlan.savingsPercentage}%
                  </p>
                )}
              </div>
            </div>
          </div>
        
          <div className="space-y-2">
            <Label>Payment Method</Label>
            <RadioGroup 
              value={paymentMethod} 
              onValueChange={(v) => setPaymentMethod(v as 'card' | 'upi' | 'paypal')} 
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div className="flex items-center space-x-2 border p-3 rounded-md">
                <RadioGroupItem value="card" id="card" />
                <Label htmlFor="card" className="flex items-center cursor-pointer">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Card Payment
                </Label>
              </div>
              <div className="flex items-center space-x-2 border p-3 rounded-md">
                <RadioGroupItem value="upi" id="upi" />
                <Label htmlFor="upi" className="flex items-center cursor-pointer">
                  <IndianRupee className="w-4 h-4 mr-2" />
                  UPI
                </Label>
              </div>
              <div className="flex items-center space-x-2 border p-3 rounded-md">
                <RadioGroupItem value="paypal" id="paypal" />
                <Label htmlFor="paypal" className="flex items-center cursor-pointer">
                  <Wallet className="w-4 h-4 mr-2" />
                  PayPal
                </Label>
              </div>
            </RadioGroup>
          </div>
        
          {paymentMethod === 'card' && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>Card Type</Label>
                <RadioGroup 
                  value={cardType} 
                  onValueChange={(v) => setCardType(v as 'credit' | 'debit')} 
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="credit" id="credit" />
                    <Label htmlFor="credit" className="cursor-pointer">Credit Card</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="debit" id="debit" />
                    <Label htmlFor="debit" className="cursor-pointer">Debit Card</Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input 
                  id="cardNumber" 
                  placeholder="0000 0000 0000 0000" 
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="cardHolder">Card Holder</Label>
                <Input 
                  id="cardHolder" 
                  placeholder="John Doe" 
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input 
                    id="expiryDate" 
                    placeholder="MM/YY" 
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvv">CVV</Label>
                  <Input 
                    id="cvv" 
                    placeholder="123" 
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          )}
          
          {paymentMethod === 'upi' && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>UPI Provider</Label>
                <RadioGroup 
                  value={upiProvider} 
                  onValueChange={(v) => setUpiProvider(v as 'phonepe' | 'cred')} 
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div className="flex items-center space-x-2 border p-3 rounded-md">
                    <RadioGroupItem value="phonepe" id="phonepe" />
                    <Label htmlFor="phonepe" className="flex items-center cursor-pointer">
                      <Phone className="w-4 h-4 mr-2" />
                      PhonePe UPI
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border p-3 rounded-md">
                    <RadioGroupItem value="cred" id="cred" />
                    <Label htmlFor="cred" className="flex items-center cursor-pointer">
                      <Shield className="w-4 h-4 mr-2" />
                      Cred UPI
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="upiId">UPI ID</Label>
                <Input 
                  id="upiId" 
                  placeholder="example@ybl" 
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  required
                />
              </div>
              
              <div className="bg-blue-50 p-4 rounded-md text-center">
                <p className="text-sm">A payment request will be sent to your UPI app.</p>
              </div>
            </div>
          )}
          
          {paymentMethod === 'paypal' && (
            <div className="bg-blue-50 p-4 rounded-md text-center">
              <p className="text-sm">You'll be redirected to PayPal to complete your payment.</p>
            </div>
          )}
          
          <div className="text-xs text-muted-foreground flex items-center mt-4">
            <Shield className="w-3 h-3 mr-1" />
            Your payment information is secure and encrypted
          </div>
          
          <div className="pt-2 flex flex-col space-y-2">
            <Button type="submit" disabled={isProcessing} className="w-full">
              {isProcessing ? 'Processing...' : 'Complete Purchase'}
            </Button>
            <Button type="button" variant="outline" onClick={onBack} className="w-full">
              Go Back
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default CheckoutForm;
