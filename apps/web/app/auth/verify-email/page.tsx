"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, ArrowRight, RotateCcw } from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import Cookies from "js-cookie";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { login } = useAuthStore();

  const [status, setStatus] = useState<"verifying" | "success" | "expired" | "error">("verifying");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setErrorMessage("Missing or invalid verification token.");
      return;
    }

    let isMounted = true;
    async function verify() {
      try {
        const res = await api.post("/auth/verify-email", { token });
        if (!isMounted) return;

        setStatus("success");
        if (res.data?.accessToken && res.data?.user) {
          Cookies.set("user_access_token", res.data.accessToken, { expires: 14 });
          login(
            "email",
            res.data.user.email,
            {
              id: res.data.user.id,
              firstName: res.data.user.firstName || "Customer",
              lastName: res.data.user.lastName || "",
              role: res.data.user.role,
            }
          );
        }
      } catch (err: any) {
        if (!isMounted) return;
        const msg = err.response?.data?.message || err.message;
        if (msg && msg.toLowerCase().includes("expired")) {
          setStatus("expired");
        } else {
          setStatus("error");
        }
        setErrorMessage(msg || "Could not verify email token.");
      }
    }

    verify();
    return () => {
      isMounted = false;
    };
  }, [token, login]);

  return (
    <div className="w-full max-w-md bg-card rounded-3xl border border-border shadow-xl p-8 text-center space-y-6">
      {status === "verifying" && (
        <div className="space-y-4">
          <div className="w-14 h-14 border-3 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
          <h1 className="text-xl font-bold text-foreground">Verifying your email...</h1>
          <p className="text-xs text-muted-foreground">Please wait while we confirm your account security.</p>
        </div>
      )}

      {status === "success" && (
        <div className="space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Email Verified!</h1>
          <p className="text-xs text-muted-foreground">
            Your account is now activated. You have full access to order genuine accessories and track repairs.
          </p>
          <div className="pt-2">
            <Link
              href="/shop"
              className="w-full py-3 rounded-xl bg-accent text-accent-foreground font-bold text-xs hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
            >
              Continue to Shop
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {(status === "expired" || status === "error") && (
        <div className="space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {status === "expired" ? "Link Expired" : "Verification Failed"}
          </h1>
          <p className="text-xs text-muted-foreground">{errorMessage}</p>
          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              href="/auth/login"
              className="w-full py-3 rounded-xl bg-accent text-accent-foreground font-bold text-xs hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
            >
              Back to Login
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-20 bg-background">
      <Suspense fallback={<div className="w-full max-w-md h-96 bg-card rounded-3xl animate-pulse" />}>
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}
