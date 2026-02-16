/**
 * @fileoverview 3D folded greeting card component with parallax tilt effect.
 * Renders a realistic folded card with gradient backgrounds, pattern overlays,
 * occasion-themed decorative icons, and glassmorphism badges.
 *
 * Features:
 * - Mouse parallax tilt (±12deg) on desktop, disabled on touch devices
 * - CSS fold illusion via ::before pseudo-element
 * - Staggered scroll reveal via data-card-index attribute
 * - prefers-reduced-motion support
 * - Keyboard accessible with tabIndex and aria-label
 *
 * @module components/ui/folded-card
 */

"use client";

import { useCallback, useRef } from "react";

/**
 * Pattern overlay type for the card background.
 * Maps to CSS classes: pattern-dots, pattern-lines, pattern-mesh, pattern-radial-burst
 */
export type CardPattern = "dots" | "lines" | "mesh" | "radial-burst";

/**
 * Props for the FoldedCard component.
 */
export interface FoldedCardProps {
  /** Unique card identifier */
  id: string;
  /** Occasion name displayed on the badge */
  occasion: string;
  /** Short AI prompt description shown on hover/focus */
  prompt: string;
  /** CSS gradient string for the card background */
  gradient: string;
  /** Decorative emoji/icon centered on the card */
  icon: string;
  /** Optional pattern overlay type */
  pattern?: CardPattern;
  /** Stagger index for scroll-reveal animation (0-7) */
  index?: number;
}

/** Maximum tilt angle in degrees for parallax effect */
const MAX_TILT = 12;

/**
 * 3D folded greeting card with mouse parallax tilt.
 *
 * Renders a card with a gradient background, fold flap illusion,
 * decorative icon, occasion badge, and interactive parallax on desktop.
 *
 * @param {FoldedCardProps} props - Card configuration
 * @returns {JSX.Element} Interactive 3D folded card
 */
export function FoldedCard({
  occasion,
  prompt,
  gradient,
  icon,
  pattern,
  index = 0,
}: FoldedCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isTouchRef = useRef<boolean | null>(null);

  /** Lazily detect touch device on first mouse event */
  function isTouchDevice(): boolean {
    if (isTouchRef.current === null) {
      isTouchRef.current =
        typeof window !== "undefined" &&
        ("ontouchstart" in window || navigator.maxTouchPoints > 0);
    }
    return isTouchRef.current;
  }

  /**
   * Calculates and applies parallax tilt transform based on mouse position.
   * Maps cursor position relative to card center to rotateX/Y values.
   */
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (isTouchDevice() || !cardRef.current) return;

      const rect = cardRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width; // 0 to 1
      const y = (e.clientY - rect.top) / rect.height; // 0 to 1

      const rotateY = (x - 0.5) * 2 * MAX_TILT; // -12 to 12
      const rotateX = (0.5 - y) * 2 * MAX_TILT; // -12 to 12 (inverted)

      cardRef.current.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    },
    [],
  );

  /** Resets transform when mouse leaves the card */
  const handleMouseLeave = useCallback(() => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
  }, []);

  /** Pattern CSS class mapping */
  const patternClass = pattern ? `pattern-${pattern}` : "";

  return (
    <div className="perspective-1200" data-card-index={index}>
      <div
        ref={cardRef}
        role="article"
        tabIndex={0}
        aria-label={`${occasion} greeting card: ${prompt}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="folded-card preserve-3d card-shadow group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl transition-transform duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        style={{ background: gradient }}
      >
        {/* Pattern overlay */}
        {pattern && (
          <div
            className={`absolute inset-0 ${patternClass} rounded-2xl`}
            aria-hidden="true"
          />
        )}

        {/* Decorative icon */}
        <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <span className="text-6xl opacity-80 drop-shadow-lg transition-transform duration-300 group-hover:scale-110 sm:text-7xl">
            {icon}
          </span>
        </div>

        {/* Prompt text — visible on hover/focus */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/60 to-transparent p-4 pt-10 transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0">
          <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
            &ldquo;{prompt}&rdquo;
          </p>
        </div>

        {/* Occasion badge — glassmorphism */}
        <div className="absolute bottom-3 left-3 z-10 rounded-full border border-white/20 bg-white/15 px-3 py-1 backdrop-blur-md">
          <span className="text-xs font-semibold text-white drop-shadow-sm">
            {occasion}
          </span>
        </div>
      </div>
    </div>
  );
}
