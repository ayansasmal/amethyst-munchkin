/**
 * @fileoverview Client-side session provider wrapper for NextAuth.js.
 * Wraps the application with SessionProvider to enable useSession() hook
 * in client components.
 *
 * @module components/auth/session-provider
 */

"use client";

import { SessionProvider } from "next-auth/react";

/**
 * Props for the AuthSessionProvider component.
 */
interface AuthSessionProviderProps {
  /** Child components that need access to session context */
  children: React.ReactNode;
}

/**
 * Client component that wraps children with NextAuth SessionProvider.
 * Must be used in the root layout to enable session access across the app.
 *
 * @param {AuthSessionProviderProps} props - Component props
 * @returns {JSX.Element} SessionProvider wrapping children
 */
export default function AuthSessionProvider({
  children,
}: AuthSessionProviderProps) {
  return <SessionProvider>{children}</SessionProvider>;
}
