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

Grid display for generated card images with loading, empty, and error states.

```tsx
import { ImageGallery } from "@/components/ui/image-gallery";
<ImageGallery images={["base64..."]} loading={false} error={undefined} />
```

### `OccasionCard` (`src/components/ui/occasion-card.tsx`)

Clickable card linking to `/create?occasion=<id>`.

```tsx
import { OccasionCard } from "@/components/ui/occasion-card";
<OccasionCard emoji="🪔" name="Diwali" id="diwali" />
```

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
