/**
 * @fileoverview Pricing marketing page.
 * Displays three pricing tiers with feature comparison and FAQ.
 *
 * @module app/(marketing)/pricing/page
 */

import Link from "next/link";
import { PricingCard } from "@/components/ui/pricing-card";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";

/** Page metadata for SEO */
export const metadata: Metadata = {
  title: "Pricing — Amethyst Munchkin",
  description:
    "Simple, transparent pricing. Free digital cards, standard print from $4.99, premium print from $14.99. No subscriptions.",
};

/** Pricing tier data */
const TIERS = [
  {
    name: "Free Digital",
    price: "$0",
    description: "Download and share your AI-generated cards digitally.",
    features: [
      "AI-generated card designs",
      "3 free generations per session",
      "Digital download (PNG)",
      "Share via email or social",
      "Standard image quality",
    ],
    ctaText: "Try Free",
  },
  {
    name: "Standard Print",
    price: "$4.99",
    suffix: "/card",
    description: "Printed on quality card stock and mailed worldwide.",
    features: [
      "Everything in Free Digital",
      "Premium card stock printing",
      "Envelope included",
      "Global delivery (5-10 days)",
      "Address verification",
      "Tracking included",
    ],
    popular: true,
    ctaText: "Get Started",
  },
  {
    name: "Premium Print",
    price: "$14.99",
    suffix: "/card",
    description: "Ultra-premium quality with expedited delivery.",
    features: [
      "Everything in Standard",
      "Ultra-premium card stock",
      "Foil accents available",
      "Priority delivery (2-5 days)",
      "Custom envelope liner",
      "Gift wrapping option",
      "Priority support",
    ],
    ctaText: "Go Premium",
  },
] as const;

/** FAQ items */
const FAQ = [
  {
    q: "Do I need a subscription?",
    a: "No! We use pay-per-card pricing. No subscriptions, no hidden fees. You only pay when you print and mail.",
  },
  {
    q: "How many cards can I generate for free?",
    a: "Guests can generate 3 cards per session. Sign in for unlimited digital generations — you only pay when you print.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit cards, debit cards, and Apple Pay through our secure Stripe integration.",
  },
  {
    q: "Can I cancel after ordering?",
    a: "You can cancel within 1 hour of placing your order, before it enters the print queue.",
  },
] as const;

/**
 * Pricing page.
 * Displays three pricing tiers with features and FAQ section.
 *
 * @returns {JSX.Element} Pricing marketing page
 */
export default function PricingPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold tracking-tight text-text-primary sm:text-5xl">
            Simple, Transparent Pricing
          </h1>
          <p className="mt-4 text-lg text-text-secondary">
            No subscriptions needed. Pay per card, only when you print.
          </p>
          <span className="mt-4 inline-flex items-center rounded-full bg-accent/10 px-3 py-1 text-sm font-medium text-accent">
            No subscription required
          </span>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="bg-background py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {TIERS.map((tier) => (
              <PricingCard key={tier.name} {...tier} />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-muted py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-text-primary">
            Frequently Asked Questions
          </h2>

          <div className="mt-12 space-y-6">
            {FAQ.map(({ q, a }) => (
              <div
                key={q}
                className="rounded-2xl border border-border bg-surface p-6"
              >
                <h3 className="font-semibold text-text-primary">{q}</h3>
                <p className="mt-2 text-sm text-text-secondary">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary to-accent py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold text-white">
            Start Creating for Free
          </h2>
          <p className="mt-3 text-white/80">
            Try 3 cards free — no sign-up required.
          </p>
          <Link href="/create">
            <Button
              variant="secondary"
              size="lg"
              className="mt-8 bg-white text-primary dark:text-[#7C3AED] hover:bg-white/90"
            >
              Create Your Card
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
