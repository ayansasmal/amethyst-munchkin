/**
 * @fileoverview Public card creation page with guest try-out support.
 * Reads optional ?prompt= or ?occasion= from URL params.
 * Guests can generate up to 3 cards (rate-limited), then see auth CTA.
 * Stores generations in localStorage to persist through OAuth redirect.
 *
 * @module app/create/page
 */

"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { PromptInput } from "@/components/ui/prompt-input";
import { ImageGallery } from "@/components/ui/image-gallery";
import { AuthCTA } from "@/components/auth/auth-cta";

/** localStorage key for persisting guest generations */
const STORAGE_KEY = "amethyst-guest-generations";

/** Maximum free generations for guests */
const MAX_GUEST_GENERATIONS = 3;

/** Occasion prompt templates */
const OCCASION_PROMPTS: Record<string, string> = {
  diwali: "A warm Diwali greeting card with diyas, rangoli patterns, and festive lights",
  eid: "An elegant Eid Mubarak card with crescent moon, lanterns, and geometric patterns",
  "lunar-new-year": "A vibrant Lunar New Year card with dragon, red lanterns, and gold accents",
  christmas: "A cozy Christmas card with a decorated tree, snow, and warm fireplace",
  hanukkah: "A beautiful Hanukkah card with a menorah, dreidels, and blue and gold colors",
  birthday: "A fun, colorful birthday card with balloons, confetti, and a cake",
  wedding: "An elegant wedding congratulations card with flowers and rings",
  anniversary: "A romantic anniversary card with hearts and roses",
  ramadan: "A serene Ramadan Kareem card with crescent moon and mosque silhouette",
  thanksgiving: "A warm Thanksgiving card with autumn leaves, pumpkins, and harvest theme",
};

/**
 * Inner create page component that uses useSearchParams.
 * Separated for Suspense boundary requirement.
 *
 * @returns {JSX.Element} Card creation interface
 */
function CreatePageInner() {
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generationCount, setGenerationCount] = useState(0);

  // Determine initial prompt from URL params
  const urlPrompt = searchParams.get("prompt") ?? "";
  const occasion = searchParams.get("occasion") ?? "";
  const initialPrompt = urlPrompt || OCCASION_PROMPTS[occasion] || "";

  // Load guest generations from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored) as { images: string[]; count: number };
        setImages(data.images);
        setGenerationCount(data.count);
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  // Save generations to localStorage
  const saveToStorage = useCallback(
    (newImages: string[], count: number) => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ images: newImages, count })
        );
      } catch {
        // Storage full or unavailable
      }
    },
    []
  );

  const isGuest = !session?.user;
  const atLimit = isGuest && generationCount >= MAX_GUEST_GENERATIONS;

  /**
   * Generates a card image from the given prompt.
   * Calls /api/generate and handles loading/error states.
   *
   * @param {string} prompt - The user's card description
   */
  const handleGenerate = async (prompt: string) => {
    if (atLimit) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (res.status === 429) {
        setError(data.error || "Rate limit exceeded. Please sign in for unlimited access.");
        return;
      }

      if (!res.ok || !data.success) {
        setError(data.error || "Generation failed. Please try again.");
        return;
      }

      const newImages = [data.imageBase64, ...images];
      const newCount = generationCount + 1;
      setImages(newImages);
      setGenerationCount(newCount);
      saveToStorage(newImages, newCount);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-text-primary sm:text-4xl">
          Create Your Card
        </h1>
        <p className="mt-2 text-text-secondary">
          {isGuest
            ? `${MAX_GUEST_GENERATIONS - generationCount} free generation${MAX_GUEST_GENERATIONS - generationCount !== 1 ? "s" : ""} remaining`
            : "Describe the card you want to create"}
        </p>
      </div>

      {/* Prompt input */}
      <div className="mt-8">
        {atLimit ? (
          <div className="rounded-2xl border border-border bg-muted p-6 text-center">
            <p className="text-sm font-medium text-text-primary">
              You&apos;ve used all {MAX_GUEST_GENERATIONS} free generations
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Sign in to continue creating cards
            </p>
          </div>
        ) : (
          <PromptInput
            onSubmit={handleGenerate}
            loading={loading}
            defaultValue={initialPrompt}
            placeholder='Describe your card — e.g. "A warm Diwali card with diyas and rangoli"'
          />
        )}
      </div>

      {/* Results area */}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <ImageGallery
            images={images}
            loading={loading}
            error={error ?? undefined}
          />
        </div>

        {/* Auth CTA shown after any generation for guests */}
        {isGuest && generationCount > 0 && (
          <div>
            <AuthCTA />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Create page with Suspense boundary for useSearchParams.
 * This page is public — no authentication required.
 *
 * @returns {JSX.Element} Create page wrapped in Suspense
 */
export default function CreatePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-text-secondary">Loading...</p>
        </div>
      }
    >
      <CreatePageInner />
    </Suspense>
  );
}
