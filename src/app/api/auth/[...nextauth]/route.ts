/**
 * @fileoverview NextAuth.js v5 API route handler.
 * Handles all authentication requests at /api/auth/*.
 * Includes Google OAuth callback at /api/auth/callback/google.
 *
 * @module api/auth
 */

import { handlers } from "@/auth";

/**
 * GET handler for NextAuth.js authentication routes.
 * Handles session checks, CSRF token requests, and OAuth callbacks.
 */
export const { GET, POST } = handlers;
