/**
 * @fileoverview Client-side React hook for consuming the streaming
 * image generation API. Reads NDJSON from /api/generate and updates
 * a {@link StreamingState} as events arrive.
 *
 * @module lib/use-stream-generation
 */

"use client";

import { useState, useCallback, useRef } from "react";
import type { StreamEvent, StreamingState } from "./stream-types";
import { INITIAL_STREAMING_STATE } from "./stream-types";

/**
 * Return type of the useStreamGeneration hook.
 */
interface UseStreamGenerationReturn {
  /** Current streaming state (partials, final, verifying, error, done) */
  state: StreamingState;
  /** Starts a new streaming generation for the given prompt and optional greeting text */
  generate: (prompt: string, greetingText?: string) => Promise<void>;
  /** Resets state to initial (clears partials, errors, etc.) */
  reset: () => void;
}

/**
 * React hook that manages streaming image generation.
 *
 * Sends a POST to /api/generate, reads the NDJSON response stream,
 * and progressively updates state as events arrive.
 *
 * Handles both streaming (NDJSON) and non-streaming (JSON) responses —
 * validation errors (400) and rate limits (429) return plain JSON.
 *
 * @returns {UseStreamGenerationReturn} State, generate function, and reset function
 */
export function useStreamGeneration(): UseStreamGenerationReturn {
  const [state, setState] = useState<StreamingState>(INITIAL_STREAMING_STATE);
  const abortRef = useRef<AbortController | null>(null);

  /**
   * Resets streaming state to initial values.
   * Aborts any in-flight request.
   */
  const reset = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setState(INITIAL_STREAMING_STATE);
  }, []);

  /**
   * Starts a streaming generation request.
   *
   * @param {string} prompt - The card description to generate
   * @param {string} [greetingText] - Optional explicit greeting text for accurate rendering
   */
  const generate = useCallback(async (prompt: string, greetingText?: string) => {
    // Abort previous request if still running
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    // Reset state for new generation
    setState({ ...INITIAL_STREAMING_STATE });

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, greetingText }),
        signal: controller.signal,
      });

      // Handle non-streaming error responses (400, 429)
      const contentType = res.headers.get("Content-Type") ?? "";
      if (contentType.includes("application/json")) {
        const data = await res.json();
        setState((prev) => ({
          ...prev,
          error: data.error || "Generation failed",
          done: true,
        }));
        return;
      }

      // Read NDJSON stream
      const reader = res.body?.getReader();
      if (!reader) {
        setState((prev) => ({
          ...prev,
          error: "No response stream available",
          done: true,
        }));
        return;
      }

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Process complete NDJSON lines
        const lines = buffer.split("\n");
        // Keep last incomplete line in buffer
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          try {
            const event: StreamEvent = JSON.parse(trimmed);
            applyEvent(setState, event);
          } catch {
            // Skip malformed lines
          }
        }
      }

      // Process any remaining buffered data
      if (buffer.trim()) {
        try {
          const event: StreamEvent = JSON.parse(buffer.trim());
          applyEvent(setState, event);
        } catch {
          // Skip malformed trailing data
        }
      }

      // Mark done if not already (e.g., stream ended without terminal event)
      setState((prev) => (prev.done ? prev : { ...prev, done: true }));
    } catch (error: unknown) {
      // Don't set error state if we intentionally aborted
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      setState((prev) => ({
        ...prev,
        error: "Network error. Please check your connection and try again.",
        done: true,
      }));
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }, []);

  return { state, generate, reset };
}

/**
 * Applies a single StreamEvent to the React state.
 *
 * @param {Function} setState - React state setter for StreamingState
 * @param {StreamEvent} event - The event to apply
 */
function applyEvent(
  setState: React.Dispatch<React.SetStateAction<StreamingState>>,
  event: StreamEvent
): void {
  switch (event.type) {
    case "partial":
      setState((prev) => ({
        ...prev,
        partials: [...prev.partials, event.b64],
      }));
      break;

    case "verifying":
      setState((prev) => ({ ...prev, verifying: true }));
      break;

    case "complete":
      setState((prev) => ({
        ...prev,
        final: event.b64,
        verifying: false,
        done: true,
      }));
      break;

    case "rejected":
      setState((prev) => ({
        ...prev,
        error: event.reason,
        failedAt: event.failedAt,
        verifying: false,
        done: true,
      }));
      break;

    case "error":
      setState((prev) => ({
        ...prev,
        error: event.message,
        verifying: false,
        done: true,
      }));
      break;
  }
}
