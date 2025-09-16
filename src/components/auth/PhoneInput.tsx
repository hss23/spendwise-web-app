
import React, { useState } from "react";
import { Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface PhoneInputProps {
  onSubmit: (phoneNumber: string) => void;
  isLoading: boolean;
}

const PhoneInput: React.FC<PhoneInputProps> = ({ onSubmit, isLoading }) => {
  const [phoneNumber, setPhoneNumber] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!phoneNumber.trim()) {
      toast.error("Please enter your phone number");
      return;
    }

    // Validate phone number format (simple regex for international format)
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phoneNumber)) {
      toast.error("Please enter a valid phone number");
      return;
    }

    onSubmit(phoneNumber);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="phone">Mobile Number</Label>
        <div className="relative">
          <div className="absolute left-3 top-3 text-muted-foreground">
            <Phone className="h-4 w-4" />
          </div>
          <Input
            id="phone"
            type="tel"
            placeholder="+1234567890"
            className="pl-10"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            autoComplete="tel"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Enter your phone number in international format, e.g., +1234567890
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Sending code..." : "Send verification code"}
      </Button>
    </form>
  );
};

export default PhoneInput;
