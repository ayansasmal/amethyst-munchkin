# 🎨 OpenAI Image Generation Integration

## Overview

OpenAI's GPT Image API generates the custom card designs from user prompts and reference photos. We use it as a stateless API call — no data retention on our side.

**Privacy Guarantees**:
- OpenAI does NOT train on API data by default
- 30-day retention for abuse monitoring (ZDR available for qualifying use cases)
- DPA (Data Processing Agreement) available for GDPR compliance
- Data residency options: US, EU, UK, Japan, India, and more

---

## Models & Pricing (Feb 2026)

| Model | Quality | Cost/Image | Best For |
|---|---|---|---|
| **GPT Image 1 Mini** | Low | $0.005 | Testing, iteration |
| **GPT Image 1 Mini** | Medium | $0.02 | Standard cards |
| **GPT Image 1.5** | Medium | $0.04 | Good quality cards |
| **GPT Image 1.5** | High | $0.20 | Premium "gallery-worthy" |
| DALL·E 3 | Standard | $0.04 | Legacy, still solid |
| DALL·E 3 | HD | $0.08 | Legacy HD |
| DALL·E 2 | 1024×1024 | $0.02 | Ultra-cheap testing |

### Recommended Strategy
- **Development**: GPT Image 1 Mini (Low) — $0.005/image, ~1,000 images for $5
- **Standard tier**: GPT Image 1 Mini (Medium) — $0.02/image
- **Premium tier**: GPT Image 1.5 (High) — $0.20/image

---

## Setup

### 1. Get API Access
```
https://platform.openai.com/signup
→ Add $5 (minimum) for full API access
→ Or: Azure free tier ($200 credits for 30 days)
→ Generate API key: Settings → API Keys → Create new secret key
```

### 2. Install SDK
```bash
npm install openai
```

### 3. Environment
```env
OPENAI_API_KEY=sk-...
OPENAI_ORG_ID=org-...         # Optional
OPENAI_IMAGE_MODEL=gpt-image-1-mini  # Default model
```

---

## Core Service

### `services/openai.ts`
```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  organization: process.env.OPENAI_ORG_ID,
});

// Card dimensions for print (5x7 inches at 300 DPI = 1500x2100)
// API supports: 1024x1024, 1024x1536, 1536x1024
// We'll use 1024x1536 (portrait) — closest to 5:7 ratio
const CARD_SIZE = '1024x1536' as const;

export interface CardGenerationRequest {
  occasion: string;           // "Christmas", "Diwali", "Birthday"
  style: string;              // "watercolor", "photorealistic", "illustration"
  sceneDescription: string;   // "family on snowy cabin porch"
  referencePhotoUrl?: string; // Cloudinary URL of uploaded photo (for hybrid)
  culturalContext?: string;   // "Hindu festival of lights", "Korean Chuseok"
  language?: string;          // "en", "hi", "ko" for text on card
  quality?: 'low' | 'medium' | 'high';
  model?: string;
}

export interface CardGenerationResult {
  imageUrl: string;           // URL of generated image
  revisedPrompt?: string;     // OpenAI's revised prompt (for debugging)
  model: string;
  quality: string;
  estimatedCost: number;
}

/**
 * Generate a card image using OpenAI's image generation API.
 */
export async function generateCardImage(
  request: CardGenerationRequest
): Promise<CardGenerationResult> {
  const model = request.model || process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1-mini';
  const quality = request.quality || 'medium';

  const prompt = buildCardPrompt(request);

  try {
    const response = await openai.images.generate({
      model,
      prompt,
      n: 1,
      size: CARD_SIZE,
      quality,
      response_format: 'url',  // Returns a temporary URL (valid ~1 hour)
    });

    const imageUrl = response.data[0]?.url;
    if (!imageUrl) {
      throw new Error('No image URL in OpenAI response');
    }

    return {
      imageUrl,
      revisedPrompt: response.data[0]?.revised_prompt,
      model,
      quality,
      estimatedCost: estimateCost(model, quality),
    };
  } catch (error: any) {
    // Handle specific OpenAI errors
    if (error.code === 'content_policy_violation') {
      throw new Error('Image generation blocked by content policy. Please modify your description.');
    }
    if (error.code === 'rate_limit_exceeded') {
      throw new Error('Too many requests. Please try again in a moment.');
    }
    throw error;
  }
}

/**
 * Generate card with reference photo (hybrid mode).
 * Uses vision input to understand the photo, then generates card.
 */
export async function generateHybridCard(
  request: CardGenerationRequest & { referencePhotoUrl: string }
): Promise<CardGenerationResult> {
  const model = request.model || 'gpt-image-1';  // Need full model for vision
  const quality = request.quality || 'medium';

  const prompt = buildHybridPrompt(request);

  // For hybrid generation, we use the chat completions endpoint
  // with vision to understand the photo, then generate the card
  const response = await openai.images.edit({
    model,
    image: request.referencePhotoUrl,  // Reference photo from Cloudinary
    prompt,
    n: 1,
    size: CARD_SIZE,
  });

  const imageUrl = response.data[0]?.url;
  if (!imageUrl) {
    throw new Error('No image URL in OpenAI response');
  }

  return {
    imageUrl,
    revisedPrompt: response.data[0]?.revised_prompt,
    model,
    quality,
    estimatedCost: estimateCost(model, quality),
  };
}

export default openai;
```

---

## Prompt Engineering

### `utils/prompts.ts`
```typescript
import { CardGenerationRequest } from '../services/openai';

/**
 * Build an optimized prompt for card image generation.
 * This is where the "secret sauce" lives — prompt quality directly
 * impacts card quality and customer satisfaction.
 */
export function buildCardPrompt(request: CardGenerationRequest): string {
  const parts: string[] = [];

  // Base instruction
  parts.push(
    `Create a beautiful greeting card design in ${request.style} style ` +
    `for ${request.occasion}.`
  );

  // Scene description
  if (request.sceneDescription) {
    parts.push(`The scene shows: ${request.sceneDescription}.`);
  }

  // Cultural context
  if (request.culturalContext) {
    parts.push(`Cultural context: ${request.culturalContext}. Ensure culturally authentic elements, colors, and symbolism.`);
  }

  // Style-specific instructions
  const styleInstructions = getStyleInstructions(request.style);
  parts.push(styleInstructions);

  // Occasion-specific elements
  const occasionElements = getOccasionElements(request.occasion);
  parts.push(occasionElements);

  // Technical requirements
  parts.push(
    'The image should be a complete card front design, portrait orientation (5:7 ratio). ' +
    'Leave appropriate space at bottom or inside for a personal message. ' +
    'Use high-quality, print-ready aesthetics with vibrant colors. ' +
    'Do NOT include any text, titles, or writing on the card — the message will be added separately.'
  );

  return parts.join('\n\n');
}

export function buildHybridPrompt(
  request: CardGenerationRequest & { referencePhotoUrl: string }
): string {
  return [
    buildCardPrompt(request),
    '',
    'IMPORTANT: Incorporate the people from the reference photo naturally into the scene. ',
    'Their faces and likenesses should be recognizable but artistically blended into the ',
    `${request.style} style of the card. The result should look like a professionally `,
    'commissioned illustration, not a photo collage.',
  ].join('\n');
}

function getStyleInstructions(style: string): string {
  const styles: Record<string, string> = {
    watercolor: 'Use soft watercolor painting technique with gentle color blending, visible brush strokes, and a dreamy, artistic quality. Light washes with occasional saturated accents.',
    photorealistic: 'Create a photorealistic scene with natural lighting, realistic textures, and cinematic composition. Should look like a professional photograph.',
    illustration: 'Use a warm, modern illustration style similar to high-end children\'s book art. Bold colors, clean lines, charming details.',
    minimalist: 'Clean, minimalist design with lots of white space. Simple geometric shapes, limited color palette (2-3 colors max), elegant typography space.',
    retro: 'Vintage retro style with warm tones, halftone dots, mid-century modern aesthetics. Think 1950s greeting card charm.',
    anime: 'Studio Ghibli-inspired art style with beautiful detailed backgrounds, soft lighting, and whimsical atmosphere.',
  };
  return styles[style] || styles.illustration;
}

function getOccasionElements(occasion: string): string {
  const occasions: Record<string, string> = {
    christmas: 'Include seasonal elements: snow, warm lighting, evergreen trees, cozy atmosphere. Color palette: deep reds, greens, gold, warm whites.',
    diwali: 'Include diyas (oil lamps), rangoli patterns, marigold flowers, sparklers. Color palette: deep purple, gold, orange, magenta. Warm, luminous lighting.',
    eid: 'Include crescent moon, lanterns, geometric Islamic patterns, dates/sweets. Color palette: emerald green, gold, deep blue, white. Elegant and serene.',
    'lunar-new-year': 'Include red lanterns, plum blossoms, traditional patterns. Color palette: auspicious red, gold, pink. Festive and prosperous feel.',
    birthday: 'Celebratory and joyful atmosphere. Can include subtle party elements but keep elegant. Warm, happy color palette.',
    'mothers-day': 'Soft, warm, nurturing atmosphere. Flowers (not just roses — diverse blooms). Gentle color palette with pinks, lavenders, soft greens.',
    wedding: 'Elegant and romantic. Soft lighting, floral elements, luxurious feel. Color palette: ivory, gold, blush pink, sage green.',
    holi: 'Vibrant explosion of colors — gulal powder, water balloons, people celebrating. Every color of the rainbow. Energetic and joyful.',
    raksha_bandhan: 'Include rakhi thread, sweets, brother-sister bond themes. Warm family atmosphere. Gold, red, saffron colors.',
    thanksgiving: 'Autumn harvest theme: pumpkins, fall leaves, warm gathering scene. Color palette: burnt orange, deep red, gold, brown.',
  };
  return occasions[occasion.toLowerCase().replace(/\s+/g, '-')] || 'Create an appropriate, festive atmosphere for the occasion.';
}
```

---

## Cost Estimation Helper

```typescript
/**
 * Estimate cost per image generation for billing/analytics.
 */
export function estimateCost(model: string, quality: string): number {
  const costs: Record<string, Record<string, number>> = {
    'gpt-image-1-mini': { low: 0.005, medium: 0.02, high: 0.052 },
    'gpt-image-1': { low: 0.011, medium: 0.042, high: 0.167 },
    'gpt-image-1.5': { low: 0.009, medium: 0.04, high: 0.20 },
    'dall-e-3': { standard: 0.04, hd: 0.08 },
    'dall-e-2': { standard: 0.02 },
  };
  return costs[model]?.[quality] || 0.04; // Default fallback
}
```

---

## Worker: Card Generation Pipeline

### `workers/cardGenerator.ts`
```typescript
import { SQSEvent } from 'aws-lambda';
import { generateCardImage, generateHybridCard } from '../services/openai';
import { uploadGeneratedCard, getFaceCropUrl } from '../services/cloudinaryTransform';
import { updateOrderStatus } from '../models/order';

interface CardGenerationJob {
  orderId: string;
  occasion: string;
  style: string;
  sceneDescription: string;
  uploadedPhotoId?: string;  // Cloudinary public_id
  culturalContext?: string;
  quality: 'low' | 'medium' | 'high';
  attempt: number;           // For retry tracking
}

/**
 * SQS-triggered Lambda worker.
 * Processes card generation jobs asynchronously.
 */
export async function handler(event: SQSEvent) {
  for (const record of event.Records) {
    const job: CardGenerationJob = JSON.parse(record.body);

    try {
      await updateOrderStatus(job.orderId, 'generating');

      let result;

      if (job.uploadedPhotoId) {
        // Hybrid mode: use uploaded photo as reference
        const referenceUrl = getFaceCropUrl(job.uploadedPhotoId);
        result = await generateHybridCard({
          ...job,
          referencePhotoUrl: referenceUrl,
        });
      } else {
        // Pure AI generation
        result = await generateCardImage(job);
      }

      // Upload generated image to Cloudinary (separate from user uploads)
      const generatedPublicId = await uploadGeneratedCard(
        result.imageUrl,
        job.orderId
      );

      // Update order with generated card details
      await updateOrderStatus(job.orderId, 'preview_ready', {
        generatedImageId: generatedPublicId,
        aiModel: result.model,
        aiQuality: result.quality,
        aiCost: result.estimatedCost,
        revisedPrompt: result.revisedPrompt,
      });

    } catch (error: any) {
      console.error(`Card generation failed for order ${job.orderId}:`, error);

      if (job.attempt < 3) {
        // Retry logic handled by SQS visibility timeout + DLQ
        throw error; // Re-throw to let SQS retry
      }

      await updateOrderStatus(job.orderId, 'generation_failed', {
        error: error.message,
      });
    }
  }
}
```

---

## Rate Limiting & Error Handling

### OpenAI Rate Limits (with $5+ deposit)
| Limit Type | Value |
|---|---|
| Requests per minute (RPM) | 5-7 (Tier 1) |
| Images per minute | 5-7 |

For MVP this is fine. As you scale, higher tiers unlock automatically based on spend.

### Retry Strategy
```typescript
import { setTimeout } from 'timers/promises';

async function generateWithRetry(
  request: CardGenerationRequest,
  maxRetries = 3
): Promise<CardGenerationResult> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await generateCardImage(request);
    } catch (error: any) {
      if (error.code === 'rate_limit_exceeded' && attempt < maxRetries) {
        const waitMs = Math.pow(2, attempt) * 1000; // Exponential backoff
        console.log(`Rate limited. Retrying in ${waitMs}ms...`);
        await setTimeout(waitMs);
        continue;
      }
      throw error;
    }
  }
  throw new Error('Max retries exceeded');
}
```

---

## Testing Tips

1. **Start with DALL·E 2** at $0.016/image for initial prompt testing
2. **Use `low` quality** during development — switch to `medium`/`high` for demos
3. **Log revised prompts** — OpenAI sometimes modifies your prompt; comparing helps improve yours
4. **Cache prompt→result mappings** in dev — avoid regenerating the same test card repeatedly
5. **Set spending limits** in OpenAI dashboard: Settings → Billing → Usage limits

### Quick Test Script
```typescript
// scripts/test-generation.ts
import { generateCardImage } from '../src/services/openai';

async function test() {
  const result = await generateCardImage({
    occasion: 'Diwali',
    style: 'watercolor',
    sceneDescription: 'A family lighting diyas on their porch, warm golden glow',
    culturalContext: 'Hindu festival of lights, celebrating the triumph of light over darkness',
    quality: 'low',  // Cheap for testing
  });

  console.log('Generated image URL:', result.imageUrl);
  console.log('Cost:', `$${result.estimatedCost}`);
  console.log('Revised prompt:', result.revisedPrompt);
}

test().catch(console.error);
```

---

## MVP v0.0.1 Implementation

### Current API Route (`/api/generate`)

The generation pipeline runs synchronously in a Next.js API route:

```typescript
POST /api/generate
Body: { "prompt": "A festive Diwali greeting card with diyas and rangoli" }
Response: { "success": true, "imageBase64": "..." }
```

### Three-Layer Moderation Pipeline

| Layer | Tool | Purpose | Threshold |
|---|---|---|---|
| 1 — Input | `omni-moderation-latest` | Text safety check | Any score > 0.3 = reject |
| 2 — Generation | `gpt-image-1` built-in | Content policy filter | Automatic |
| 3 — Output | `gpt-4o-mini` vision | Image safety analysis | Structured JSON verdict |

**Strict threshold rationale**: The default OpenAI threshold is ~0.8. We use 0.3 because this is a physical product mailed to someone's home — false positives (over-rejection) are strongly preferred over false negatives.

### Standalone Moderation Endpoints

- `POST /api/moderate` — Text-only moderation (Layer 1)
- `POST /api/moderate-image` — Image-only moderation (Layer 3)

### Migration to Production
- The moderation pipeline logic (`src/lib/moderation.ts`) will move to `apps/api/src/services/openai.ts`
- Synchronous API route → SQS-triggered Lambda worker with 120s timeout
- Base64 response → Cloudinary upload + CDN URL
