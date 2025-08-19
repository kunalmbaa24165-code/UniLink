import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

import { type User } from "@shared/schema";
import { type Screen } from "@/App";

interface VerificationPageProps {
  onNavigate: (screen: Screen) => void;
  onUserLogin: (user: User) => void;
}

export default function VerificationPage({ onNavigate, onUserLogin }: VerificationPageProps) {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const storedEmail = sessionStorage.getItem('registrationEmail');
    if (storedEmail) {
      setEmail(storedEmail);
    }
    // Focus first input
    inputRefs.current[0]?.focus();
  }, []);

  const handleInputChange = (index: number, value: string) => {
    if (value.length > 1) return; // Only allow single character
    
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const verificationCode = code.join('');
    
    if (verificationCode.length !== 6) {
      toast({
        title: "Invalid code",
        description: "Please enter all 6 digits",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          code: verificationCode,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        sessionStorage.removeItem('registrationEmail');
        onUserLogin(result.user);
        onNavigate('discovery');
        toast({
          title: "Email verified!",
          description: "Welcome to CampusConnect!",
        });
      } else {
        toast({
          title: "Verification failed",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    // TODO: Implement resend functionality
    toast({
      title: "Code resent",
      description: "A new verification code has been sent to your email.",
    });
  };

  return (
    <div className="min-h-screen bg-white p-6 pt-16">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-secondary bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Mail className="w-10 h-10 text-secondary" />
        </div>
        <h2 className="text-2xl font-semibold mb-2">Check Your Email</h2>
        <p className="text-gray-500">We've sent a verification code to</p>
        <p className="font-medium text-primary">{email}</p>
      </div>

      {/* OTP Input */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-900 mb-4 text-center">
          Enter 6-digit code
        </label>
        <div className="flex justify-center space-x-3">
          {code.map((digit, index) => (
            <Input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleInputChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-12 h-12 text-center text-lg font-semibold border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
            />
          ))}
        </div>
      </div>

      {/* Verify Button */}
      <Button
        onClick={handleVerify}
        disabled={isLoading}
        className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-opacity-90 transition-all mb-6"
      >
        {isLoading ? "Verifying..." : "Verify Email"}
      </Button>

      {/* Resend Link */}
      <div className="text-center">
        <p className="text-sm text-gray-500 mb-2">Didn't receive the code?</p>
        <button
          onClick={handleResendCode}
          className="text-secondary hover:underline font-medium"
        >
          Resend Code
        </button>
      </div>
    </div>
  );
}
