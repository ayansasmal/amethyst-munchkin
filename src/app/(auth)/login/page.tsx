/**
 * @fileoverview Login page for Amethyst Munchkin.
 * Displays the Google OAuth sign-in button with theme-aware styling.
 * Accessible at /login.
 *
 * @module app/(auth)/login/page
 */

import SignInButton from "@/components/auth/sign-in-button";

/**
 * Login page component.
 * Centers a branded sign-in card with Google OAuth button.
 * Uses theme tokens for light/dark mode support.
 *
 * @returns {JSX.Element} Login page with Google sign-in
 */
export default function LoginPage() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-text-primary">
            Amethyst Munchkin
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            AI-powered custom greeting cards for every occasion
          </p>
        </div>

        <div className="flex flex-col items-center gap-4">
          <SignInButton />
          <p className="text-xs text-text-secondary">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
