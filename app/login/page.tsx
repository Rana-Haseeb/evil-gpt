"use client";

import { createAuthClient } from "@/lib/db/auth-browser";
import { Skull } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  useEffect(() => {
    if (searchParams.get("error")) {
      toast.error("Authentication failed. Please try again.");
    }
  }, [searchParams]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!email.trim() || !password.trim() || loading) return;
      setLoading(true);

      const supabase = createAuthClient();

      try {
        if (isSignUp) {
          const { error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
          });
          if (error) throw error;
          toast.success("Check your email for the confirmation link!", {
            duration: 5000,
          });
        } else {
          const { error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          if (error) throw error;
          router.push("/");
          router.refresh();
        }
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Authentication failed",
        );
      } finally {
        setLoading(false);
      }
    },
    [email, password, loading, isSignUp, router],
  );

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[#212121] p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-14 w-14 rounded-xl bg-linear-to-br from-red-600 to-red-800 flex items-center justify-center mb-4">
            <Skull className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">EvilGPT</h1>
          <p className="text-sm text-[#8e8e8e] mt-1">
            {isSignUp ? "Create your account" : "Sign in to continue"}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#a0a0a0] mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="w-full rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 py-2.5 text-sm text-white placeholder-[#6a6a6a] outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#a0a0a0] mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              className="w-full rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 py-2.5 text-sm text-white placeholder-[#6a6a6a] outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-red-700 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2.5 text-sm font-medium text-white transition-colors"
          >
            {loading
              ? "Please wait..."
              : isSignUp
                ? "Create Account"
                : "Sign In"}
          </button>
        </form>

        {/* Toggle */}
        <p className="mt-6 text-center text-sm text-[#8e8e8e]">
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-red-500 hover:text-red-400 font-medium transition-colors"
          >
            {isSignUp ? "Sign In" : "Sign Up"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center bg-[#212121]">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#4a4a4a] border-t-white" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
