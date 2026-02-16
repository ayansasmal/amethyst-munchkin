/**
 * @fileoverview Reusable Button component with theme-aware variants.
 * Supports primary (amethyst), secondary, accent (gold), ghost, and danger styles.
 *
 * @module components/ui/button
 */

import { type ButtonHTMLAttributes } from "react";

/** Available button visual styles */
type ButtonVariant = "primary" | "secondary" | "accent" | "ghost" | "danger";

/** Available button sizes */
type ButtonSize = "sm" | "md" | "lg";

/**
 * Props for the Button component.
 * Extends native button HTML attributes.
 */
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style variant */
  variant?: ButtonVariant;
  /** Size preset */
  size?: ButtonSize;
  /** Stretch to fill parent width */
  fullWidth?: boolean;
  /** Show loading spinner and disable interaction */
  loading?: boolean;
}

/** CSS classes for each button variant */
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover shadow-sm",
  secondary:
    "bg-surface text-text-primary border border-border hover:bg-muted shadow-sm",
  accent:
    "bg-accent text-white hover:bg-accent-hover shadow-sm",
  ghost:
    "text-text-secondary hover:bg-muted hover:text-text-primary",
  danger:
    "bg-error text-white hover:bg-red-700 dark:hover:bg-red-500 shadow-sm",
};

/** CSS classes for each button size */
const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm rounded-lg",
  md: "px-5 py-2.5 text-sm rounded-lg",
  lg: "px-8 py-3 text-base rounded-xl",
};

/**
 * Theme-aware button component with multiple variants and sizes.
 *
 * @param {ButtonProps} props - Button props including variant, size, loading state
 * @returns {JSX.Element} Styled button element
 */
export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2 font-medium
        transition-colors duration-150
        disabled:opacity-50 disabled:pointer-events-none
        ${VARIANT_CLASSES[variant]}
        ${SIZE_CLASSES[size]}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `.trim()}
      {...rest}
    >
      {loading && (
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}
