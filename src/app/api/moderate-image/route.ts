/**
 * @fileoverview Image moderation API route.
 * Standalone endpoint for checking image safety via Layer 3 (vision) moderation.
 *
 * POST /api/moderate-image
 * Body: { "imageBase64": "string" }
 * Response: { "safe": boolean, "reason"?: string }
 *
 * @module api/moderate-image
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { moderateImage } from "@/lib/moderation";

/** Maximum allowed base64 image size (10MB decoded) */
const MAX_IMAGE_SIZE = 10 * 1024 * 1024 * 1.37; // ~13.7MB base64 for 10MB image

/**
 * POST handler for image moderation.
 * Requires authentication. Sends image to gpt-4o-mini vision for safety analysis.
 *
 * @param {NextRequest} req - Incoming request with JSON body containing "imageBase64"
 * @returns {Promise<NextResponse>} JSON response with moderation result
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { imageBase64?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const { imageBase64 } = body;
  if (
    !imageBase64 ||
    typeof imageBase64 !== "string" ||
    imageBase64.trim().length === 0
  ) {
    return NextResponse.json(
      { error: "Missing or empty 'imageBase64' field" },
      { status: 400 }
    );
  }

  if (imageBase64.length > MAX_IMAGE_SIZE) {
    return NextResponse.json(
      { error: "Image exceeds maximum size of 10MB" },
      { status: 400 }
    );
  }

  try {
    const result = await moderateImage(imageBase64.trim());
    return NextResponse.json(result);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Image moderation service error";
    return NextResponse.json(
      { error: `Image moderation failed: ${message}` },
      { status: 500 }
    );
  }
}
