
import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { BadgeDollarSignIcon, Loader2, PieChart, ShieldCheck, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { BASE_URL } from "@/lib/apiClient";
import GoogleIcon from "@/components/icons/GoogleIcon";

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

// Google sign-in is fully built (see auth.controller.ts's /auth/google
// routes) but hidden until real Google Cloud OAuth credentials are
// configured in production - flip to true once GOOGLE_CLIENT_ID/SECRET are
// set on the backend. Nothing else needs to change.
const GOOGLE_AUTH_ENABLED = false;

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, register: registerAccount } = useAuth();
  const [searchParams] = useSearchParams();

  // ?redirect= lets an invite link bring the user back to the group they were
  // joining once they authenticate; ?mode=signup lets the landing page's
  // "Sign Up" CTA open this screen already on the register tab.
  const redirectTo = searchParams.get("redirect");
  const [mode, setMode] = useState<"signIn" | "signUp">(
    searchParams.get("mode") === "signup" ? "signUp" : "signIn",
  );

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
        // New accounts still pick a currency and security option, unless an
        // invite link asked to send them somewhere specific.
        navigate(redirectTo || "/currency-selection");
      } else {
        await login(values.email, values.password);
        navigate(redirectTo || "/dashboard");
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
    // Mobile/tablet: single centered card, unchanged. From `lg` up: a two-pane
    // layout - a branded panel earns its keep on a wide screen where a lone
    // centered card would otherwise float in empty space.
    <div className="min-h-screen bg-spendwise-offWhite lg:grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-spendwise-blue to-spendwise-darkBlue text-white p-12 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-15%] right-[-10%] w-96 h-96 rounded-full bg-white/5" />
          <div className="absolute bottom-[-20%] left-[-10%] w-80 h-80 rounded-full bg-white/5" />
        </div>

        <div className="relative z-10 flex items-center gap-2">
          <div className="rounded-lg bg-white/15 p-2">
            <BadgeDollarSignIcon className="h-6 w-6" />
          </div>
          <span className="text-lg font-semibold">SpendWise</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-bold mb-4 leading-tight">
            Take control of your money, one expense at a time.
          </h2>
          <p className="text-white/80 mb-10">
            Track spending, set budgets, and hit your savings goals - all in one place.
          </p>

          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-white/15 p-2 mt-0.5">
                <PieChart className="h-4 w-4" />
              </div>
              <div>
                <p className="font-medium">See where it goes</p>
                <p className="text-sm text-white/70">Automatic category breakdowns for every expense</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-white/15 p-2 mt-0.5">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <p className="font-medium">Stay on budget</p>
                <p className="text-sm text-white/70">Real-time alerts before you overspend</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-white/15 p-2 mt-0.5">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="font-medium">Your data, secured</p>
                <p className="text-sm text-white/70">Private by default, accessible only to you</p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/50">© {new Date().getFullYear()} SpendWise</p>
      </div>

      <div className="flex flex-col justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-lg border shadow-sm p-6 max-w-md w-full mx-auto lg:border-0 lg:shadow-none lg:p-0"
        >
          <div className="text-center mb-6 lg:text-left">
            <div className="rounded-full bg-primary/20 p-4 mx-auto lg:mx-0 w-16 h-16 flex items-center justify-center mb-4 lg:hidden">
              <BadgeDollarSignIcon className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold mb-2">
              {isSignUp ? "Create your account" : "Welcome back"}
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

          {GOOGLE_AUTH_ENABLED && (
            <>
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-card lg:bg-spendwise-offWhite px-2 text-xs text-muted-foreground">
                    or
                  </span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  // A full browser navigation, not fetch(): the OAuth handshake is
                  // a chain of cross-origin redirects the browser itself must follow.
                  window.location.href = `${BASE_URL}/auth/google`;
                }}
              >
                <GoogleIcon className="h-4 w-4 mr-2" />
                Continue with Google
              </Button>
            </>
          )}

          <div className="mt-4 text-center lg:text-left">
            <Button variant="link" size="sm" onClick={switchMode} className="text-sm px-0">
              {isSignUp ? "Already have an account? Sign in" : "New here? Create an account"}
            </Button>
          </div>

          <p className="text-xs text-center lg:text-left text-muted-foreground mt-4">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
