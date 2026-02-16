/**
 * @fileoverview Auth.js v5 configuration for Amethyst Munchkin.
 * Configures Google OAuth provider with JWT session strategy.
 * Custom sign-in page at /login.
 *
 * @module auth
 */

import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

/**
 * NextAuth.js v5 configuration and exported utilities.
 *
 * @property {Function} handlers - GET and POST route handlers for /api/auth/*
 * @property {Function} auth - Server-side session retrieval function
 * @property {Function} signIn - Server action to initiate sign-in
 * @property {Function} signOut - Server action to initiate sign-out
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    /**
     * Controls route access based on authentication status.
     * Redirects unauthenticated users to the login page.
     *
     * @param {object} params - Callback parameters
     * @param {boolean} params.auth - Whether the user is authenticated
     * @param {object} params.request - The incoming request
     * @returns {boolean | Response} Whether to allow access
     */
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isProtected =
        nextUrl.pathname.startsWith("/dashboard") ||
        nextUrl.pathname.startsWith("/create");

      if (isProtected && !isLoggedIn) {
        return false;
      }

      return true;
    },
  },
});
