"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Mail, ArrowRight, RotateCcw, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";

function VerifyEmailSentContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "your email";
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const handleResend = async () => {
    if (cooldown > 0) return;
    setResending(true);
    setMessage(null);

    try {
      await api.post("/auth/resend-verification", { email });
      setMessage("A fresh verification link has been dispatched to your email!");
      setCooldown(60);

      const timer = setInterval(() => {
        setCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch {
      setMessage("Could not resend email. Please wait a moment and try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-card rounded-3xl border border-border shadow-xl p-8 text-center space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-accent/15 border border-accent/30 text-accent flex items-center justify-center mx-auto">
        <Mail className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Check Your Inbox</h1>
        <p className="text-xs text-muted-foreground leading-relaxed">
          We&apos;ve sent an activation link to:
        </p>
        <p className="text-sm font-bold text-foreground bg-surface py-1.5 px-3 rounded-lg border border-border inline-block break-all">
          {email}
        </p>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed">
        Click the link inside to verify your account and unlock your shopping dashboard.
      </p>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2 justify-center">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div className="pt-2 flex flex-col gap-3">
        <button
          onClick={handleResend}
          disabled={cooldown > 0 || resending}
          className="w-full py-2.5 rounded-xl border border-border bg-surface text-foreground font-semibold text-xs hover:bg-muted transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {cooldown > 0 ? `Resend link in ${cooldown}s` : resending ? "Sending..." : "Resend Verification Link"}
        </button>

        <Link
          href="/auth/login"
          className="w-full py-2.5 rounded-xl bg-accent text-accent-foreground font-bold text-xs hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
        >
          Back to Login
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailSentPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-20 bg-background">
      <Suspense fallback={<div className="w-full max-w-md h-96 bg-card rounded-3xl animate-pulse" />}>
        <VerifyEmailSentContent />
      </Suspense>
    </div>
  );
}
