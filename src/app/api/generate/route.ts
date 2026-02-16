/**
 * @fileoverview Image generation API route with full moderation pipeline.
 * Supports both authenticated and guest (rate-limited) requests.
 *
 * POST /api/generate
 * Body: { "prompt": "string" }
 * Response: { "success": boolean, "imageBase64"?: string, "error"?: string, "failedAt"?: string, "remaining"?: number }
 *
 * Guest users are rate-limited to 3 generations per 5 minutes per IP.
 * Authenticated users have no rate limit (in v0.0.x).
 *
 * @module api/generate
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { generateWithModeration } from "@/lib/moderation";
import { checkRateLimit } from "@/lib/rate-limit";

/** Maximum prompt length in characters */
const MAX_PROMPT_LENGTH = 2000;

/**
 * Extracts the client IP from the request headers.
 * Uses x-forwarded-for (set by Vercel/proxies) or falls back to a default.
 *
 * @param {NextRequest} req - Incoming request
 * @returns {string} Client IP address
 */
function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return "127.0.0.1";
}

/**
 * POST handler for the full generation pipeline.
 * Allows both authenticated and guest access.
 *
 * - Authenticated users: unlimited generations (for v0.0.x)
 * - Guest users: rate-limited to 3 per 5 minutes per IP
 *
 * Runs the prompt through all three moderation layers:
 * 1. Layer 1 — Text moderation (strict thresholds)
 * 2. Layer 2 — Image generation with built-in content policy
 * 3. Layer 3 — Vision-based output moderation
 *
 * @param {NextRequest} req - Incoming request with JSON body containing "prompt"
 * @returns {Promise<NextResponse>} JSON response with generation result
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  const isGuest = !session?.user;

  // Rate limit guests by IP
  if (isGuest) {
    const ip = getClientIp(req);
    const { allowed, remaining, resetAt } = checkRateLimit(ip);

    if (!allowed) {
      const retryAfter = Math.ceil((resetAt - Date.now()) / 1000);
      return NextResponse.json(
        {
          error: "Rate limit exceeded. Sign in for unlimited generations.",
          retryAfter,
        },
        {
          status: 429,
          headers: { "Retry-After": String(retryAfter) },
        }
      );
    }

    // Pass remaining count in response for client-side UI
    return handleGeneration(req, remaining);
  }

  return handleGeneration(req);
}

/**
 * Shared generation handler for both authenticated and guest requests.
 *
 * @param {NextRequest} req - Incoming request
 * @param {number} [remaining] - Remaining guest generations (omitted for auth users)
 * @returns {Promise<NextResponse>} JSON response with generation result
 */
async function handleGeneration(
  req: NextRequest,
  remaining?: number
): Promise<NextResponse> {
  let body: { prompt?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const { prompt } = body;
  if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
    return NextResponse.json(
      { error: "Missing or empty 'prompt' field" },
      { status: 400 }
    );
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    return NextResponse.json(
      {
        error: `Prompt exceeds maximum length of ${MAX_PROMPT_LENGTH} characters`,
      },
      { status: 400 }
    );
  }

  try {
    const result = await generateWithModeration(prompt.trim());

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
          failedAt: result.failedAt,
          ...(remaining !== undefined && { remaining }),
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      imageBase64: result.imageBase64,
      ...(remaining !== undefined && { remaining }),
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Generation pipeline error";
    return NextResponse.json(
      { error: `Generation failed: ${message}` },
      { status: 500 }
    );
  }
}
