/**
 * @fileoverview Occasion card component for the cultural occasions grid.
 * Displays an emoji, occasion name, and links to the create page.
 *
 * @module components/ui/occasion-card
 */

import Link from "next/link";

/**
 * Props for the OccasionCard component.
 */
interface OccasionCardProps {
  /** Emoji representing the occasion */
  emoji: string;
  /** Display name of the occasion */
  name: string;
  /** URL-safe occasion identifier for query params */
  id: string;
}

/**
 * Card linking to the create page for a specific occasion.
 *
 * @param {OccasionCardProps} props - Occasion data
 * @returns {JSX.Element} Clickable occasion card
 */
export function OccasionCard({ emoji, name, id }: OccasionCardProps) {
  return (
    <Link
      href={`/create?occasion=${id}`}
      className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface p-6 text-center transition-all hover:border-primary/40 hover:shadow-md"
    >
      <span className="text-4xl transition-transform group-hover:scale-110">
        {emoji}
      </span>
      <span className="text-sm font-medium text-text-primary">{name}</span>
      <span className="text-xs text-text-secondary opacity-0 transition-opacity group-hover:opacity-100">
        Create Card &rarr;
      </span>
    </Link>
  );
}
