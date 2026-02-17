/**
 * @fileoverview Streaming image generation API route with full moderation pipeline.
 * Supports both authenticated and guest (rate-limited) requests.
 *
 * POST /api/generate
 * Body: { "prompt": "string" }
 * Response: NDJSON stream of {@link StreamEvent} objects.
 *   - Validation errors (400) and rate limits (429) return standard JSON.
 *   - Successful pipeline start returns an NDJSON stream (application/x-ndjson).
 *
 * Guest users are rate-limited to 3 generations per 5 minutes per IP.
 * Authenticated users have no rate limit (in v0.0.x).
 *
 * @module api/generate
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateWithStreaming, serializeEvent } from "@/lib/stream-generation";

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
 * POST handler for the streaming generation pipeline.
 * Allows both authenticated and guest access.
 *
 * - Authenticated users: unlimited generations (for v0.0.x)
 * - Guest users: rate-limited to 3 per 5 minutes per IP
 *
 * Validation errors and rate limits return standard JSON responses.
 * Successful requests return an NDJSON stream with progressive events:
 * partial previews → verifying → complete/rejected.
 *
 * @param {NextRequest} req - Incoming request with JSON body containing "prompt"
 * @returns {Promise<Response>} NDJSON stream or JSON error response
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  const isGuest = !session?.user;

  let remaining: number | undefined;

  // Rate limit guests by IP
  if (isGuest) {
    const ip = getClientIp(req);
    const rateLimit = checkRateLimit(ip);

    if (!rateLimit.allowed) {
      const retryAfter = Math.ceil((rateLimit.resetAt - Date.now()) / 1000);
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

    remaining = rateLimit.remaining;
  }

  // Parse and validate request body
  let body: { prompt?: string; greetingText?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const { prompt, greetingText } = body;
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

  // Create NDJSON streaming response
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const trimmedGreeting = typeof greetingText === "string" ? greetingText.trim() : undefined;
        for await (const event of generateWithStreaming(prompt.trim(), trimmedGreeting || undefined)) {
          controller.enqueue(encoder.encode(serializeEvent(event)));
        }
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Generation pipeline error";
        controller.enqueue(
          encoder.encode(serializeEvent({ type: "error", message }))
        );
      } finally {
        controller.close();
      }
    },
  });

  const headers: Record<string, string> = {
    "Content-Type": "application/x-ndjson",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  };

  if (remaining !== undefined) {
    headers["X-Remaining-Generations"] = String(remaining);
  }

  return new Response(stream, { headers });
}
