import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Please enter a valid email").refine((email) => {
    const domain = email.split('@')[1];
    return domain?.includes('iit') || domain?.includes('iim');
  }, "Must be from an IIT or IIM domain"),
  institution: z.string().min(1, "Institution is required"),
  program: z.string().min(1, "Program is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  agreeToTerms: z.boolean(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
}).refine((data) => data.agreeToTerms === true, {
  message: "You must agree to the terms",
  path: ["agreeToTerms"],
});

type RegisterForm = z.infer<typeof registerSchema>;

import { type Screen } from "@/App";

interface RegisterPageProps {
  onNavigate: (screen: Screen) => void;
}

export default function RegisterPage({ onNavigate }: RegisterPageProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      institution: "",
      program: "",
      password: "",
      confirmPassword: "",
      agreeToTerms: false,
    },
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      const { confirmPassword, agreeToTerms, ...registerData } = data;
      
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerData),
      });

      const result = await response.json();

      if (response.ok) {
        // Store email for verification
        sessionStorage.setItem('registrationEmail', data.email);
        onNavigate('verification');
        toast({
          title: "Registration successful!",
          description: "Please check your email for the verification code.",
        });
      } else {
        toast({
          title: "Registration failed",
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

  const institutions = [
    "IIT Delhi",
    "IIT Bombay", 
    "IIT Kanpur",
    "IIT Kharagpur",
    "IIT Madras",
    "IIT Roorkee",
    "IIT Guwahati",
    "IIT Hyderabad",
    "IIM Ahmedabad",
    "IIM Bangalore",
    "IIM Calcutta",
    "IIM Lucknow",
    "IIM Kozhikode",
    "IIM Indore",
  ];

  const programs = [
    "B.Tech",
    "M.Tech", 
    "PhD",
    "MBA",
    "PGDM",
    "M.Sc",
    "Integrated M.Tech",
  ];

  return (
    <div className="min-h-screen bg-white p-6 pt-16">
      {/* Header */}
      <div className="flex items-center mb-8">
        <Button 
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('auth')}
          className="p-2 -ml-2"
        >
          <ArrowLeft className="w-6 h-6 text-gray-900" />
        </Button>
        <h2 className="text-xl font-semibold ml-4">Create Account</h2>
      </div>

      {/* Registration Form */}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Personal Info */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="fullName" className="block text-sm font-medium text-gray-900 mb-2">
              Full Name
            </Label>
            <Input
              id="fullName"
              placeholder="Enter your full name"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition-colors"
              {...form.register("fullName")}
            />
            {form.formState.errors.fullName && (
              <p className="text-xs text-red-500 mt-1">{form.formState.errors.fullName.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
              Official Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="your.name@iitb.ac.in"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition-colors"
              {...form.register("email")}
            />
            {form.formState.errors.email && (
              <p className="text-xs text-red-500 mt-1">{form.formState.errors.email.message}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">We'll send a verification code to this email</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="block text-sm font-medium text-gray-900 mb-2">Institution</Label>
              <Select onValueChange={(value) => form.setValue("institution", value)}>
                <SelectTrigger className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary">
                  <SelectValue placeholder="Select Institution" />
                </SelectTrigger>
                <SelectContent>
                  {institutions.map((institution) => (
                    <SelectItem key={institution} value={institution}>
                      {institution}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.institution && (
                <p className="text-xs text-red-500 mt-1">{form.formState.errors.institution.message}</p>
              )}
            </div>
            
            <div>
              <Label className="block text-sm font-medium text-gray-900 mb-2">Program</Label>
              <Select onValueChange={(value) => form.setValue("program", value)}>
                <SelectTrigger className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary">
                  <SelectValue placeholder="Select Program" />
                </SelectTrigger>
                <SelectContent>
                  {programs.map((program) => (
                    <SelectItem key={program} value={program}>
                      {program}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.program && (
                <p className="text-xs text-red-500 mt-1">{form.formState.errors.program.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="password" className="block text-sm font-medium text-gray-900 mb-2">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="Create a strong password"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition-colors"
              {...form.register("password")}
            />
            {form.formState.errors.password && (
              <p className="text-xs text-red-500 mt-1">{form.formState.errors.password.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-900 mb-2">
              Confirm Password
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition-colors"
              {...form.register("confirmPassword")}
            />
            {form.formState.errors.confirmPassword && (
              <p className="text-xs text-red-500 mt-1">{form.formState.errors.confirmPassword.message}</p>
            )}
          </div>
        </div>

        {/* Terms & Privacy */}
        <div className="flex items-start space-x-3">
          <Checkbox
            id="terms"
            checked={form.watch("agreeToTerms")}
            onCheckedChange={(checked) => form.setValue("agreeToTerms", checked as boolean)}
            className="mt-1.5"
          />
          <Label htmlFor="terms" className="text-sm text-gray-500">
            I agree to the{" "}
            <a href="#" className="text-secondary hover:underline">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="text-secondary hover:underline">
              Privacy Policy
            </a>
          </Label>
        </div>
        {form.formState.errors.agreeToTerms && (
          <p className="text-xs text-red-500">{form.formState.errors.agreeToTerms.message}</p>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-opacity-90 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
        >
          {isLoading ? "Creating Account..." : "Create Account"}
        </Button>

        <p className="text-center text-sm text-gray-500">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="text-secondary hover:underline"
          >
            Sign In
          </button>
        </p>
      </form>
    </div>
  );
}
