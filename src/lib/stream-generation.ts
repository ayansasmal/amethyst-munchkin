/**
 * @fileoverview Server-side streaming image generation pipeline.
 * Async generator that yields {@link StreamEvent}s as the image
 * progresses through moderation → generation → verification.
 *
 * Uses OpenAI's streaming image API with partial_images for
 * progressive preview delivery.
 *
 * @module lib/stream-generation
 */

import openai from "./openai";
import { moderateText, moderateImage } from "./moderation";
import { buildCardPrompt } from "./card-prompt";
import type { StreamEvent } from "./stream-types";

/**
 * Number of partial preview images to request from OpenAI.
 * Range 0-3; higher values = more previews but slightly more bandwidth.
 */
const PARTIAL_IMAGE_COUNT = 2;

/**
 * Async generator that runs the full streaming generation pipeline.
 *
 * Pipeline steps:
 * 1. Layer 1 — Text moderation (yields `rejected` if unsafe)
 * 2. Layer 2 — Streaming image generation (yields `partial` events)
 * 3. Yields `verifying` when generation completes
 * 4. Layer 3 — Output image moderation (yields `complete` or `rejected`)
 *
 * @param {string} prompt - User's card description (pre-validated for length)
 * @param {string} [greetingText] - Optional explicit greeting text for accurate rendering
 * @yields {StreamEvent} Events for each pipeline stage
 */
export async function* generateWithStreaming(
  prompt: string,
  greetingText?: string
): AsyncGenerator<StreamEvent> {
  // Layer 1 — Input text moderation
  const textModeration = await moderateText(prompt);
  if (!textModeration.safe) {
    yield {
      type: "rejected",
      reason: textModeration.reason ?? "Content flagged by input moderation",
      failedAt: "input",
    };
    return;
  }

  // Layer 2 — Streaming image generation
  let finalB64: string | null = null;
  let partialIndex = 0;

  try {
    const stream = await openai.images.generate({
      model: "gpt-image-1",
      prompt: buildCardPrompt(prompt, greetingText),
      n: 1,
      size: "1024x1536",
      quality: "low",
      stream: true,
      partial_images: PARTIAL_IMAGE_COUNT,
    });

    for await (const event of stream) {
      if (event.type === "image_generation.partial_image") {
        // Partial preview — show immediately to user
        yield { type: "partial", index: partialIndex, b64: event.b64_json };
        partialIndex++;
      } else if (event.type === "image_generation.completed") {
        // Final full-quality image from generation
        finalB64 = event.b64_json;
      }
    }
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    if (errorMessage.includes("content_policy_violation")) {
      yield {
        type: "rejected",
        reason: "Image generation blocked by content policy",
        failedAt: "generation",
      };
      return;
    }

    yield { type: "error", message: `Generation failed: ${errorMessage}` };
    return;
  }

  if (!finalB64) {
    yield { type: "error", message: "No image data returned from generation" };
    return;
  }

  // Layer 3 — Output image moderation
  yield { type: "verifying" };

  const imageModeration = await moderateImage(finalB64);
  if (!imageModeration.safe) {
    yield {
      type: "rejected",
      reason: imageModeration.reason ?? "Image flagged by output moderation",
      failedAt: "output",
    };
    return;
  }

  yield { type: "complete", b64: finalB64 };
}

/**
 * Serializes a StreamEvent to an NDJSON line (JSON + newline).
 *
 * @param {StreamEvent} event - The event to serialize
 * @returns {string} JSON string followed by a newline character
 */
export function serializeEvent(event: StreamEvent): string {
  return JSON.stringify(event) + "\n";
}
