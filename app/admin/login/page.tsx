"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle } from "lucide-react";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = React.useState("admin@phabulous.com");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Invalid password.");
        setLoading(false);
        return;
      }

      const nextPath = searchParams.get("next");
      const safeNext = nextPath && nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[16px] border border-[#E7DCC6] p-8 shadow-subtle space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="relative h-12 w-48 mb-2">
            <Image
              src="/brand/newlogo.png"
              alt="Phabulous by Mitthat"
              fill
              className="object-contain"
              priority
            />
          </div>
          <span className="text-[10px] font-sans uppercase tracking-widest text-brown-text font-bold bg-soft-cream px-2.5 py-1 rounded-full">
            Operations & Admin Portal
          </span>
          <p className="text-xs text-brown-text/80 font-sans mt-1">
            Enter your admin password to access orders, catalogue, and GST reports.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-sans">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 font-sans">
          <div className="space-y-1">
            <label className="text-xs font-medium text-espresso block">
              Staff Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-brown-text/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E7DCC6] text-xs text-espresso focus:outline-none focus:border-espresso bg-soft-cream/30"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-espresso block">
              Admin Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-brown-text/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full h-10 pl-9 pr-10 rounded-lg border border-[#E7DCC6] text-xs text-espresso focus:outline-none focus:border-espresso bg-soft-cream/30"
                required
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brown-text/60 hover:text-espresso"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full bg-espresso text-white text-xs font-semibold hover:bg-espresso/95 transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-60"
          >
            <span>{loading ? "Verifying..." : "Sign In to Admin Dashboard"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-[#F1E8D8] text-center">
          <Link
            href="/"
            className="text-xs text-brown-text/80 hover:text-espresso font-sans"
          >
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4 text-xs text-brown-text font-sans">
          Loading admin login...
        </div>
      }
    >
      <AdminLoginForm />
    </React.Suspense>
  );
}
