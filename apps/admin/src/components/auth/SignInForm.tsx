"use client";

import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { ChevronLeftIcon } from "@/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { api } from "@/lib/api";
import Cookies from "js-cookie";

export default function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@chandmobileexpert.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/auth/admin/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const { accessToken, access_token, user } = response.data;
      const token = accessToken || access_token;
      Cookies.set("admin_access_token", token, { expires: 7 });
      Cookies.set("admin_user", JSON.stringify(user), { expires: 7 });
      router.push("/");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to authenticate. Please check your admin credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full max-w-lg mx-auto">
      <div className="w-full sm:pt-12 mx-auto mb-8">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-medium text-gray-500 transition-colors hover:text-brand-500 dark:text-gray-400 dark:hover:text-brand-400"
        >
          <ChevronLeftIcon />
          <span className="ml-1">Back to dashboard</span>
        </Link>
      </div>

      <div className="flex flex-col justify-center flex-1 w-full mx-auto">
        <div className="mb-8">
          <h1 className="mb-2 font-bold text-gray-900 text-3xl dark:text-white sm:text-4xl tracking-tight">
            Admin Portal
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            Enter your administrative credentials to manage store operations, orders, and payments.
          </p>
        </div>

        {error && (
          <div className="mb-6 text-sm font-medium text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 p-4 rounded-xl border border-red-100 dark:border-red-900/50">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-5">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Admin Email <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="admin@chandmobileexpert.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Password <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pr-11 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xs font-medium"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-2 bg-brand-500 hover:bg-brand-400 text-[#0A0A0A] font-bold rounded-xl shadow-md transition-all disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in to Dashboard"}
          </Button>

          <div className="pt-2 text-center">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Authorized personnel only. All access events are logged and audited.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
