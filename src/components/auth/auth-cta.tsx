/**
 * @fileoverview Auth call-to-action component shown after guest generation.
 * Encourages users to sign in to access print & mail features.
 *
 * @module components/auth/auth-cta
 */

"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

/** Benefits displayed in the CTA */
const BENEFITS = [
  "Save your cards to your account",
  "Print & mail physical cards worldwide",
  "Unlimited AI generations",
  "Access your creation history",
] as const;

/**
 * Auth CTA component.
 * Displays a sign-in prompt with benefits list after guest generation.
 *
 * @returns {JSX.Element} Sign-in CTA card
 */
export function AuthCTA() {
  return (
    <div className="rounded-2xl border border-primary/30 bg-primary/5 p-6">
      <h3 className="text-lg font-semibold text-text-primary">
        Love it? Sign in to mail it!
      </h3>
      <p className="mt-1 text-sm text-text-secondary">
        Create an account to print and mail your card anywhere in the world.
      </p>

      <ul className="mt-4 space-y-2">
        {BENEFITS.map((benefit) => (
          <li
            key={benefit}
            className="flex items-center gap-2 text-sm text-text-secondary"
          >
            <span className="text-success">&#10003;</span>
            {benefit}
          </li>
        ))}
      </ul>

      <Button
        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
        className="mt-6"
        fullWidth
      >
        Sign In with Google
      </Button>
    </div>
  );
}
