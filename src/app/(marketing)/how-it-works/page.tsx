/**
 * @fileoverview How It Works marketing page.
 * Detailed breakdown of the card creation process, safety measures,
 * and print quality. Drives users to /create.
 *
 * @module app/(marketing)/how-it-works/page
 */

import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";

/** Page metadata for SEO */
export const metadata: Metadata = {
  title: "How It Works — Amethyst Munchkin",
  description:
    "Create your perfect AI greeting card in minutes. Learn about our 6-step process, safety measures, and premium print quality.",
};

/** Detailed steps for the creation process */
const STEPS = [
  {
    icon: "✏️",
    title: "Describe Your Vision",
    description:
      "Tell us the occasion, style, and mood. Be as creative as you like — our AI understands cultural nuances from Diwali to Lunar New Year.",
  },
  {
    icon: "🤖",
    title: "AI Generates Options",
    description:
      "Our AI creates unique, beautiful card designs based on your description. Each generation is one-of-a-kind.",
  },
  {
    icon: "🔍",
    title: "Safety Verification",
    description:
      "Every card passes through our 3-layer moderation pipeline to ensure it's family-friendly and appropriate.",
  },
  {
    icon: "🎨",
    title: "Preview & Customize",
    description:
      "Review your generated card. Not quite right? Regenerate up to 3 times to get the perfect design.",
  },
  {
    icon: "📫",
    title: "Add Recipient Details",
    description:
      "Enter the recipient's address. We verify every address with Lob for reliable delivery worldwide.",
  },
  {
    icon: "🖨️",
    title: "Print & Mail",
    description:
      "We print your card on premium card stock and mail it through our distributed print network for fastest delivery.",
  },
] as const;

/** Safety layers for the moderation section */
const SAFETY_LAYERS = [
  {
    title: "Input Moderation",
    description:
      "Your text prompt is analyzed by AI with strict safety thresholds — well below industry defaults.",
  },
  {
    title: "Generation Safety",
    description:
      "Built-in content policies in the AI image model prevent inappropriate imagery at creation time.",
  },
  {
    title: "Output Verification",
    description:
      "Every generated image is analyzed by AI vision to ensure it's suitable for a family-friendly greeting card.",
  },
] as const;

/**
 * How It Works page.
 * Displays the full card creation process, safety measures, and CTA.
 *
 * @returns {JSX.Element} How It Works marketing page
 */
export default function HowItWorksPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold tracking-tight text-text-primary sm:text-5xl">
            Create Your Perfect Card in Minutes
          </h1>
          <p className="mt-4 text-lg text-text-secondary">
            From idea to mailbox — our AI-powered platform makes it simple.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="bg-background py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-12">
            {STEPS.map((step, i) => (
              <div key={i} className="flex gap-6">
                <div className="flex flex-col items-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-2xl">
                    {step.icon}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="mt-2 h-full w-px bg-border" />
                  )}
                </div>
                <div className="pb-8">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <h3 className="text-lg font-semibold text-text-primary">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-text-secondary">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety Section */}
      <section className="bg-muted py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
              How We Keep It Safe
            </h2>
            <p className="mt-3 text-text-secondary">
              Every card passes through our 3-layer moderation pipeline
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {SAFETY_LAYERS.map((layer, i) => (
              <div
                key={i}
                className="rounded-2xl border border-border bg-surface p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 text-sm font-bold text-success">
                  L{i + 1}
                </div>
                <h3 className="mt-4 font-semibold text-text-primary">
                  {layer.title}
                </h3>
                <p className="mt-2 text-sm text-text-secondary">
                  {layer.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary to-accent py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold text-white">
            Ready to Create Your Card?
          </h2>
          <p className="mt-3 text-white/80">
            No sign-up required. Try your first 3 cards for free.
          </p>
          <Link href="/create">
            <Button
              variant="secondary"
              size="lg"
              className="mt-8 bg-white text-primary dark:text-[#7C3AED] hover:bg-white/90"
            >
              Start Creating
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
