/**
 * @fileoverview Next.js middleware for route protection.
 * Uses Auth.js v5 middleware to protect /dashboard/* and /create/* routes.
 * Unauthenticated users are redirected to /login.
 *
 * @module middleware
 */

export { auth as middleware } from "@/auth";

/**
 * Middleware matcher configuration.
 * Protects dashboard and card creation routes.
 * Excludes static assets, images, and API routes from middleware processing.
 */
export const config = {
  matcher: ["/dashboard/:path*", "/create/:path*"],
};
