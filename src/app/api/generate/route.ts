/**
 * @fileoverview Image generation API route with full moderation pipeline.
 * Runs all three moderation layers: input text → generation → output vision.
 *
 * POST /api/generate
 * Body: { "prompt": "string" }
 * Response: { "success": boolean, "imageBase64"?: string, "error"?: string, "failedAt"?: string }
 *
 * @module api/generate
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { generateWithModeration } from "@/lib/moderation";

/** Maximum prompt length in characters */
const MAX_PROMPT_LENGTH = 2000;

/**
 * POST handler for the full generation pipeline.
 * Requires authentication. Runs the prompt through all three moderation layers:
 * 1. Layer 1 — Text moderation (strict thresholds)
 * 2. Layer 2 — Image generation with built-in content policy
 * 3. Layer 3 — Vision-based output moderation
 *
 * @param {NextRequest} req - Incoming request with JSON body containing "prompt"
 * @returns {Promise<NextResponse>} JSON response with generation result
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
      { error: `Prompt exceeds maximum length of ${MAX_PROMPT_LENGTH} characters` },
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
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      imageBase64: result.imageBase64,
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
