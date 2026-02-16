/**
 * @fileoverview Theme toggle button component.
 * Cycles through system → light → dark themes with sun/moon icons.
 *
 * @module components/theme/theme-toggle
 */

"use client";

import { useTheme, type Theme } from "./theme-provider";

/** Theme cycle order */
const CYCLE: Theme[] = ["system", "light", "dark"];

/** Human-readable labels for each theme */
const LABELS: Record<Theme, string> = {
  system: "System theme",
  light: "Light theme",
  dark: "Dark theme",
};

/**
 * Sun icon SVG for light/system theme display.
 *
 * @returns {JSX.Element} Sun SVG icon
 */
function SunIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  );
}

/**
 * Moon icon SVG for dark theme display.
 *
 * @returns {JSX.Element} Moon SVG icon
 */
function MoonIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
      />
    </svg>
  );
}

/**
 * Theme toggle button.
 * Displays a sun or moon icon and cycles through themes on click.
 * Includes ARIA labels for accessibility.
 *
 * @returns {JSX.Element} Accessible theme toggle button
 */
export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const nextTheme = CYCLE[(CYCLE.indexOf(theme) + 1) % CYCLE.length];

  return (
    <button
      onClick={() => setTheme(nextTheme)}
      className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-muted hover:text-text-primary"
      aria-label={`Current: ${LABELS[theme]}. Switch to ${LABELS[nextTheme]}`}
      title={LABELS[theme]}
    >
      {resolvedTheme === "dark" ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}
