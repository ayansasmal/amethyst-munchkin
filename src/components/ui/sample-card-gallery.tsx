/**
 * @fileoverview Premium sample card gallery with staggered scroll reveal.
 * Displays a responsive grid of 3D folded greeting cards showcasing
 * culturally diverse AI-generated card examples.
 *
 * Uses Intersection Observer for scroll-triggered staggered animation
 * and exports a default dataset of 8 culturally representative cards.
 *
 * @module components/ui/sample-card-gallery
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { FoldedCard, type FoldedCardProps } from "./folded-card";

/**
 * Sample card data structure — FoldedCard props without the index.
 */
export type SampleCard = Omit<FoldedCardProps, "index">;

/**
 * Props for the SampleCardGallery component.
 */
export interface SampleCardGalleryProps {
  /** Array of sample cards to display */
  cards: SampleCard[];
  /** Section heading text */
  heading?: string;
  /** Section description text */
  description?: string;
}

/**
 * Default set of 8 culturally diverse sample cards.
 * Each card features an occasion-appropriate gradient, pattern, and icon.
 */
export const DEFAULT_SAMPLE_CARDS: SampleCard[] = [
  {
    id: "diwali",
    occasion: "Diwali",
    prompt: "A warm Diwali celebration with golden diyas, rangoli patterns, and festive sparklers",
    gradient: "linear-gradient(135deg, #D97706 0%, #F59E0B 40%, #FBBF24 100%)",
    icon: "🪔",
    pattern: "radial-burst",
  },
  {
    id: "eid",
    occasion: "Eid Mubarak",
    prompt: "Elegant Eid greeting with crescent moon, lanterns, and intricate geometric patterns",
    gradient: "linear-gradient(135deg, #1E3A5F 0%, #2563EB 50%, #3B82F6 100%)",
    icon: "🌙",
    pattern: "mesh",
  },
  {
    id: "birthday",
    occasion: "Birthday",
    prompt: "Joyful birthday celebration with confetti, balloons, and a whimsical cake",
    gradient: "linear-gradient(135deg, #BE185D 0%, #EC4899 50%, #F9A8D4 100%)",
    icon: "🎂",
    pattern: "dots",
  },
  {
    id: "wedding",
    occasion: "Wedding",
    prompt: "Romantic wedding card with delicate florals, soft petals, and intertwined rings",
    gradient: "linear-gradient(135deg, #881337 0%, #BE123C 40%, #FDA4AF 100%)",
    icon: "💍",
    pattern: "lines",
  },
  {
    id: "lunar-new-year",
    occasion: "Lunar New Year",
    prompt: "Vibrant Lunar New Year with a majestic dragon, red lanterns, and gold coins",
    gradient: "linear-gradient(135deg, #DC2626 0%, #EF4444 40%, #FCA5A5 100%)",
    icon: "🐉",
    pattern: "radial-burst",
  },
  {
    id: "hanukkah",
    occasion: "Hanukkah",
    prompt: "Serene Hanukkah scene with a glowing menorah, dreidels, and Star of David",
    gradient: "linear-gradient(135deg, #1E40AF 0%, #3B82F6 50%, #93C5FD 100%)",
    icon: "🕎",
    pattern: "mesh",
  },
  {
    id: "christmas",
    occasion: "Christmas",
    prompt: "Cozy Christmas with a decorated tree, twinkling lights, and gently falling snow",
    gradient: "linear-gradient(135deg, #065F46 0%, #059669 50%, #6EE7B7 100%)",
    icon: "🎄",
    pattern: "dots",
  },
  {
    id: "anniversary",
    occasion: "Anniversary",
    prompt: "Elegant anniversary card with golden hearts, champagne glasses, and soft bokeh",
    gradient: "linear-gradient(135deg, #92400E 0%, #D97706 50%, #FDE68A 100%)",
    icon: "💛",
    pattern: "lines",
  },
];

/**
 * Premium sample card gallery with scroll-triggered staggered reveal.
 *
 * Renders a responsive grid of FoldedCard components. Cards animate in
 * with staggered delays when the section enters the viewport via
 * Intersection Observer.
 *
 * @param {SampleCardGalleryProps} props - Gallery configuration
 * @returns {JSX.Element} Gallery section with responsive grid
 */
export function SampleCardGallery({
  cards,
  heading = "AI Magic for Every Occasion",
  description = "See what our AI can create — beautiful, culturally rich greeting cards",
}: SampleCardGalleryProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const hasRevealedRef = useRef(false);
  const [isVisible, setIsVisible] = useState(false);

  /** Set up Intersection Observer for scroll reveal (fires once) */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasRevealedRef.current) {
          hasRevealedRef.current = true;
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.15,
        rootMargin: "-100px 0px",
      },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section className="bg-background py-16 sm:py-24" ref={sectionRef}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
            {heading}
          </h2>
          <p className="mt-3 text-text-secondary">
            {description}
          </p>
        </div>

        {/* Responsive card grid */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {cards.map((card, i) => (
            <div
              key={card.id}
              className={isVisible ? "card-reveal" : "opacity-0"}
              data-card-index={i}
            >
              <FoldedCard {...card} index={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
