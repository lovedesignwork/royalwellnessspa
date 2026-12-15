"use client";

import { LoaderCircle } from "lucide-react";
import { Suspense } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AlertCircle } from "lucide-react";

function CancelContent() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-md mx-auto px-6 py-24 text-center">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-yellow-600" />
          </div>
          <h1 className="font-display text-3xl text-charcoal mb-4">
            Payment Cancelled
          </h1>
          <p className="font-body text-charcoal/70 mb-8">
            Your payment has been cancelled. Your booking has not been
            confirmed.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/book"
              className="btn-luxury bg-gold hover:bg-gold-dark text-white font-body text-sm px-8 py-3 inline-block"
            >
              Book Again
            </Link>
            <Link
              href="/"
              className="border border-charcoal hover:bg-charcoal hover:text-white text-charcoal font-body text-sm px-8 py-3 inline-block transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <LoaderCircle className="animate-spin" aria-hidden />
        </div>
      }
    >
      <CancelContent />
    </Suspense>
  );
}
