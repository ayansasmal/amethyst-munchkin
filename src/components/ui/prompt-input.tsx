/**
 * @fileoverview Prompt input component for card generation.
 * Large textarea with integrated submit button, character counter,
 * and "Try it free" badge for the homepage hero section.
 *
 * @module components/ui/prompt-input
 */

"use client";

import { useState, type FormEvent } from "react";

/**
 * Props for the PromptInput component.
 */
interface PromptInputProps {
  /** Called with the trimmed prompt text on submit */
  onSubmit: (prompt: string) => void;
  /** Textarea placeholder text */
  placeholder?: string;
  /** Maximum character length */
  maxLength?: number;
  /** Disables input and shows loading state on submit button */
  loading?: boolean;
  /** Initial value for the textarea */
  defaultValue?: string;
}

/**
 * Prompt input with character counter and submit button.
 * Designed for the hero section and create page.
 *
 * @param {PromptInputProps} props - Component props
 * @returns {JSX.Element} Prompt input form
 */
export function PromptInput({
  onSubmit,
  placeholder = 'e.g. "A warm Diwali card with diyas and rangoli patterns"',
  maxLength = 500,
  loading = false,
  defaultValue = "",
}: PromptInputProps) {
  const [value, setValue] = useState(defaultValue);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed && !loading) {
      onSubmit(trimmed);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative rounded-2xl border border-border bg-surface shadow-lg transition-shadow focus-within:shadow-xl focus-within:border-primary/50">
        <div className="absolute top-3 left-4">
          <span className="inline-flex items-center rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent">
            Try it free
          </span>
        </div>
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          rows={3}
          disabled={loading}
          className="w-full resize-none rounded-2xl bg-transparent px-4 pt-10 pb-14 text-text-primary placeholder:text-text-secondary/60 focus:outline-none disabled:opacity-50"
        />
        <div className="absolute right-3 bottom-3 flex items-center gap-3">
          <span className="text-xs text-text-secondary">
            {value.length}/{maxLength}
          </span>
          <button
            type="submit"
            disabled={!value.trim() || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? (
              <>
                <svg
                  className="h-4 w-4 animate-spin"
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
                Generating...
              </>
            ) : (
              "Generate"
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
