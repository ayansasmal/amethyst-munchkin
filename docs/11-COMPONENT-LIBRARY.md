# Component Library

Reference for all reusable components in Amethyst Munchkin v0.0.3.

---

## Theme System

### `ThemeProvider` (`src/components/theme/theme-provider.tsx`)

Wraps the application with theme context. Handles `light`/`dark`/`system` modes, persists preference to `localStorage`, and toggles `.dark` class on `<html>`.

```tsx
import { ThemeProvider } from "@/components/theme/theme-provider";
<ThemeProvider>{children}</ThemeProvider>
```

**Context value** (via `useTheme()` hook):
| Property | Type | Description |
|---|---|---|
| `theme` | `'light' \| 'dark' \| 'system'` | Current theme setting |
| `resolvedTheme` | `'light' \| 'dark'` | Actual applied theme |
| `setTheme` | `(theme: Theme) => void` | Update theme preference |

### `ThemeToggle` (`src/components/theme/theme-toggle.tsx`)

Icon button that cycles through `system → light → dark`. Displays sun/moon icon based on resolved theme. Includes ARIA labels.

```tsx
import { ThemeToggle } from "@/components/theme/theme-toggle";
<ThemeToggle />
```

---

## UI Components

### `Button` (`src/components/ui/button.tsx`)

Theme-aware button with multiple variants and sizes.

```tsx
import { Button } from "@/components/ui/button";
<Button variant="primary" size="md" loading={false}>Click Me</Button>
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'accent' \| 'ghost' \| 'danger'` | `'primary'` | Visual style |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Size preset |
| `fullWidth` | `boolean` | `false` | Stretch to fill parent |
| `loading` | `boolean` | `false` | Show spinner, disable interaction |

### `Card` (`src/components/ui/card.tsx`)

Compound component for content cards.

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";

<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content here</CardContent>
  <CardFooter>Footer actions</CardFooter>
</Card>
```

### `PromptInput` (`src/components/ui/prompt-input.tsx`)

Large textarea with submit button, character counter, and "Try it free" badge.

```tsx
import { PromptInput } from "@/components/ui/prompt-input";
<PromptInput onSubmit={(text) => {}} maxLength={500} loading={false} />
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `onSubmit` | `(prompt: string) => void` | required | Called with trimmed text |
| `placeholder` | `string` | Example Diwali prompt | Textarea placeholder |
| `maxLength` | `number` | `500` | Character limit |
| `loading` | `boolean` | `false` | Disable input, show spinner |
| `defaultValue` | `string` | `""` | Initial textarea value |

### `ImageGallery` (`src/components/ui/image-gallery.tsx`)

Grid display for generated card images with streaming support. Shows progressive partial previews during generation, a blurred verification overlay during Layer 3 moderation, and completed images in a grid.

```tsx
import { ImageGallery } from "@/components/ui/image-gallery";
import type { StreamingState } from "@/lib/stream-types";

// With streaming state (during generation)
<ImageGallery images={savedImages} streamingState={streamState} />

// Without streaming (static display)
<ImageGallery images={["base64..."]} />
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `images` | `string[]` | — | Previously completed base64-encoded images |
| `streamingState` | `StreamingState` | `undefined` | Active streaming state from `useStreamGeneration` hook |

**Render priority** (first match wins):
1. Error → red border with warning icon
2. Verifying → blurred last partial + "Verifying safety..." overlay
3. Partials arriving → latest partial with animated "Preview N" badge
4. Stream started, no partials → loading skeleton spinner
5. No images → empty placeholder ("Your card will appear here")
6. Completed images → grid of `<img>` elements

**Sub-components** (internal):
- `LoadingSkeleton` — Spinner shown before first partial arrives
- `PartialImageDisplay` — Latest partial with animated ping badge
- `VerifyingState` — Blurred partial + dark overlay with spinner

### `OccasionCard` (`src/components/ui/occasion-card.tsx`)

Clickable card linking to `/create?occasion=<id>`.

```tsx
import { OccasionCard } from "@/components/ui/occasion-card";
<OccasionCard emoji="🪔" name="Diwali" id="diwali" />
```

### `FoldedCard` (`src/components/ui/folded-card.tsx`)

3D folded greeting card with mouse parallax tilt, gradient backgrounds, pattern overlays, and glassmorphism occasion badges.

```tsx
import { FoldedCard } from "@/components/ui/folded-card";
<FoldedCard
  id="diwali"
  occasion="Diwali"
  prompt="A warm Diwali celebration with golden diyas"
  gradient="linear-gradient(135deg, #D97706 0%, #F59E0B 40%, #FBBF24 100%)"
  icon="🪔"
  pattern="radial-burst"
  index={0}
/>
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | required | Unique card identifier |
| `occasion` | `string` | required | Occasion name on badge |
| `prompt` | `string` | required | AI prompt shown on hover |
| `gradient` | `string` | required | CSS gradient for background |
| `icon` | `string` | required | Decorative emoji centered |
| `pattern` | `'dots' \| 'lines' \| 'mesh' \| 'radial-burst'` | — | Pattern overlay |
| `index` | `number` | `0` | Stagger index for animation (0-7) |

**Features:**
- ±12° mouse parallax tilt (desktop only, disabled on touch)
- CSS `::before` fold flap illusion
- Prompt text slides up on hover/focus
- `prefers-reduced-motion` disables animations
- Keyboard accessible (`tabIndex={0}`, `aria-label`)

### `SampleCardGallery` (`src/components/ui/sample-card-gallery.tsx`)

Premium gallery section with responsive grid and Intersection Observer staggered scroll reveal. Exports `DEFAULT_SAMPLE_CARDS` array with 8 culturally diverse cards.

```tsx
import { SampleCardGallery, DEFAULT_SAMPLE_CARDS } from "@/components/ui/sample-card-gallery";
<SampleCardGallery cards={DEFAULT_SAMPLE_CARDS} />
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `cards` | `SampleCard[]` | required | Array of card data |
| `heading` | `string` | `"AI Magic for Every Occasion"` | Section heading |
| `description` | `string` | `"See what our AI can create..."` | Section description |

**Grid:** 1 col → 2 (sm) → 3 (lg) → 4 (xl). Cards animate in with staggered delays (100ms each) when 15% of the section enters viewport.

### `PricingCard` (`src/components/ui/pricing-card.tsx`)

Pricing tier card with features list and CTA button. Supports "Most Popular" ribbon.

```tsx
import { PricingCard } from "@/components/ui/pricing-card";
<PricingCard name="Standard" price="$4.99" suffix="/card" description="..." features={["..."]} popular />
```

---

## Layout Components

### `Header` (`src/components/layout/header.tsx`)

Sticky header with logo, navigation, theme toggle, and auth-aware sign-in/dashboard button. Mobile hamburger menu.

### `Footer` (`src/components/layout/footer.tsx`)

Footer with logo, tagline, navigation links, and copyright.

---

## Auth Components

### `AuthSessionProvider` (`src/components/auth/session-provider.tsx`)

Wraps children with NextAuth `SessionProvider` for client-side session access.

### `SignInButton` (`src/components/auth/sign-in-button.tsx`)

Google OAuth sign-in button with Google logo SVG.

### `AuthCTA` (`src/components/auth/auth-cta.tsx`)

Post-generation call-to-action for guests. Lists benefits of signing in.

---

## Design Tokens

All colors are defined as CSS custom properties in `src/app/globals.css` and registered with Tailwind v4.

| Token | Light | Dark | Tailwind Class |
|---|---|---|---|
| `--color-primary` | `#7C3AED` | `#A78BFA` | `bg-primary`, `text-primary` |
| `--color-accent` | `#D97706` | `#F59E0B` | `bg-accent`, `text-accent` |
| `--color-text-primary` | `#1F2937` | `#F9FAFB` | `text-text-primary` |
| `--color-text-secondary` | `#6B7280` | `#9CA3AF` | `text-text-secondary` |
| `--color-background` | `#FAFAF9` | `#0F0F0F` | `bg-background` |
| `--color-surface` | `#FFFFFF` | `#1A1A1A` | `bg-surface` |
| `--color-border` | `#E5E7EB` | `#2D2D2D` | `border-border` |
| `--color-success` | `#059669` | `#34D399` | `text-success` |
| `--color-error` | `#DC2626` | `#F87171` | `text-error`, `bg-error` |
| `--color-muted` | `#F3F4F6` | `#262626` | `bg-muted` |

### Dark Mode

Uses Tailwind v4 `@custom-variant dark` with class-based `.dark` on `<html>`. Anti-flash blocking script in layout prevents FOUC on page load.
