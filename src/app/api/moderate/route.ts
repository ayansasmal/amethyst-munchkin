/**
 * @fileoverview Text moderation API route.
 * Standalone endpoint for checking text content safety via Layer 1 moderation.
 *
 * POST /api/moderate
 * Body: { "text": "string" }
 * Response: { "safe": boolean, "reason"?: string, "scores"?: object }
 *
 * @module api/moderate
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { moderateText } from "@/lib/moderation";

/**
 * POST handler for text moderation.
 * Requires authentication. Runs the input through Layer 1 (OpenAI Moderation API)
 * with strict thresholds.
 *
 * @param {NextRequest} req - Incoming request with JSON body containing "text"
 * @returns {Promise<NextResponse>} JSON response with moderation result
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const { text } = body;
  if (!text || typeof text !== "string" || text.trim().length === 0) {
    return NextResponse.json(
      { error: "Missing or empty 'text' field" },
      { status: 400 }
    );
  }

  if (text.length > 5000) {
    return NextResponse.json(
      { error: "Text exceeds maximum length of 5000 characters" },
      { status: 400 }
    );
  }

  try {
    const result = await moderateText(text.trim());
    return NextResponse.json(result);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Moderation service error";
    return NextResponse.json(
      { error: `Moderation failed: ${message}` },
      { status: 500 }
    );
  }
}
