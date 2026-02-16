/**
 * @fileoverview Image gallery component for displaying generated card images.
 * Shows loading skeleton, generated images, and error states.
 *
 * @module components/ui/image-gallery
 */

/**
 * Props for the ImageGallery component.
 */
interface ImageGalleryProps {
  /** Array of base64-encoded image strings */
  images: string[];
  /** Whether a generation is currently loading */
  loading?: boolean;
  /** Error message to display */
  error?: string;
}

/**
 * Loading skeleton placeholder for image generation.
 *
 * @returns {JSX.Element} Animated skeleton
 */
function LoadingSkeleton() {
  return (
    <div className="flex aspect-square w-full flex-col items-center justify-center rounded-2xl border border-border bg-muted">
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
          Creating your card... (15-30s)
        </p>
      </div>
    </div>
  );
}

/**
 * Grid display for generated card images.
 * Handles loading, empty, error, and populated states.
 *
 * @param {ImageGalleryProps} props - Gallery props
 * @returns {JSX.Element} Image gallery with state handling
 */
export function ImageGallery({ images, loading, error }: ImageGalleryProps) {
  if (error) {
    return (
      <div className="flex aspect-square w-full flex-col items-center justify-center rounded-2xl border border-error/30 bg-error/5 p-6 text-center">
        <span className="text-3xl">&#9888;</span>
        <p className="mt-2 text-sm font-medium text-error">{error}</p>
      </div>
    );
  }

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (images.length === 0) {
    return (
      <div className="flex aspect-square w-full flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/50 p-6 text-center">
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
