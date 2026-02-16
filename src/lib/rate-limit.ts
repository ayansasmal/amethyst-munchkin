/**
 * @fileoverview In-memory IP-based rate limiter for guest access.
 * Limits unauthenticated users to a configurable number of requests
 * per time window. Suitable for single-server deployments (v0.0.x).
 *
 * @module lib/rate-limit
 */

/**
 * Tracked request count for an IP address.
 */
interface RateLimitEntry {
  /** Number of requests in the current window */
  count: number;
  /** Timestamp (ms) when the window resets */
  resetAt: number;
}

/** In-memory store keyed by IP address */
const store = new Map<string, RateLimitEntry>();

/** Default: 20 requests per 15 minutes for guests (generous for testing phase) */
const DEFAULT_MAX_REQUESTS = 20;
const DEFAULT_WINDOW_MS = 15 * 60 * 1000;

/**
 * Result of a rate limit check.
 */
export interface RateLimitResult {
  /** Whether the request is allowed */
  allowed: boolean;
  /** Remaining requests in the current window */
  remaining: number;
  /** Timestamp (ms) when the window resets */
  resetAt: number;
}

/**
 * Check and increment the rate limit for an IP address.
 *
 * @param {string} ip - Client IP address
 * @param {number} [maxRequests=3] - Maximum requests per window
 * @param {number} [windowMs=300000] - Window duration in milliseconds
 * @returns {RateLimitResult} Whether the request is allowed and remaining count
 */
export function checkRateLimit(
  ip: string,
  maxRequests: number = DEFAULT_MAX_REQUESTS,
  windowMs: number = DEFAULT_WINDOW_MS
): RateLimitResult {
  const now = Date.now();
  const entry = store.get(ip);

  // No entry or expired window — start fresh
  if (!entry || now >= entry.resetAt) {
    const resetAt = now + windowMs;
    store.set(ip, { count: 1, resetAt });
    return { allowed: true, remaining: maxRequests - 1, resetAt };
  }

  // Within window — check limit
  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  // Increment
  entry.count += 1;
  return {
    allowed: true,
    remaining: maxRequests - entry.count,
    resetAt: entry.resetAt,
  };
}
