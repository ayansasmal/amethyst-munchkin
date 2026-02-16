/**
 * @fileoverview Greeting card prompt builder for OpenAI image generation.
 * Transforms a user's simple description into a rich, art-directed prompt
 * that produces premium, print-ready greeting card artwork with integrated
 * hand-lettered typography, culturally intelligent imagery, and emotional warmth.
 *
 * The system prompt encodes card design conventions so users don't need
 * to be prompt engineers — they describe the occasion and feeling,
 * we handle the art direction.
 *
 * @module lib/card-prompt
 */

/** Maximum length for user input within the prompt (keeps total under 2000 chars) */
const MAX_USER_INPUT_LENGTH = 480;

/**
 * Builds an optimized image generation prompt for the OpenAI gpt-image-1 model.
 *
 * Transforms a user's casual card description into a richly art-directed prompt
 * that produces premium, print-ready greeting card artwork with integrated
 * hand-lettered typography, culturally intelligent imagery, and emotional warmth.
 *
 * Prompt engineering techniques used:
 * - **Role-as-medium framing**: Opens with concrete artifact description
 * - **Sectioned directives**: Uppercase labels prevent cross-contamination between concerns
 * - **Grounded art direction**: Observable visual properties, not vague adjectives
 * - **Conditional cultural intelligence**: Adapts without code-level occasion detection
 * - **Spatial percentages**: Precise layout guidance (8% margins, upper third)
 * - **Negative constraints**: Targets known gpt-image-1 failure modes
 *
 * @param {string} userPrompt - The user's description of the card they want,
 *   ranging from minimal ("birthday card") to detailed ("a warm Diwali celebration
 *   with golden diyas, rangoli patterns, and a family gathering under string lights")
 * @returns {string} Formatted prompt string ready for `openai.images.generate()`.
 *   Total length stays under 2000 characters.
 *
 * @example
 * ```ts
 * const prompt = buildCardPrompt("a birthday card for 38th birthday");
 * const response = await openai.images.generate({
 *   model: "gpt-image-1",
 *   prompt,
 *   size: "1024x1536",
 * });
 * ```
 */
export function buildCardPrompt(userPrompt: string): string {
  const trimmed = userPrompt.trim().slice(0, MAX_USER_INPUT_LENGTH);

  return `Design a premium greeting card front: ${trimmed}

MEDIUM: Watercolor and gouache illustration with gold foil accents. Hand-painted textures with soft blended edges and visible brushstrokes. Warm, luminous palette.

TYPOGRAPHY: Include a short, heartfelt greeting message that fits the occasion. Render the text as elegant hand-lettered calligraphy — flowing letterforms with natural stroke variation, decorative swashes, and subtle ink texture. The text must be spelled correctly, fully legible, and feel integral to the artwork, not overlaid.

COMPOSITION: Portrait orientation (5:7 ratio). The greeting text occupies roughly the upper or center third. Illustrations frame and support the text organically — florals, motifs, or scenic elements that grow around the lettering. Leave a quiet margin of at least 8% on all sides for print bleed. No text or important detail within the margin.

CULTURAL DETAIL: If the occasion is cultural or religious, depict its authentic visual symbols with reverence and richness — correct iconography, traditional color palettes, and meaningful motifs. Avoid stereotypes or superficial decoration.

EMOTIONAL TONE: The card should feel like a treasured keepsake — intimate, warm, and crafted with care. Evoke the specific emotion of the occasion: joy for celebrations, serenity for sympathy, gratitude for thank-you, reverence for religious occasions.

QUALITY: Ultra-clean artwork suitable for physical printing at 300 DPI. No visual artifacts, no cut-off elements, no blurry regions. Crisp linework where present. Solid, unblemished background.`;
}
