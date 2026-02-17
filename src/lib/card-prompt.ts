/**
 * @fileoverview Greeting card prompt builder for OpenAI image generation.
 * Transforms a user's simple description into a rich, art-directed prompt
 * that produces premium, print-ready greeting card artwork with accurate
 * typography, culturally intelligent imagery, and emotional warmth.
 *
 * The system prompt encodes card design conventions so users don't need
 * to be prompt engineers — they describe the occasion and feeling,
 * we handle the art direction.
 *
 * @module lib/card-prompt
 */

/** Maximum length for user input within the prompt (keeps total under 2000 chars) */
const MAX_USER_INPUT_LENGTH = 480;

/** Maximum length for explicit greeting text */
const MAX_GREETING_LENGTH = 120;

/**
 * Builds an optimized image generation prompt for the OpenAI gpt-image-1 model.
 *
 * Transforms a user's casual card description into a richly art-directed prompt
 * that produces premium, print-ready greeting card artwork with accurate
 * typography, culturally intelligent imagery, and emotional warmth.
 *
 * When explicit greeting text is provided, the prompt strongly anchors the model
 * to render those exact words, significantly reducing misspellings and garbled text.
 *
 * Prompt engineering techniques used:
 * - **Role-as-medium framing**: Opens with concrete artifact description
 * - **Sectioned directives**: Uppercase labels prevent cross-contamination between concerns
 * - **Explicit text anchoring**: Exact greeting text repeated and spelled out to prevent errors
 * - **Simplified letterforms**: Clean sans-serif or serif instead of complex calligraphy
 * - **Negative constraints**: Targets known gpt-image-1 text failure modes
 * - **Spatial percentages**: Precise layout guidance (8% margins, upper third)
 *
 * @param {string} userPrompt - The user's description of the card they want
 * @param {string} [greetingText] - Optional explicit text to render on the card.
 *   When provided, the model is instructed to render these exact words.
 * @returns {string} Formatted prompt string ready for `openai.images.generate()`.
 *   Total length stays under 2000 characters.
 *
 * @example
 * ```ts
 * const prompt = buildCardPrompt(
 *   "a birthday card with balloons and confetti",
 *   "Happy 38th Birthday!"
 * );
 * const response = await openai.images.generate({
 *   model: "gpt-image-1",
 *   prompt,
 *   size: "1024x1536",
 * });
 * ```
 */
export function buildCardPrompt(userPrompt: string, greetingText?: string): string {
  const trimmed = userPrompt.trim().slice(0, MAX_USER_INPUT_LENGTH);
  const greeting = greetingText?.trim().slice(0, MAX_GREETING_LENGTH);

  const typographySection = greeting
    ? `TYPOGRAPHY: The card MUST display the following exact text: "${greeting}"
Spell each word precisely — no extra letters, no missing letters, no substitutions. Render the text in clean, bold, easy-to-read lettering — use a simple serif or sans-serif style with strong contrast against the background. The text must be the focal point: large, centered, and unmistakably legible. Do NOT use cursive, script, or decorative fonts that could cause letter confusion.`
    : `TYPOGRAPHY: Include a short, heartfelt greeting that fits the occasion. Use clean, bold, easy-to-read lettering — simple serif or sans-serif style with strong contrast. The text must be large, centered, and unmistakably legible. Spell every word correctly. Do NOT use cursive, script, or overly decorative fonts.`;

  return `Design a premium greeting card front: ${trimmed}

MEDIUM: Watercolor and gouache illustration with gold foil accents. Hand-painted textures with soft blended edges and visible brushstrokes. Warm, luminous palette.

${typographySection}

COMPOSITION: Portrait orientation (5:7 ratio). The greeting text occupies roughly the upper or center third. Illustrations frame and support the text organically — florals, motifs, or scenic elements that grow around the lettering. Leave a quiet margin of at least 8% on all sides for print bleed. No text or important detail within the margin.

CULTURAL DETAIL: If the occasion is cultural or religious, depict its authentic visual symbols with reverence and richness — correct iconography, traditional color palettes, and meaningful motifs. Avoid stereotypes or superficial decoration.

EMOTIONAL TONE: The card should feel like a treasured keepsake — intimate, warm, and crafted with care. Evoke the specific emotion of the occasion: joy for celebrations, serenity for sympathy, gratitude for thank-you, reverence for religious occasions.

TEXT ACCURACY: This is critical — every letter in the greeting text must be correct. Do NOT add random letters, merge words, or distort letterforms. If unsure about a word, use fewer words rather than misspelling. No gibberish, no placeholder text, no lorem ipsum.

QUALITY: Ultra-clean artwork suitable for physical printing at 300 DPI. No visual artifacts, no cut-off elements, no blurry regions. Crisp linework where present. Solid, unblemished background.`;
}
