/**
 * @fileoverview Shared type definitions for streaming image generation.
 * Used by both server-side generator (stream-generation.ts) and
 * client-side hook (use-stream-generation.ts).
 *
 * @module lib/stream-types
 */

/**
 * Events emitted during the streaming generation pipeline.
 * Sent as NDJSON (newline-delimited JSON) from server to client.
 *
 * Flow: partial* → verifying → complete | rejected
 * Or:  rejected (if input moderation fails immediately)
 * Or:  error (unexpected failure at any point)
 */
export type StreamEvent =
  | { type: "partial"; index: number; b64: string }
  | { type: "verifying" }
  | { type: "complete"; b64: string }
  | { type: "rejected"; reason: string; failedAt: "input" | "generation" | "output" }
  | { type: "error"; message: string };

/**
 * Client-side state derived from processing StreamEvents.
 * Managed by the useStreamGeneration hook.
 */
export interface StreamingState {
  /** Progressive partial image previews (base64 strings) */
  partials: string[];
  /** Final moderated image, available after Layer 3 passes */
  final: string | null;
  /** Whether Layer 3 (output moderation) is currently running */
  verifying: boolean;
  /** Error or rejection message */
  error: string | null;
  /** Which moderation layer caused rejection */
  failedAt?: "input" | "generation" | "output";
  /** Whether the stream has ended (success, rejection, or error) */
  done: boolean;
}

/**
 * Initial streaming state before generation starts.
 */
export const INITIAL_STREAMING_STATE: StreamingState = {
  partials: [],
  final: null,
  verifying: false,
  error: null,
  failedAt: undefined,
  done: false,
};
