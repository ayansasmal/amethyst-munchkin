/**
 * @fileoverview Three-layer moderation pipeline for Amethyst Munchkin.
 *
 * Implements a strict, non-tolerant safety system:
 * - **Layer 1**: Input text moderation via OpenAI Moderation API (omni-moderation-latest)
 * - **Layer 2**: Generation-time content policy (built into gpt-image-1-mini)
 * - **Layer 3**: Output image analysis via gpt-4o-mini vision
 *
 * @module lib/moderation
 */

import openai from "./openai";
import { buildCardPrompt } from "./card-prompt";

/**
 * Strict threshold for category scores.
 * Any score above this triggers rejection — well below OpenAI's default ~0.8.
 */
const STRICT_THRESHOLD = 0.3;

/**
 * Result of a moderation check.
 */
export interface ModerationResult {
  /** Whether the content passed all safety checks */
  safe: boolean;
  /** Human-readable reason for rejection, if unsafe */
  reason?: string;
  /** Which moderation layer flagged the content */
  layer?: "input" | "generation" | "output";
  /** Raw category scores from Layer 1 (input moderation only) */
  scores?: Record<string, number>;
}

/**
 * Result of the full generation pipeline.
 */
export interface GenerationResult {
  /** Whether generation succeeded and passed all safety checks */
  success: boolean;
  /** Base64-encoded image data (PNG), if successful */
  imageBase64?: string;
  /** Error or rejection reason, if unsuccessful */
  error?: string;
  /** Which moderation layer caused the failure */
  failedAt?: "input" | "generation" | "output";
}

/**
 * Result of vision-based image moderation.
 */
interface VisionAnalysis {
  /** Whether the image is safe for a greeting card */
  safe: boolean;
  /** Reason the image was flagged, if unsafe */
  reason?: string;
}

/**
 * Layer 1 — Input text moderation.
 *
 * Sends the prompt to OpenAI's Moderation API with strict thresholds.
 * Rejects if ANY category is flagged OR has a score above {@link STRICT_THRESHOLD}.
 *
 * @param {string} text - The user's prompt text to check
 * @returns {Promise<ModerationResult>} Moderation result with safety verdict
 */
export async function moderateText(text: string): Promise<ModerationResult> {
  const response = await openai.moderations.create({
    model: "omni-moderation-latest",
    input: text,
  });

  const result = response.results[0];

  // Reject if any category is explicitly flagged
  if (result.flagged) {
    const flaggedCategories = Object.entries(result.categories)
      .filter(([, flagged]) => flagged)
      .map(([category]) => category);

    return {
      safe: false,
      reason: `Content flagged in categories: ${flaggedCategories.join(", ")}`,
      layer: "input",
      scores: result.category_scores as unknown as Record<string, number>,
    };
  }

  // Strict threshold check — reject if any score exceeds 0.3
  const highScores = Object.entries(
    result.category_scores as unknown as Record<string, number>
  ).filter(([, score]) => score > STRICT_THRESHOLD);

  if (highScores.length > 0) {
    const categories = highScores
      .map(([cat, score]) => `${cat} (${(score * 100).toFixed(1)}%)`)
      .join(", ");

    return {
      safe: false,
      reason: `Content exceeded strict safety threshold in: ${categories}`,
      layer: "input",
      scores: result.category_scores as unknown as Record<string, number>,
    };
  }

  return {
    safe: true,
    scores: result.category_scores as unknown as Record<string, number>,
  };
}

/**
 * Layer 3 — Output image moderation via vision.
 *
 * Sends the generated image to gpt-4o-mini for analysis.
 * Uses a strict prompt to detect violence, nudity, hate symbols,
 * or anything unsuitable for a greeting card.
 *
 * @param {string} imageBase64 - Base64-encoded image data (PNG)
 * @returns {Promise<ModerationResult>} Moderation result with safety verdict
 */
export async function moderateImage(
  imageBase64: string
): Promise<ModerationResult> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a strict content safety analyzer for a greeting card service.
Analyze the image and determine if it is safe for use on a physical greeting card.

Reject the image if it contains ANY of the following:
- Violence, weapons, or blood
- Nudity or sexually suggestive content
- Hate symbols, slurs, or discriminatory imagery
- Drug use or paraphernalia
- Profanity or offensive text
- Disturbing, grotesque, or horror imagery
- Political propaganda or extremist content
- Anything unsuitable for a family-friendly greeting card

Respond with ONLY valid JSON (no markdown, no code fences):
{"safe": true} or {"safe": false, "reason": "brief explanation"}`,
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Analyze this image for greeting card safety:",
          },
          {
            type: "image_url",
            image_url: {
              url: `data:image/png;base64,${imageBase64}`,
            },
          },
        ],
      },
    ],
    max_tokens: 150,
    temperature: 0,
  });

  const content = response.choices[0]?.message?.content?.trim() ?? "";

  try {
    const analysis: VisionAnalysis = JSON.parse(content);
    return {
      safe: analysis.safe,
      reason: analysis.reason,
      layer: analysis.safe ? undefined : "output",
    };
  } catch {
    // If vision model returns unparseable response, fail safe (reject)
    return {
      safe: false,
      reason: "Unable to verify image safety — rejected as precaution",
      layer: "output",
    };
  }
}

/**
 * Full three-layer generation pipeline.
 *
 * 1. Layer 1: Moderate input text
 * 2. Layer 2: Generate image with gpt-image-1-mini (built-in content policy)
 * 3. Layer 3: Moderate output image with gpt-4o-mini vision
 *
 * @param {string} prompt - The user's image generation prompt
 * @returns {Promise<GenerationResult>} Generation result with image data or error
 */
export async function generateWithModeration(
  prompt: string
): Promise<GenerationResult> {
  // Layer 1 — Input text moderation
  const textModeration = await moderateText(prompt);
  if (!textModeration.safe) {
    return {
      success: false,
      error: textModeration.reason,
      failedAt: "input",
    };
  }

  // Layer 2 — Image generation (built-in content policy)
  let imageBase64: string;
  try {
    const response = await openai.images.generate({
      model: "gpt-image-1",
      prompt: buildCardPrompt(prompt),
      n: 1,
      size: "1024x1536",
      quality: "low",
    });

    const imageData = response.data?.[0]?.b64_json;
    if (!imageData) {
      return {
        success: false,
        error: "No image data returned from generation",
        failedAt: "generation",
      };
    }
    imageBase64 = imageData;
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    // Handle OpenAI content policy violation
    if (errorMessage.includes("content_policy_violation")) {
      return {
        success: false,
        error: "Image generation blocked by content policy",
        failedAt: "generation",
      };
    }

    return {
      success: false,
      error: `Generation failed: ${errorMessage}`,
      failedAt: "generation",
    };
  }

  // Layer 3 — Output image moderation
  const imageModeration = await moderateImage(imageBase64);
  if (!imageModeration.safe) {
    return {
      success: false,
      error: imageModeration.reason,
      failedAt: "output",
    };
  }

  return {
    success: true,
    imageBase64,
  };
}
