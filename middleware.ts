/**
 * @fileoverview Next.js middleware for route protection.
 * Uses Auth.js v5 middleware to protect /dashboard/* routes.
 * /create is intentionally public for guest try-out flow.
 * Unauthenticated users are redirected to /login for protected routes.
 *
 * @module middleware
 */

export { auth as middleware } from "@/auth";

/**
 * Middleware matcher configuration.
 * Protects dashboard routes only.
 * /create is public (guest try-out with rate limiting).
 * Excludes static assets, images, and API routes from middleware processing.
 */
export const config = {
  matcher: ["/dashboard/:path*"],
};
