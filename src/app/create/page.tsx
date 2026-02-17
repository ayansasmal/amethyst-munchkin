/**
 * @fileoverview Public card creation page with streaming generation support.
 * Reads initial prompt or occasion from sessionStorage (set by homepage or occasion cards).
 * Guests can generate up to 20 cards (testing phase), then see auth CTA.
 * Uses streaming NDJSON for progressive image preview during generation.
 * Stores completed generations in localStorage to persist through OAuth redirect.
 *
 * @module app/create/page
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { PromptInput } from "@/components/ui/prompt-input";
import { ImageGallery } from "@/components/ui/image-gallery";
import { AuthCTA } from "@/components/auth/auth-cta";
import { useStreamGeneration } from "@/lib/use-stream-generation";

/** localStorage key for persisting guest generations */
const STORAGE_KEY = "amethyst-guest-generations";

/** sessionStorage keys for cross-page prompt passing */
const SESSION_PROMPT_KEY = "amethyst-create-prompt";
const SESSION_OCCASION_KEY = "amethyst-create-occasion";

/** Maximum free generations for guests (generous for testing phase) */
const MAX_GUEST_GENERATIONS = 20;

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
 * Public card creation page.
 * Reads initial prompt from sessionStorage, manages streaming generation,
 * and persists completed images to localStorage.
 *
 * @returns {JSX.Element} Card creation interface with streaming generation
 */
export default function CreatePage() {
  const { data: session } = useSession();
  const { state: streamState, generate, reset } = useStreamGeneration();

  const [savedImages, setSavedImages] = useState<string[]>([]);
  const [generationCount, setGenerationCount] = useState(0);
  const [initialPrompt, setInitialPrompt] = useState("");
  /** Tracks whether the user has initiated a generation (distinguishes idle from in-progress) */
  const [hasStarted, setHasStarted] = useState(false);

  // Load initial prompt from sessionStorage and saved images from localStorage on mount
  useEffect(() => {
    // Read and consume prompt/occasion from sessionStorage (one-time use)
    try {
      const storedPrompt = sessionStorage.getItem(SESSION_PROMPT_KEY);
      const storedOccasion = sessionStorage.getItem(SESSION_OCCASION_KEY);

      if (storedPrompt) {
        setInitialPrompt(storedPrompt);
        sessionStorage.removeItem(SESSION_PROMPT_KEY);
      } else if (storedOccasion) {
        setInitialPrompt(OCCASION_PROMPTS[storedOccasion] ?? "");
        sessionStorage.removeItem(SESSION_OCCASION_KEY);
      }
    } catch {
      // sessionStorage unavailable (e.g. private browsing restrictions)
    }

    // Load saved generations from localStorage
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored) as { images: string[]; count: number };
        setSavedImages(data.images);
        setGenerationCount(data.count);
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  /**
   * Persists images and count to localStorage.
   *
   * @param {string[]} newImages - Updated image array
   * @param {number} count - Updated generation count
   */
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

  // Save completed final image to localStorage
  useEffect(() => {
    if (streamState.done && streamState.final) {
      const newImages = [streamState.final, ...savedImages];
      const newCount = generationCount + 1;
      setSavedImages(newImages);
      setGenerationCount(newCount);
      saveToStorage(newImages, newCount);
    }
    // Only trigger when stream completes with a final image
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streamState.done, streamState.final]);

  const isGuest = !session?.user;
  const atLimit = isGuest && generationCount >= MAX_GUEST_GENERATIONS;

  // Generation is active only if the user clicked Generate (hasStarted)
  // AND the stream hasn't finished yet
  const isGenerating = hasStarted && !streamState.done;

  /**
   * Starts a new streaming generation.
   * Resets previous stream state before starting.
   *
   * @param {string} prompt - The user's card description
   * @param {string} [greetingText] - Optional explicit greeting text
   */
  const handleGenerate = async (prompt: string, greetingText?: string) => {
    if (atLimit) return;
    reset();
    setHasStarted(true);
    await generate(prompt, greetingText);
  };

  // Only pass streaming state to ImageGallery when:
  // - User has initiated a generation (hasStarted)
  // - AND either still in-progress, or ended with an error
  // Once done successfully (final exists), let savedImages take over via useEffect
  const showStreamingState = hasStarted && (!streamState.done || streamState.error)
    ? streamState
    : undefined;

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
            key={initialPrompt}
            onSubmit={handleGenerate}
            loading={isGenerating}
            defaultValue={initialPrompt}
            placeholder='Describe your card — e.g. "A birthday card for 38th birthday"'
          />
        )}
      </div>

      {/* Results area */}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <ImageGallery
            images={savedImages}
            streamingState={showStreamingState}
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
