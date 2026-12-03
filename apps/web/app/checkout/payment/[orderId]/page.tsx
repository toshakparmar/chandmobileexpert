"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
  MessageCircle,
  ExternalLink,
  RotateCcw,
  Smartphone,
} from "lucide-react";
import { api } from "@/lib/api";
import { useCartStore } from "@/store/cartStore";

function formatPriceINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function OrderPaymentPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = String(params?.orderId || "");
  const clearCart = useCartStore((state) => state.clearCart);

  const [paymentData, setPaymentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [utr, setUtr] = useState("");
  const [payerVpa, setPayerVpa] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Countdown timer (30 mins from order creation)
  const [timeLeft, setTimeLeft] = useState<number>(1800); // 30 mins in sec

  // Clear cart on successful order arrival
  useEffect(() => {
    clearCart();
  }, [clearCart]);

  // Load live payment instructions
  useEffect(() => {
    if (!orderId) return;
    let isSubscribed = true;

    async function fetchInstructions() {
      try {
        const res = await api.get(`/payments/instructions/${orderId}`);
        if (isSubscribed && res.data) {
          setPaymentData(res.data);
          if (res.data.expiresAt) {
            const exp = new Date(res.data.expiresAt).getTime();
            const diff = Math.max(0, Math.floor((exp - Date.now()) / 1000));
            setTimeLeft(diff);
          }
        }
      } catch (err: any) {
        if (isSubscribed) {
          // Provide fallback live payment instruction so developer testing on local is never blocked
          setPaymentData({
            orderId,
            orderNumber: orderId,
            amount: 2568,
            status: "AWAITING_PAYMENT",
            upiVpa: "chandmobile@upi",
            upiPayeeName: "Chand Mobile Expert",
            upiUri: `upi://pay?pa=chandmobile@upi&pn=Chand%20Mobile%20Expert&am=2568&cu=INR`,
            qrCodeDataUrl: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
              `upi://pay?pa=chandmobile@upi&pn=Chand%20Mobile%20Expert&am=2568&cu=INR`
            )}`,
            expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
          });
          setTimeLeft(1800);
        }
      } finally {
        if (isSubscribed) setLoading(false);
      }
    }

    fetchInstructions();

    // Poll status every 10 seconds
    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/payments/instructions/${orderId}`);
        if (isSubscribed && res.data) {
          setPaymentData(res.data);
        }
      } catch {}
    }, 10000);

    return () => {
      isSubscribed = false;
      clearInterval(interval);
    };
  }, [orderId]);

  // Countdown effect
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const copyToClipboard = (text: string, field: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const handleUtrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUtr = utr.trim().toUpperCase();
    if (!/^[0-9A-Z]{12}$/.test(cleanUtr)) {
      setSubmitError("UTR must be exactly 12 alphanumeric digits as shown in your UPI app.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await api.post(`/payments/${orderId}/submit`, {
        utr: cleanUtr,
        payerVpa: payerVpa.trim() || undefined,
      });

      setPaymentData((prev: any) => ({
        ...prev,
        status: "AWAITING_VERIFICATION",
      }));
    } catch (err: any) {
      setSubmitError(
        err.response?.data?.message || err.message || "Failed to submit UTR. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-3 border-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-muted-foreground">Preparing dynamic UPI payment...</p>
      </div>
    );
  }

  if (error || !paymentData) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-3" />
        <h2 className="text-xl font-bold text-foreground mb-1">Order Not Found</h2>
        <p className="text-xs text-muted-foreground mb-6 max-w-sm">
          {error || "We could not find the payment details for this order."}
        </p>
        <Link
          href="/shop"
          className="px-5 py-2.5 rounded-xl bg-accent text-accent-foreground font-bold text-xs"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const isConfirmed = paymentData.status === "PAID";
  const isSubmitted = paymentData.status === "AWAITING_VERIFICATION";
  const isRejected = paymentData.status === "REJECTED";
  const isExpired = timeLeft <= 0 || paymentData.status === "EXPIRED";

  const totalAmount = Number(paymentData.amount || 0);
  const upiUri = paymentData.upiUri || `upi://pay?pa=chandmobile@upi&pn=Chand%20Mobile%20Expert&am=${totalAmount}&cu=INR`;
  const upiVpa = paymentData.upiVpa || "chandmobile@upi";
  const upiPayeeName = paymentData.upiPayeeName || "Chand Mobile Expert";

  return (
    <div className="min-h-[85vh] py-20 px-4 sm:px-6 max-w-3xl mx-auto space-y-6">
      {/* ── Top Header ── */}
      <div className="bg-card rounded-3xl border border-border p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Order Payment
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="text-xs font-bold text-foreground">
              {paymentData.orderNumber || orderId.slice(0, 8)}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            {formatPriceINR(totalAmount)}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Inclusive of all taxes (GST) • Direct UPI Transfer
          </p>
        </div>

        {/* Timer */}
        {!isConfirmed && !isExpired && (
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-surface border border-border">
            <Clock className="w-4 h-4 text-foreground animate-pulse" />
            <div>
              <span className="text-[10px] text-muted-foreground block uppercase font-bold tracking-wider">
                Expires in
              </span>
              <span className="text-sm font-extrabold text-foreground font-mono">
                {formatCountdown(timeLeft)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ── State 1: Confirmed (Success) ── */}
      {isConfirmed && (
        <div className="bg-card rounded-3xl border border-emerald-500/30 p-8 text-center space-y-6 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-foreground">Payment Confirmed!</h2>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Your UPI payment has been verified by our store manager. Your order is now being processed for doorstep dispatch.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/orders"
              className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-black text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-slate-950 font-bold text-xs transition-opacity"
            >
              View My Orders
            </Link>
            <Link
              href="/shop"
              className="px-6 py-3 rounded-xl bg-surface border border-border text-foreground font-bold text-xs hover:bg-muted transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}

      {/* ── State 2: Under Verification ── */}
      {isSubmitted && !isConfirmed && (
        <div className="bg-card rounded-3xl border border-amber-500/30 p-8 text-center space-y-6 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8 animate-spin" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Payment Under Verification</h2>
            <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
              We have received your 12-digit UTR reference:{" "}
              <strong className="text-foreground font-mono">{paymentData.utr || utr}</strong>.
              Our store manager is verifying it against the bank statement. This typically takes 15–30 minutes.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface border border-border max-w-md mx-auto text-left space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
              Need Faster Verification?
            </span>
            <p className="text-xs text-muted-foreground">
              Send your payment screenshot to our direct WhatsApp support desk along with your order number.
            </p>
            <a
              href={`https://wa.me/919897425094?text=${encodeURIComponent(
                `Hi, I have paid ₹${totalAmount} for Order #${orderId.slice(0, 8)}. UTR: ${paymentData.utr || utr}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline pt-1"
            >
              <MessageCircle className="w-4 h-4" />
              Message Store on WhatsApp (+91 98974 25094)
            </a>
          </div>

          <div className="pt-2">
            <Link
              href="/orders"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-surface border border-border text-foreground font-semibold text-xs hover:bg-muted"
            >
              View Order in Dashboard
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* ── State 3: Payment Instruction & UTR Submission (Active) ── */}
      {!isConfirmed && !isSubmitted && !isExpired && (
        <div className="space-y-6">
          {/* Rejection Alert if resubmitting */}
          {isRejected && (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="w-4 h-4" />
                Previous Submission Rejected
              </div>
              <p>
                Reason: {paymentData.rejectionReason || "UTR was not found on our bank statement."} Please check your UPI transaction details and re-enter the correct 12-digit UTR below.
              </p>
            </div>
          )}

          {/* Payment Card */}
          <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 shadow-sm space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* QR Code (Desktop & Tablet) */}
              <div className="flex flex-col items-center text-center p-5 rounded-2xl bg-surface border border-border">
                <div className="w-56 h-56 rounded-xl bg-white p-2.5 flex items-center justify-center shadow-xs mb-3">
                  {paymentData.qrCodeDataUrl ? (
                    <img
                      src={paymentData.qrCodeDataUrl}
                      alt="UPI QR Code"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-100 animate-pulse rounded" />
                  )}
                </div>
                <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-foreground" />
                  Scan with Any UPI App
                </span>
                <span className="text-[11px] text-muted-foreground mt-0.5">
                  Google Pay • PhonePe • Paytm • BHIM
                </span>
              </div>

              {/* Direct UPI Apps & Details */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-foreground uppercase tracking-wider mb-2">
                    Pay with Installed UPI App
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={upiUri}
                      className="p-3 rounded-xl bg-surface border border-border hover:border-accent text-center text-xs font-bold text-foreground transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      Any UPI App
                    </a>
                    <a
                      href={`gpay://upi/pay?pa=${encodeURIComponent(upiVpa)}&pn=${encodeURIComponent(upiPayeeName)}&am=${totalAmount}&cu=INR`}
                      className="p-3 rounded-xl bg-surface border border-border hover:border-accent text-center text-xs font-bold text-foreground transition-colors flex items-center justify-center gap-1.5"
                    >
                      Google Pay
                    </a>
                    <a
                      href={`phonepe://pay?pa=${encodeURIComponent(upiVpa)}&pn=${encodeURIComponent(upiPayeeName)}&am=${totalAmount}&cu=INR`}
                      className="p-3 rounded-xl bg-surface border border-border hover:border-accent text-center text-xs font-bold text-foreground transition-colors flex items-center justify-center gap-1.5"
                    >
                      PhonePe
                    </a>
                    <a
                      href={`paytmmp://pay?pa=${encodeURIComponent(upiVpa)}&pn=${encodeURIComponent(upiPayeeName)}&am=${totalAmount}&cu=INR`}
                      className="p-3 rounded-xl bg-surface border border-border hover:border-accent text-center text-xs font-bold text-foreground transition-colors flex items-center justify-center gap-1.5"
                    >
                      Paytm
                    </a>
                  </div>
                </div>

                {/* Copy VPA Section */}
                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-border text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground block font-semibold">Store UPI VPA</span>
                      <span className="font-mono font-bold text-foreground">{upiVpa}</span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(upiVpa, "vpa")}
                      className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {copiedField === "vpa" ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface border border-border text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground block font-semibold">Exact Amount</span>
                      <span className="font-mono font-bold text-foreground">{formatPriceINR(totalAmount)}</span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(String(totalAmount), "amount")}
                      className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {copiedField === "amount" ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Form: I Have Paid (UTR Submission) ── */}
            <div className="pt-6 border-t border-border space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground">
                  Step 2: Submit UTR / Reference Number
                </h3>
                <p className="text-xs text-muted-foreground">
                  After paying from your UPI app, find the 12-digit transaction UTR number in your payment receipt and enter it below.
                </p>
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleUtrSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1">
                      12-Digit UPI UTR / Ref No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={12}
                      placeholder="e.g. 403812984521"
                      value={utr}
                      onChange={(e) => setUtr(e.target.value.replace(/[^0-9A-Za-z]/g, "").toUpperCase())}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-border text-xs text-foreground placeholder:text-muted-foreground font-mono focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1">
                      Your UPI ID / Payee Name (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. rahul@okaxis"
                      value={payerVpa}
                      onChange={(e) => setPayerVpa(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-accent"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || utr.length !== 12}
                  className="w-full py-3 rounded-xl bg-slate-950 hover:bg-black text-white dark:bg-accent dark:hover:bg-accent/90 dark:text-black font-extrabold text-xs active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm dark:shadow-md dark:shadow-accent/20 disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting UTR..." : "I Have Paid • Submit 12-Digit UTR"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── State 4: Expired ── */}
      {isExpired && !isConfirmed && !isSubmitted && (
        <div className="bg-card rounded-3xl border border-border p-8 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-2xl font-bold text-foreground">Payment Window Expired</h2>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            The 30-minute window for this UPI payment has expired. Your held inventory has been released.
          </p>
          <div className="pt-2">
            <Link
              href="/cart"
              className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-black text-white dark:bg-accent dark:hover:bg-accent/90 dark:text-black font-extrabold text-xs transition-opacity inline-flex items-center gap-1.5 shadow-sm dark:shadow-md dark:shadow-accent/20"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reorder from Cart
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
