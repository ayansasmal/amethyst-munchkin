/**
 * @fileoverview Occasion card component for the cultural occasions grid.
 * Displays an emoji, occasion name, and navigates to the create page
 * with the occasion stored in sessionStorage.
 *
 * @module components/ui/occasion-card
 */

"use client";

import { useRouter } from "next/navigation";

/**
 * Props for the OccasionCard component.
 */
interface OccasionCardProps {
  /** Emoji representing the occasion */
  emoji: string;
  /** Display name of the occasion */
  name: string;
  /** URL-safe occasion identifier */
  id: string;
}

/**
 * Card linking to the create page for a specific occasion.
 * Stores the occasion ID in sessionStorage before navigating.
 *
 * @param {OccasionCardProps} props - Occasion data
 * @returns {JSX.Element} Clickable occasion card
 */
export function OccasionCard({ emoji, name, id }: OccasionCardProps) {
  const router = useRouter();

  const handleClick = () => {
    sessionStorage.setItem("amethyst-create-occasion", id);
    router.push("/create");
  };

  return (
    <button
      onClick={handleClick}
      className="group flex w-full flex-col items-center gap-2 rounded-2xl border border-border bg-surface p-6 text-center transition-all hover:border-primary/40 hover:shadow-md"
    >
      <span className="text-4xl transition-transform group-hover:scale-110">
        {emoji}
      </span>
      <span className="text-sm font-medium text-text-primary">{name}</span>
      <span className="text-xs text-text-secondary opacity-0 transition-opacity group-hover:opacity-100">
        Create Card &rarr;
      </span>
    </button>
  );
}
