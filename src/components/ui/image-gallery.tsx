/**
 * @fileoverview Image gallery component for displaying generated card images.
 * Supports streaming states: partial previews, verification overlay,
 * error display, and completed image grid.
 *
 * @module components/ui/image-gallery
 */

import type { StreamingState } from "@/lib/stream-types";

/**
 * Props for the ImageGallery component.
 */
interface ImageGalleryProps {
  /** Array of previously completed base64-encoded image strings */
  images: string[];
  /** Active streaming state (if a generation is in progress) */
  streamingState?: StreamingState;
}

/**
 * Loading skeleton placeholder for initial generation (no partials yet).
 *
 * @returns {JSX.Element} Animated skeleton with spinner
 */
function LoadingSkeleton() {
  return (
    <div className="flex aspect-[2/3] w-full flex-col items-center justify-center rounded-2xl border border-border bg-muted">
      <div className="flex flex-col items-center gap-3">
        <svg
          className="h-10 w-10 animate-spin text-primary"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        <p className="text-sm text-text-secondary">
          Starting generation...
        </p>
      </div>
    </div>
  );
}

/**
 * Displays the latest partial image with an animated preview badge.
 *
 * @param {{ b64: string; index: number }} props - Partial image data
 * @returns {JSX.Element} Partial image with preview indicator
 */
function PartialImageDisplay({ b64, index }: { b64: string; index: number }) {
  return (
    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-primary/30 bg-muted shadow-sm">
      <img
        src={`data:image/png;base64,${b64}`}
        alt={`Preview ${index + 1}`}
        className="h-full w-full object-cover"
      />
      <div className="absolute top-3 left-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/90 px-3 py-1 text-xs font-medium text-white shadow-lg backdrop-blur-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
          </span>
          Preview {index + 1}
        </span>
      </div>
    </div>
  );
}

/**
 * Displays a blurred version of the last partial image with a
 * "Verifying safety" overlay and spinner while Layer 3 runs.
 *
 * @param {{ b64: string }} props - Last partial image to blur
 * @returns {JSX.Element} Blurred image with verification overlay
 */
function VerifyingState({ b64 }: { b64: string }) {
  return (
    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
      <img
        src={`data:image/png;base64,${b64}`}
        alt="Verifying image safety"
        className="h-full w-full object-cover blur-lg scale-105"
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm">
        <svg
          className="h-8 w-8 animate-spin text-white"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        <p className="mt-3 text-sm font-medium text-white">
          Verifying safety...
        </p>
        <p className="mt-1 text-xs text-white/70">
          Almost done
        </p>
      </div>
    </div>
  );
}

/**
 * Grid display for generated card images with streaming support.
 * Handles streaming states (partials, verifying, error) and completed images.
 *
 * Render priority:
 * 1. Error → error state (red border, warning icon)
 * 2. Verifying → blurred partial with safety overlay
 * 3. Partials arriving → latest partial with animated badge
 * 4. Stream started, no partials → loading skeleton
 * 5. No images → empty placeholder
 * 6. Completed images → grid of img elements
 *
 * @param {ImageGalleryProps} props - Gallery props
 * @returns {JSX.Element} Image gallery with state handling
 */
export function ImageGallery({ images, streamingState }: ImageGalleryProps) {
  const latestPartial = streamingState?.partials.at(-1);
  const partialCount = streamingState?.partials.length ?? 0;

  // Active streaming state rendering
  if (streamingState && !streamingState.done) {
    // Error during streaming
    if (streamingState.error) {
      return (
        <div className="flex aspect-[2/3] w-full flex-col items-center justify-center rounded-2xl border border-error/30 bg-error/5 p-6 text-center">
          <span className="text-3xl">&#9888;</span>
          <p className="mt-2 text-sm font-medium text-error">
            {streamingState.error}
          </p>
        </div>
      );
    }

    // Layer 3 verification in progress
    if (streamingState.verifying && latestPartial) {
      return <VerifyingState b64={latestPartial} />;
    }

    // Partial previews arriving
    if (latestPartial) {
      return <PartialImageDisplay b64={latestPartial} index={partialCount - 1} />;
    }

    // Stream started but no partials yet
    return <LoadingSkeleton />;
  }

  // Stream just finished with an error
  if (streamingState?.done && streamingState.error) {
    return (
      <div className="flex aspect-[2/3] w-full flex-col items-center justify-center rounded-2xl border border-error/30 bg-error/5 p-6 text-center">
        <span className="text-3xl">&#9888;</span>
        <p className="mt-2 text-sm font-medium text-error">
          {streamingState.error}
        </p>
      </div>
    );
  }

  // Stream finished with verifying still true (edge case: Layer 3 running when done)
  if (streamingState?.done && streamingState.verifying && latestPartial) {
    return <VerifyingState b64={latestPartial} />;
  }

  // No images at all
  if (images.length === 0) {
    return (
      <div className="flex aspect-[2/3] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/50 p-6 text-center">
        <span className="text-4xl">🎨</span>
        <p className="mt-3 text-sm font-medium text-text-primary">
          Your card will appear here
        </p>
        <p className="mt-1 text-xs text-text-secondary">
          Describe your card and hit Generate
        </p>
      </div>
    );
  }

  // Completed images grid
  return (
    <div className="grid gap-4">
      {images.map((img, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-border shadow-sm"
        >
          <img
            src={`data:image/png;base64,${img}`}
            alt={`Generated card ${i + 1}`}
            className="h-auto w-full"
          />
        </div>
      ))}
    </div>
  );
}
