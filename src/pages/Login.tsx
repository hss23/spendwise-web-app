
import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { BadgeDollarSignIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";

const signInSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// The backend requires firstName/lastName on POST /auth/register.
const signUpSchema = signInSchema.extend({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
});

type SignUpValues = z.infer<typeof signUpSchema>;

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, register: registerAccount } = useAuth();
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");

  const isSignUp = mode === "signUp";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<SignUpValues>({
    resolver: zodResolver(isSignUp ? signUpSchema : signInSchema) as never,
  });

  const onSubmit = async (values: SignUpValues) => {
    try {
      if (isSignUp) {
        await registerAccount({
          email: values.email,
          password: values.password,
          firstName: values.firstName,
          lastName: values.lastName,
        });
        // New accounts still pick a currency and security option.
        navigate("/currency-selection");
      } else {
        await login(values.email, values.password);
        navigate("/dashboard");
      }
    } catch {
      // AuthService already surfaced the reason via a toast.
    }
  };

  const switchMode = () => {
    setMode(isSignUp ? "signIn" : "signUp");
    reset();
  };

  return (
    <div className="min-h-screen bg-spendwise-offWhite flex flex-col justify-center p-6">
      <div className="max-w-md w-full mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-lg border shadow-sm p-6"
        >
          <div className="text-center mb-6">
            <div className="rounded-full bg-primary/20 p-4 mx-auto w-16 h-16 flex items-center justify-center mb-4">
              <BadgeDollarSignIcon className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold mb-2">
              {isSignUp ? "Create your account" : "Welcome to SpendWise"}
            </h1>
            <p className="text-muted-foreground">
              {isSignUp
                ? "Start tracking your spending in a minute"
                : "Sign in to your personal finance companion"}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
            {isSignUp && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="firstName">First name</Label>
                  <Input id="firstName" autoComplete="given-name" {...register("firstName")} />
                  {errors.firstName && (
                    <p className="text-xs text-destructive">{errors.firstName.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lastName">Last name</Label>
                  <Input id="lastName" autoComplete="family-name" {...register("lastName")} />
                  {errors.lastName && (
                    <p className="text-xs text-destructive">{errors.lastName.message}</p>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                {...register("email")}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete={isSignUp ? "new-password" : "current-password"}
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {isSignUp ? "Create account" : "Sign in"}
            </Button>
          </form>

          <div className="mt-4 text-center">
            <Button variant="link" size="sm" onClick={switchMode} className="text-sm">
              {isSignUp ? "Already have an account? Sign in" : "New here? Create an account"}
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground mt-4">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
