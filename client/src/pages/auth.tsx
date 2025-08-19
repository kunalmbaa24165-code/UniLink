import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Mail, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

import { type User } from "@shared/schema";
import { type Screen } from "@/App";

interface AuthPageProps {
  onNavigate: (screen: Screen) => void;
  onUserLogin: (user: User) => void;
}

export default function AuthPage({ onNavigate, onUserLogin }: AuthPageProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        onUserLogin(result.user);
        onNavigate('discovery');
        toast({
          title: "Welcome back!",
          description: "You've successfully logged in.",
        });
      } else {
        toast({
          title: "Login failed",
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

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <div className="gradient-bg text-white px-6 pt-16 pb-8 flex-1 flex flex-col justify-center">
        {/* Campus Connect Logo */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4 animate-float">
            <Shield className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">CampusConnect</h1>
          <p className="text-lg opacity-90">For IIT & IIM Students</p>
        </div>

        {/* Welcome Text */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-semibold mb-3">
            Find your perfect match within the prestigious IIT & IIM community
          </h2>
          <p className="text-sm opacity-80">Verified students, authentic connections</p>
        </div>
      </div>

      {/* Login Form */}
      <div className="bg-white px-6 py-8 rounded-t-3xl -mt-6 relative z-10">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Email Input */}
          <div>
            <Label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
              Official Email
            </Label>
            <div className="relative">
              <Input
                id="email"
                type="email"
                placeholder="your.name@iitd.ac.in"
                className="w-full px-4 py-3 pr-12 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition-colors"
                {...form.register("email")}
              />
              <Mail className="absolute right-3 top-3 w-6 h-6 text-secondary" />
            </div>
            {form.formState.errors.email && (
              <p className="text-xs text-red-500 mt-1">{form.formState.errors.email.message}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">Must be from IIT or IIM official domain</p>
          </div>

          {/* Password Input */}
          <div>
            <Label htmlFor="password" className="block text-sm font-medium text-gray-900 mb-2">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="w-full px-4 py-3 pr-12 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition-colors"
                {...form.register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-500"
              >
                {showPassword ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
              </button>
            </div>
            {form.formState.errors.password && (
              <p className="text-xs text-red-500 mt-1">{form.formState.errors.password.message}</p>
            )}
          </div>

          {/* Sign In Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-opacity-90 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </Button>

          {/* Divider */}
          <div className="flex items-center my-6">
            <div className="flex-1 border-t border-gray-200"></div>
            <span className="px-4 text-sm text-gray-500">or</span>
            <div className="flex-1 border-t border-gray-200"></div>
          </div>

          {/* Register Button */}
          <Button
            type="button"
            variant="outline"
            onClick={() => onNavigate('register')}
            className="w-full border-2 border-primary text-primary py-3 rounded-xl font-semibold hover:bg-primary hover:text-white transition-all"
          >
            Create New Account
          </Button>

          {/* Forgot Password */}
          <p className="text-center text-sm text-gray-500">
            <a href="#" className="text-secondary hover:underline">
              Forgot your password?
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
