"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/Logo";
import {
  ArrowLeft,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import { signInWithPopup, GoogleAuthProvider, AuthError } from "firebase/auth";
import { api } from "@/lib/api";
import Cookies from "js-cookie";
import { useAuthStore } from "@/store/authStore";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/shop";
  const { login } = useAuthStore();

  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      setAuthError("All fields are required.");
      return;
    }

    if (password.length < 8) {
      setAuthError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }

    if (!agreeTerms) {
      setAuthError("Please agree to the Store Terms and Privacy Policy.");
      return;
    }

    setIsLoading(true);
    setAuthError(null);

    try {
      await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      router.push(`/auth/verify-email-sent?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch (err: any) {
      setAuthError(
        err.response?.data?.message || err.message || "Failed to create account. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();

      const res = await api.post("/auth/google", { idToken });
      const { accessToken, user } = res.data;

      if (accessToken) {
        Cookies.set("user_access_token", accessToken, { expires: 14 });
      }

      login("google", user.email || result.user.email || "", {
        id: user.id,
        firstName: user.firstName || result.user.displayName?.split(" ")[0] || "Customer",
        lastName: user.lastName || "",
        profilePicture: result.user.photoURL || undefined,
        role: user.role,
      });

      router.push(redirectUrl);
    } catch (err: any) {
      const authErr = err as AuthError;
      if (authErr?.code === "auth/popup-closed-by-user") {
        setAuthError("Google sign-in popup was closed before completing.");
      } else if (authErr?.code === "auth/unauthorized-domain") {
        setAuthError("Domain not authorized in Firebase Console.");
      } else {
        setAuthError(
          err.response?.data?.message ||
            err.message ||
            "Google sign-in could not be completed. Please try again."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen py-10 sm:py-16 overflow-y-auto flex items-center justify-center px-4 sm:px-6 relative bg-background select-none">
      {/* Top-Left Floating Back to Home Button */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-8 z-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card/85 dark:bg-white/[0.04] border border-border/80 dark:border-white/[0.09] text-xs font-semibold text-muted-foreground hover:text-foreground transition-all shadow-xs backdrop-blur-md hover:border-accent/40"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* Subtle ambient lighting */}
      <div className="hidden dark:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-accent/[0.05] rounded-full blur-[140px] pointer-events-none" />

      {/* ── Main Dual-Column Card (Equal 50% / 50% Split) ── */}
      <div className="w-full max-w-5xl lg:max-w-[980px] min-h-[640px] h-auto lg:h-[640px] bg-card dark:bg-[#0f1117] rounded-3xl shadow-[0_16px_50px_rgba(0,0,0,0.08)] dark:shadow-[0_24px_70px_rgba(0,0,0,0.65)] border border-border/80 dark:border-white/[0.09] overflow-hidden flex flex-col lg:flex-row relative z-10 my-auto">
        {/* ── LEFT COLUMN (50%): Big Logo + Subtle Tagline (Yellow BG Image) ── */}
        <div className="w-full lg:w-1/2 min-h-[220px] lg:h-full p-6 sm:p-8 lg:p-12 flex flex-col items-center justify-center text-center border-b lg:border-b-0 lg:border-r border-border/70 dark:border-white/[0.08] relative overflow-hidden shrink-0">
          <div
            className="absolute inset-0 bg-cover bg-center scale-105 pointer-events-none transition-all duration-300 brightness-100 dark:brightness-[0.55] contrast-[1.05]"
            style={{ backgroundImage: "url(/images/bg-yellow.jpg)" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/60 to-white/80 dark:hidden backdrop-blur-[1px] pointer-events-none" />
          <div className="absolute inset-0 hidden dark:block bg-gradient-to-b from-[#0f1117]/80 via-[#0f1117]/65 to-[#0f1117]/85 backdrop-blur-[1px] pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center justify-center max-w-[280px]">
            <Link
              href="/"
              className="inline-block transition-transform duration-200 hover:scale-105 mb-5"
            >
              <Logo className="h-24 w-24 sm:h-28 sm:w-28 drop-shadow-md" size={224} priority />
            </Link>

            {/* Subtle Minimalist Line */}
            <div className="w-10 h-0.5 bg-accent/80 rounded-full mb-3 shadow-[0_0_8px_rgba(252,197,12,0.45)]" />

            {/* Tagline */}
            <p className="text-xs sm:text-[13px] font-semibold text-foreground/90 leading-snug">
              Certified Smartphone Repair &amp; Premium Accessories Lab
            </p>
            <p className="text-[11px] text-muted-foreground mt-1.5 font-medium tracking-wide">
              Precision Diagnostics • Genuine Spares
            </p>
          </div>
        </div>

        {/* ── RIGHT COLUMN (50%): Clean Registration Form Without Toggle Switcher ── */}
        <div className="w-full lg:w-1/2 min-h-[440px] lg:h-full p-6 sm:p-9 lg:p-12 flex flex-col justify-between relative overflow-y-auto">
          {/* Header */}
          <div>
            <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-foreground">
              Create Account
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 font-medium">
              Enter your details to register as a customer.
            </p>
          </div>

          {/* Form Area */}
          <div className="my-auto py-3 flex flex-col justify-center">
            {authError && (
              <div className="mb-3.5 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold flex items-start gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-tight">{authError}</span>
              </div>
            )}

            {/* Google Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="group relative w-full h-11 rounded-xl border border-border/80 dark:border-white/[0.1] bg-card hover:bg-muted/40 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] flex items-center justify-center gap-3 font-semibold text-foreground text-xs sm:text-sm transition-all duration-150 disabled:opacity-50 cursor-pointer shadow-xs hover:border-foreground/20 hover:shadow-sm"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-accent" />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="w-4.5 h-4.5 shrink-0 transition-transform group-hover:scale-105"
                  aria-hidden="true"
                >
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
              )}
              <span>Sign up with Google</span>
            </button>

            {/* Divider */}
            <div className="relative flex items-center justify-center my-3.5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border/80 dark:border-white/[0.08]" />
              </div>
              <span className="relative px-3 bg-card dark:bg-[#0f1117] text-[11px] font-bold uppercase tracking-wider text-muted-foreground/75">
                or with email
              </span>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-foreground/90 mb-1 pl-0.5">
                  Full Name *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Aman Verma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-foreground/[0.02] dark:bg-white/[0.03] border border-border/80 dark:border-white/[0.09] text-foreground text-xs sm:text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all placeholder:text-muted-foreground/60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground/90 mb-1 pl-0.5">
                  Email Address *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-foreground/[0.02] dark:bg-white/[0.03] border border-border/80 dark:border-white/[0.09] text-foreground text-xs sm:text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all placeholder:text-muted-foreground/60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground/90 mb-1 pl-0.5">
                  Password (Min. 8 characters) *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-foreground/[0.02] dark:bg-white/[0.03] border border-border/80 dark:border-white/[0.09] text-foreground text-xs sm:text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all placeholder:text-muted-foreground/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground/90 mb-1 pl-0.5">
                  Confirm Password *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-foreground/[0.02] dark:bg-white/[0.03] border border-border/80 dark:border-white/[0.09] text-foreground text-xs sm:text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all placeholder:text-muted-foreground/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                    aria-label="Toggle password visibility"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1 pl-0.5">
                <input
                  type="checkbox"
                  id="agreeTerms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 rounded border-border text-accent focus:ring-accent cursor-pointer"
                />
                <label htmlFor="agreeTerms" className="text-xs text-muted-foreground select-none cursor-pointer">
                  I agree to the Store Terms and Privacy Policy
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="group w-full h-11 mt-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-accent dark:hover:bg-[#bbf055] dark:text-slate-950 font-bold text-sm shadow-md hover:shadow-lg hover:scale-[1.008] active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-accent dark:text-slate-950" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Bottom */}
          <div className="pt-2 text-center text-xs text-muted-foreground font-medium">
            Already have an account?{" "}
            <Link
              href={`/auth/login${redirectUrl !== "/shop" ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`}
              className="text-foreground dark:text-accent font-bold hover:underline"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen flex items-center justify-center bg-background">
          <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
