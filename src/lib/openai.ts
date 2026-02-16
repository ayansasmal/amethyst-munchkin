/**
 * @fileoverview OpenAI client singleton for Amethyst Munchkin.
 * Provides a single shared OpenAI instance used across all API routes
 * for moderation, image generation, and vision analysis.
 *
 * @module lib/openai
 */

import OpenAI from "openai";

/**
 * Singleton OpenAI client instance.
 * Reads the API key from the OPENAI_API_KEY environment variable.
 * Used for:
 * - Text moderation (omni-moderation-latest)
 * - Image generation (gpt-image-1-mini)
 * - Vision analysis (gpt-4o-mini)
 */
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default openai;
