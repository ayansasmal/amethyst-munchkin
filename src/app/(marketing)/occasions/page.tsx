/**
 * @fileoverview Occasions marketing page.
 * Full grid of cultural occasions and celebrations supported
 * by Amethyst Munchkin. Each links to /create?occasion=<id>.
 *
 * @module app/(marketing)/occasions/page
 */

import { OccasionCard } from "@/components/ui/occasion-card";
import type { Metadata } from "next";

/** Page metadata for SEO */
export const metadata: Metadata = {
  title: "Occasions — Amethyst Munchkin",
  description:
    "Cards for every culture and celebration. Diwali, Eid, Lunar New Year, Christmas, Hanukkah, and 20+ more occasions.",
};

/** Full list of supported occasions */
const OCCASIONS = [
  { emoji: "🪔", name: "Diwali", id: "diwali" },
  { emoji: "🌙", name: "Eid al-Fitr", id: "eid" },
  { emoji: "🐉", name: "Lunar New Year", id: "lunar-new-year" },
  { emoji: "🎄", name: "Christmas", id: "christmas" },
  { emoji: "🕎", name: "Hanukkah", id: "hanukkah" },
  { emoji: "🌜", name: "Ramadan", id: "ramadan" },
  { emoji: "🎂", name: "Birthday", id: "birthday" },
  { emoji: "💍", name: "Wedding", id: "wedding" },
  { emoji: "❤️", name: "Anniversary", id: "anniversary" },
  { emoji: "💐", name: "Mother's Day", id: "mothers-day" },
  { emoji: "👔", name: "Father's Day", id: "fathers-day" },
  { emoji: "🎓", name: "Graduation", id: "graduation" },
  { emoji: "🍂", name: "Thanksgiving", id: "thanksgiving" },
  { emoji: "💝", name: "Valentine's Day", id: "valentines-day" },
  { emoji: "🏠", name: "Housewarming", id: "housewarming" },
  { emoji: "👶", name: "Baby Shower", id: "baby-shower" },
  { emoji: "🎉", name: "New Year", id: "new-year" },
  { emoji: "🙏", name: "Thank You", id: "thank-you" },
  { emoji: "💪", name: "Get Well Soon", id: "get-well" },
  { emoji: "🤝", name: "Congratulations", id: "congratulations" },
] as const;

/**
 * Occasions page.
 * Displays a full grid of supported cultural occasions and celebrations.
 *
 * @returns {JSX.Element} Occasions marketing page
 */
export default function OccasionsPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold tracking-tight text-text-primary sm:text-5xl">
            Cards for Every Culture &amp; Celebration
          </h1>
          <p className="mt-4 text-lg text-text-secondary">
            From traditional festivals to modern milestones — we celebrate them all.
          </p>
        </div>
      </section>

      {/* Occasions Grid */}
      <section className="bg-background py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {OCCASIONS.map((occasion) => (
              <OccasionCard key={occasion.id} {...occasion} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <p className="text-text-secondary">
              Don&apos;t see your occasion?{" "}
              <a href="/create" className="font-medium text-primary hover:text-primary-hover">
                Create a custom card
              </a>{" "}
              for any celebration.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
