/**
 * @fileoverview Amethyst Munchkin homepage.
 * Full product landing page with hero, example gallery, how-it-works,
 * cultural occasions grid, pricing teaser, and CTA sections.
 *
 * @module app/page
 */

"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { PromptInput } from "@/components/ui/prompt-input";
import { OccasionCard } from "@/components/ui/occasion-card";
import { Button } from "@/components/ui/button";

/** Example prompts shown as clickable chips in the hero */
const EXAMPLE_PROMPTS = [
  "A warm Diwali card with diyas and rangoli",
  "Eid Mubarak with crescent moon and lanterns",
  "Lunar New Year dragon celebration",
  "Cozy Christmas fireplace scene",
] as const;

/** Example cards for the gallery section */
const EXAMPLE_CARDS = [
  { title: "Diwali Celebration", occasion: "Diwali", emoji: "🪔" },
  { title: "Eid Greeting", occasion: "Eid", emoji: "🌙" },
  { title: "Birthday Joy", occasion: "Birthday", emoji: "🎂" },
  { title: "Wedding Wishes", occasion: "Wedding", emoji: "💍" },
] as const;

/** Cultural occasions for the grid */
const OCCASIONS = [
  { emoji: "🪔", name: "Diwali", id: "diwali" },
  { emoji: "🌙", name: "Eid", id: "eid" },
  { emoji: "🐉", name: "Lunar New Year", id: "lunar-new-year" },
  { emoji: "🎄", name: "Christmas", id: "christmas" },
  { emoji: "🕎", name: "Hanukkah", id: "hanukkah" },
  { emoji: "🎂", name: "Birthday", id: "birthday" },
  { emoji: "💍", name: "Wedding", id: "wedding" },
  { emoji: "❤️", name: "Anniversary", id: "anniversary" },
] as const;

/** How-it-works steps */
const STEPS = [
  {
    step: "1",
    title: "Describe Your Card",
    description: "Tell us the occasion, style, and message you want.",
    icon: "✏️",
  },
  {
    step: "2",
    title: "AI Creates It",
    description: "Our AI generates a unique, beautiful greeting card.",
    icon: "🎨",
  },
  {
    step: "3",
    title: "Print & Mail",
    description: "We print and mail your card anywhere in the world.",
    icon: "📬",
  },
] as const;

/**
 * Homepage component.
 * Displays the full product landing page with interactive prompt input
 * that redirects to the create page on submission.
 *
 * @returns {JSX.Element} Full homepage with all sections
 */
export default function HomePage() {
  const router = useRouter();

  const handlePromptSubmit = (prompt: string) => {
    router.push(`/create?prompt=${encodeURIComponent(prompt)}`);
  };

  return (
    <div className="flex flex-col">
      {/* ── Hero Section ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
          <h1 className="text-4xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
            AI-Powered Greeting Cards{" "}
            <span className="text-primary">for Every Culture</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-text-secondary sm:text-xl">
            Create stunning, personalized greeting cards with AI. From Diwali to
            Christmas, Eid to Lunar New Year — celebrate every occasion
            beautifully.
          </p>

          <div className="mx-auto mt-10 max-w-2xl">
            <PromptInput
              onSubmit={handlePromptSubmit}
              placeholder='Describe your dream card — e.g. "A warm Diwali card with diyas and rangoli patterns"'
            />
          </div>

          {/* Example chips */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {EXAMPLE_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handlePromptSubmit(prompt)}
                className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-primary/40 hover:text-primary"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Example Gallery ── */}
      <section className="bg-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
              AI Magic for Every Occasion
            </h2>
            <p className="mt-3 text-text-secondary">
              See what our AI can create for you
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
            {EXAMPLE_CARDS.map((card) => (
              <div
                key={card.title}
                className="group flex flex-col items-center rounded-2xl border border-border bg-surface p-6 transition-all hover:shadow-md"
              >
                <span className="text-5xl">{card.emoji}</span>
                <h3 className="mt-4 text-sm font-semibold text-text-primary">
                  {card.title}
                </h3>
                <span className="mt-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  {card.occasion}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="bg-muted py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-3 text-text-secondary">
              Three simple steps to a beautiful card
            </p>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {STEPS.map(({ step, title, description, icon }) => (
              <div key={step} className="flex flex-col items-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-3xl">
                  {icon}
                </div>
                <div className="mt-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                  {step}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-text-primary">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-text-secondary">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Cultural Occasions Grid ── */}
      <section className="bg-background py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
              Cards for Every Celebration
            </h2>
            <p className="mt-3 text-text-secondary">
              Cultural intelligence for diaspora markets worldwide
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {OCCASIONS.map((occasion) => (
              <OccasionCard key={occasion.id} {...occasion} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing Teaser ── */}
      <section className="bg-muted py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
            Simple, Transparent Pricing
          </h2>
          <p className="mt-3 text-text-secondary">
            No subscriptions. Pay per card.
          </p>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {/* Free tier */}
            <div className="rounded-2xl border border-border bg-surface p-8">
              <h3 className="text-lg font-semibold text-text-primary">
                Free Digital
              </h3>
              <p className="mt-2 text-4xl font-bold text-primary">$0</p>
              <p className="mt-2 text-sm text-text-secondary">
                Download and share digitally
              </p>
              <ul className="mt-6 space-y-2 text-left text-sm text-text-secondary">
                <li className="flex items-center gap-2">
                  <span className="text-success">&#10003;</span> AI-generated card
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-success">&#10003;</span> 3 free generations
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-success">&#10003;</span> Digital download
                </li>
              </ul>
            </div>

            {/* Print tier */}
            <div className="relative rounded-2xl border-2 border-primary bg-surface p-8">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-xs font-medium text-white">
                Most Popular
              </span>
              <h3 className="text-lg font-semibold text-text-primary">
                Print &amp; Mail
              </h3>
              <p className="mt-2 text-4xl font-bold text-primary">
                $4.99<span className="text-base font-normal text-text-secondary">/card</span>
              </p>
              <p className="mt-2 text-sm text-text-secondary">
                Printed and mailed worldwide
              </p>
              <ul className="mt-6 space-y-2 text-left text-sm text-text-secondary">
                <li className="flex items-center gap-2">
                  <span className="text-success">&#10003;</span> Everything in Free
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-success">&#10003;</span> Premium card stock
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-success">&#10003;</span> Global delivery
                </li>
              </ul>
            </div>
          </div>

          <Link href="/pricing">
            <Button variant="ghost" size="lg" className="mt-8">
              View All Plans &rarr;
            </Button>
          </Link>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="bg-gradient-to-r from-primary to-accent py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Start Creating Your Card Now
          </h2>
          <p className="mt-3 text-white/80">
            No sign-up required. Try it free — your first 3 cards are on us.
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
