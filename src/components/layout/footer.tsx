/**
 * @fileoverview Application footer with logo, links, and copyright.
 *
 * @module components/layout/footer
 */

import Link from "next/link";

/** Footer navigation links */
const FOOTER_LINKS = [
  { href: "/how-it-works", label: "How It Works" },
  { href: "/occasions", label: "Occasions" },
  { href: "/pricing", label: "Pricing" },
] as const;

/**
 * Application footer.
 * Displays logo, tagline, navigation links, and copyright.
 *
 * @returns {JSX.Element} Footer with links and branding
 */
export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
          {/* Brand */}
          <div>
            <Link href="/" className="text-lg font-bold text-primary">
              Amethyst Munchkin
            </Link>
            <p className="mt-1 text-sm text-text-secondary">
              AI-powered greeting cards for every culture
            </p>
          </div>

          {/* Links */}
          <nav className="flex items-center gap-6">
            {FOOTER_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-sm text-text-secondary transition-colors hover:text-text-primary"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-center gap-2 border-t border-border pt-8 sm:flex-row sm:justify-between">
          <p className="text-xs text-text-secondary">
            &copy; {new Date().getFullYear()} Amethyst Munchkin. All rights
            reserved.
          </p>
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            Made with AI
          </span>
        </div>
      </div>
    </footer>
  );
}
