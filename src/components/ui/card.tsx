/**
 * @fileoverview Card compound component using theme surface/border tokens.
 * Provides Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter.
 *
 * @module components/ui/card
 */

import { type HTMLAttributes } from "react";

/** Shared props type for card sub-components */
type DivProps = HTMLAttributes<HTMLDivElement>;

/**
 * Card container with surface background and border.
 *
 * @param {DivProps} props - Standard div props
 * @returns {JSX.Element} Styled card container
 */
export function Card({ className = "", children, ...rest }: DivProps) {
  return (
    <div
      className={`rounded-2xl border border-border bg-surface shadow-sm ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

/**
 * Card header section with bottom padding.
 *
 * @param {DivProps} props - Standard div props
 * @returns {JSX.Element} Card header section
 */
export function CardHeader({ className = "", children, ...rest }: DivProps) {
  return (
    <div className={`p-6 pb-2 ${className}`} {...rest}>
      {children}
    </div>
  );
}

/**
 * Card title text.
 *
 * @param {DivProps} props - Standard div props
 * @returns {JSX.Element} Card title heading
 */
export function CardTitle({ className = "", children, ...rest }: DivProps) {
  return (
    <h3
      className={`text-lg font-semibold text-text-primary ${className}`}
      {...rest}
    >
      {children}
    </h3>
  );
}

/**
 * Card description text below the title.
 *
 * @param {DivProps} props - Standard div props
 * @returns {JSX.Element} Card description paragraph
 */
export function CardDescription({
  className = "",
  children,
  ...rest
}: DivProps) {
  return (
    <p className={`mt-1 text-sm text-text-secondary ${className}`} {...rest}>
      {children}
    </p>
  );
}

/**
 * Card main content area.
 *
 * @param {DivProps} props - Standard div props
 * @returns {JSX.Element} Card content section
 */
export function CardContent({ className = "", children, ...rest }: DivProps) {
  return (
    <div className={`px-6 py-4 ${className}`} {...rest}>
      {children}
    </div>
  );
}

/**
 * Card footer section with top border.
 *
 * @param {DivProps} props - Standard div props
 * @returns {JSX.Element} Card footer section
 */
export function CardFooter({ className = "", children, ...rest }: DivProps) {
  return (
    <div
      className={`border-t border-border px-6 py-4 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
