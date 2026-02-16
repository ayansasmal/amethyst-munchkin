/**
 * @fileoverview Pricing card component for the pricing page.
 * Displays tier name, price, feature list, and CTA button.
 * Supports a "Most Popular" ribbon variant.
 *
 * @module components/ui/pricing-card
 */

import Link from "next/link";
import { Button } from "./button";

/**
 * Props for the PricingCard component.
 */
interface PricingCardProps {
  /** Tier display name */
  name: string;
  /** Price display string (e.g. "$4.99") */
  price: string;
  /** Price suffix (e.g. "/card") */
  suffix?: string;
  /** Short tier description */
  description: string;
  /** List of included features */
  features: readonly string[];
  /** Whether to show "Most Popular" ribbon */
  popular?: boolean;
  /** CTA button text */
  ctaText?: string;
  /** CTA button link */
  ctaHref?: string;
}

/**
 * Pricing tier card with features and CTA.
 *
 * @param {PricingCardProps} props - Pricing card data
 * @returns {JSX.Element} Styled pricing card
 */
export function PricingCard({
  name,
  price,
  suffix,
  description,
  features,
  popular = false,
  ctaText = "Get Started",
  ctaHref = "/create",
}: PricingCardProps) {
  return (
    <div
      className={`relative rounded-2xl border bg-surface p-8 ${
        popular ? "border-2 border-primary shadow-lg" : "border-border"
      }`}
    >
      {popular && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-xs font-medium text-white">
          Most Popular
        </span>
      )}

      <h3 className="text-lg font-semibold text-text-primary">{name}</h3>
      <p className="mt-4">
        <span className="text-4xl font-bold text-primary">{price}</span>
        {suffix && (
          <span className="text-base font-normal text-text-secondary">
            {suffix}
          </span>
        )}
      </p>
      <p className="mt-2 text-sm text-text-secondary">{description}</p>

      <ul className="mt-6 space-y-3">
        {features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-2 text-sm text-text-secondary"
          >
            <span className="mt-0.5 text-success">&#10003;</span>
            {feature}
          </li>
        ))}
      </ul>

      <Link href={ctaHref} className="mt-8 block">
        <Button variant={popular ? "primary" : "secondary"} fullWidth>
          {ctaText}
        </Button>
      </Link>
    </div>
  );
}
