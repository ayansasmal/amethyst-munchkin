# 🖥️ Frontend Implementation Guide

## Stack
- **Next.js 14+** (App Router)
- **React 18+** with TypeScript
- **Tailwind CSS** for styling
- **Stripe Elements** for payments
- **Cloudinary Upload Widget** for direct uploads

---

## Page Structure

```
app/
├── (marketing)/
│   ├── page.tsx                  # Landing page
│   ├── pricing/page.tsx          # Pricing tiers
│   └── how-it-works/page.tsx     # Explainer
│
├── (auth)/
│   ├── login/page.tsx
│   ├── signup/page.tsx
│   └── layout.tsx                # Auth layout (no sidebar)
│
├── (dashboard)/
│   ├── layout.tsx                # Dashboard layout with sidebar
│   ├── page.tsx                  # Dashboard home (recent cards, upcoming dates)
│   ├── cards/
│   │   ├── page.tsx              # My cards list
│   │   └── [id]/page.tsx         # Card detail / preview
│   ├── orders/
│   │   ├── page.tsx              # Order history
│   │   └── [id]/page.tsx         # Order tracking
│   ├── addresses/page.tsx        # Address book
│   ├── dates/page.tsx            # Important dates (Phase 2)
│   └── settings/page.tsx         # Account settings, privacy
│
├── create/
│   ├── page.tsx                  # Card creation wizard - Step 1 (occasion + style)
│   ├── upload/page.tsx           # Step 2: Upload photos (or skip)
│   ├── design/page.tsx           # Step 3: Scene description + generate
│   ├── preview/page.tsx          # Step 4: Review AI result
│   ├── message/page.tsx          # Step 5: Add personal message
│   └── checkout/page.tsx         # Step 6: Address + payment
│
└── api/                          # Next.js API routes (proxy to backend)
    └── [...proxy]/route.ts       # Optional: proxy to Lambda backend
```

---

## Card Creation Flow (Key UX)

### Step 1: Choose Occasion & Style
```tsx
// create/page.tsx
const occasions = [
  { id: 'christmas', label: 'Christmas', emoji: '🎄' },
  { id: 'diwali', label: 'Diwali', emoji: '🪔' },
  { id: 'eid', label: 'Eid', emoji: '🌙' },
  { id: 'lunar-new-year', label: 'Lunar New Year', emoji: '🧧' },
  { id: 'birthday', label: 'Birthday', emoji: '🎂' },
  { id: 'wedding', label: 'Wedding', emoji: '💒' },
  // ... more
];

const styles = [
  { id: 'watercolor', label: 'Watercolor', preview: '/styles/watercolor.jpg' },
  { id: 'illustration', label: 'Illustration', preview: '/styles/illustration.jpg' },
  { id: 'photorealistic', label: 'Photorealistic', preview: '/styles/photo.jpg' },
  { id: 'minimalist', label: 'Minimalist', preview: '/styles/minimal.jpg' },
  { id: 'anime', label: 'Anime/Ghibli', preview: '/styles/anime.jpg' },
  // ... more
];
```

### Step 2: Upload Photos (Optional)
```tsx
// create/upload/page.tsx
// Uses the PhotoUploader component from 03-CLOUDINARY-INTEGRATION.md

<PhotoUploader
  onUploadComplete={(result) => {
    setUploadedPhotos(prev => [...prev, {
      publicId: result.public_id,
      previewUrl: result.secure_url,
      faceThumbnail: result.eager?.[0]?.secure_url,
    }]);
  }}
  maxFiles={5}
/>

// "Skip" button for pure AI generation
<button onClick={() => router.push('/create/design')}>
  Skip — Use AI Only
</button>
```

### Step 3: Describe Your Scene
```tsx
// create/design/page.tsx
// Free-text input with suggestions

<textarea
  placeholder="Describe your dream card scene...
  Example: My family gathered around a fireplace in a cozy cabin,
  snow falling outside, our golden retriever wearing a Santa hat"
  value={sceneDescription}
  onChange={(e) => setSceneDescription(e.target.value)}
  rows={4}
/>

// Quick suggestion chips
<div className="flex gap-2 flex-wrap">
  {suggestions.map(s => (
    <button
      key={s}
      onClick={() => setSceneDescription(s)}
      className="px-3 py-1 rounded-full bg-gray-100 text-sm"
    >
      {s}
    </button>
  ))}
</div>

// Quality tier selection
<div>
  <label>Card Quality</label>
  <select value={quality} onChange={(e) => setQuality(e.target.value)}>
    <option value="medium">Standard ($4.99)</option>
    <option value="high">Premium ($14.99)</option>
  </select>
</div>

// Generate button
<button onClick={handleGenerate} disabled={generating}>
  {generating ? 'Creating your card... ✨' : '🎨 Generate Card'}
</button>
```

### Step 4: Preview & Approve
```tsx
// create/preview/page.tsx
// Shows generated card with approve/regenerate options

{card.status === 'GENERATING' && (
  <div className="animate-pulse text-center">
    <p>AI is creating your card...</p>
    <p className="text-sm text-gray-500">Usually takes 15-30 seconds</p>
    {/* Poll every 3 seconds for status */}
  </div>
)}

{card.status === 'PREVIEW_READY' && (
  <div>
    <img
      src={getCloudinaryUrl(card.generatedImageId, { width: 800 })}
      alt="Generated card preview"
      className="rounded-lg shadow-xl max-w-md mx-auto"
    />
    
    <div className="flex gap-4 mt-6 justify-center">
      <button onClick={handleRegenerate} disabled={card.generationAttempts >= 3}>
        🔄 Try Again ({3 - card.generationAttempts} left)
      </button>
      <button onClick={handleApprove} className="bg-green-600 text-white px-6 py-2 rounded">
        ✅ Love It! Continue
      </button>
    </div>
  </div>
)}
```

### Step 5: Personal Message
```tsx
// create/message/page.tsx
<div className="max-w-md mx-auto">
  <h2>Add Your Message</h2>
  <p className="text-gray-500">This will appear inside the card</p>
  
  <textarea
    placeholder="Wishing you a wonderful Diwali! May your year be filled with light and joy."
    value={message}
    onChange={(e) => setMessage(e.target.value)}
    maxLength={500}
    rows={5}
  />
  <span className="text-xs text-gray-400">{message.length}/500</span>
  
  {/* AI message suggestions */}
  <button onClick={suggestMessage}>
    ✨ Suggest a message for {occasion}
  </button>
</div>
```

### Step 6: Checkout
```tsx
// create/checkout/page.tsx
// Address selection + Stripe payment

<div>
  {/* Select from address book or add new */}
  <AddressSelector
    addresses={userAddresses}
    selected={selectedAddress}
    onSelect={setSelectedAddress}
    onAddNew={() => setShowAddressForm(true)}
  />
  
  {/* Order summary */}
  <OrderSummary
    cardTier={quality}
    destination={selectedAddress?.country}
    price={calculatePrice(quality, selectedAddress?.country)}
  />
  
  {/* Stripe Checkout redirect */}
  <button onClick={handleCheckout}>
    Pay & Send Card →
  </button>
</div>
```

---

## Key Components

### Polling for Generation Status
```tsx
// hooks/useCardStatus.ts
import { useEffect, useState } from 'react';

export function useCardStatus(cardId: string) {
  const [card, setCard] = useState(null);
  
  useEffect(() => {
    if (!cardId) return;
    
    const poll = setInterval(async () => {
      const res = await fetch(`/api/cards/${cardId}`);
      const data = await res.json();
      setCard(data.data);
      
      // Stop polling once generation is done
      if (['PREVIEW_READY', 'GENERATION_FAILED'].includes(data.data.status)) {
        clearInterval(poll);
      }
    }, 3000); // Every 3 seconds
    
    return () => clearInterval(poll);
  }, [cardId]);
  
  return card;
}
```

### Cloudinary Image URL Helper
```tsx
// lib/cloudinary.ts
const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

export function getCloudinaryUrl(
  publicId: string,
  options: { width?: number; height?: number; quality?: string } = {}
): string {
  const transforms = [];
  if (options.width) transforms.push(`w_${options.width}`);
  if (options.height) transforms.push(`h_${options.height}`);
  transforms.push(`q_${options.quality || 'auto'}`);
  transforms.push('f_auto');
  
  const transformString = transforms.join(',');
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${transformString}/${publicId}`;
}
```

---

## Environment Variables (Frontend)
```env
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## Responsive Design Notes

- Card preview should look great on mobile (most users will be on phone)
- Upload flow must support camera capture (mobile) + file picker (desktop)
- Checkout should be single-page, minimal steps on mobile
- Use `aspect-ratio: 5/7` CSS for card preview containers

---

## v0.0.3 Current State

### Current Structure (Standalone Next.js)

```
src/
├── app/
│   ├── layout.tsx                   # Root layout with ThemeProvider + Header/Footer
│   ├── page.tsx                     # Full product homepage
│   ├── globals.css                  # Amethyst + Warm Gold theme system
│   ├── api/
│   │   ├── auth/[...nextauth]/      # NextAuth route handler
│   │   ├── generate/                # Image generation (auth + guest rate-limited)
│   │   ├── moderate/                # Text moderation
│   │   └── moderate-image/          # Image moderation
│   ├── create/page.tsx              # Public card creation (guest try-out)
│   ├── (auth)/login/                # Login page with Google OAuth
│   ├── (dashboard)/dashboard/       # Protected dashboard with quick actions
│   └── (marketing)/
│       ├── how-it-works/            # How it works page
│       ├── occasions/               # Cultural occasions grid
│       └── pricing/                 # 3-tier pricing page
├── components/
│   ├── auth/
│   │   ├── session-provider.tsx     # NextAuth SessionProvider wrapper
│   │   ├── sign-in-button.tsx       # Google sign-in button
│   │   └── auth-cta.tsx             # Post-generation sign-in CTA
│   ├── layout/
│   │   ├── header.tsx               # Sticky header with nav + mobile menu
│   │   └── footer.tsx               # Footer with links
│   ├── theme/
│   │   ├── theme-provider.tsx       # Light/dark/system theme context
│   │   └── theme-toggle.tsx         # Theme cycle button
│   └── ui/
│       ├── button.tsx               # Multi-variant button
│       ├── card.tsx                  # Compound card component
│       ├── prompt-input.tsx          # Prompt textarea with submit
│       ├── image-gallery.tsx         # Generated image display
│       ├── folded-card.tsx           # 3D folded card with parallax tilt
│       ├── sample-card-gallery.tsx   # Premium gallery with staggered reveal
│       ├── occasion-card.tsx         # Occasion link card
│       └── pricing-card.tsx          # Pricing tier card
└── lib/
    ├── openai.ts                    # OpenAI client singleton
    ├── moderation.ts                # 3-layer moderation pipeline
    ├── rate-limit.ts                # In-memory IP-based rate limiter
    ├── stream-types.ts              # Shared StreamEvent + StreamingState types
    ├── stream-generation.ts         # Server-side async generator (NDJSON events)
    └── use-stream-generation.ts     # Client-side React hook for streaming
```

### Theme System
- **Amethyst + Warm Gold** palette defined in CSS custom properties
- Light/dark/system modes via `ThemeProvider` context
- Tailwind v4 `@custom-variant dark` with class-based `.dark` on `<html>`
- Anti-flash blocking script prevents FOUC
- See `docs/11-COMPONENT-LIBRARY.md` for full token reference

### Guest Try-Out Flow (Streaming)
1. Visitor lands on homepage → types prompt or clicks example chip
2. Redirected to `/create?prompt=<encoded>` (public, no auth required)
3. Clicks "Generate" → POST `/api/generate` returns NDJSON stream
4. **Layer 1**: Text moderation (instant) — rejects if unsafe
5. **Layer 2**: Streaming image generation with progressive partials (10-20s)
   - Partial previews appear as the image generates (2 partials)
   - User sees animated "Preview N" badge on each partial
6. **Verifying**: Last partial shown blurred with "Verifying safety..." overlay
7. **Layer 3**: Output image moderation via gpt-4o-mini vision (2-5s)
8. **Complete**: Final image revealed, saved to `localStorage`
9. After generation → `AuthCTA` shown: "Sign in to mail it!"
10. Rate-limited to 3 generations per 5 min per IP (guests only)

**Transport**: NDJSON (newline-delimited JSON) over streaming POST response.
Validation errors (400) and rate limits (429) return standard JSON.
Guest remaining count sent via `X-Remaining-Generations` header.

### Authentication Flow
1. User visits `/login` → sees Google OAuth button
2. Clicks "Continue with Google" → NextAuth redirects to Google
3. Google authenticates → callback to `/api/auth/callback/google`
4. NextAuth creates JWT session → redirects to `/dashboard`
5. Only `/dashboard/*` routes are protected by middleware
6. `/create` is public with rate limiting for guests

### Key Differences from Production Target
- No Turborepo monorepo — single Next.js app
- API routes instead of separate Express backend
- No database (JWT sessions only)
- No Cloudinary (base64 in response)
- No Stripe checkout
- No Lob print/mail integration
