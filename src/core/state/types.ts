/**
 * State type definitions for Sherpa.
 */

/**
 * Active tour tracking.
 */
export interface ActiveTour {
  /** Tour ID */
  tourId: string;

  /** Current step ID */
  stepId: string;

  /** Index within tour's steps array */
  stepIndex: number;

  /** When the tour was started */
  startedAt: number;
}

/**
 * Completion record for a tour or step.
 */
export interface CompletionRecord {
  /** When completed */
  completedAt: number;

  /** Whether it was skipped rather than completed */
  skipped: boolean;
}

/**
 * Persisted Sherpa state.
 */
export interface SherpaState {
  /** Currently active tour (null if none) */
  activeTour: ActiveTour | null;

  /** Map of tour ID to completion record */
  completedTours: Record<string, CompletionRecord>;

  /** Map of step ID to completion record */
  completedSteps: Record<string, CompletionRecord>;
}

/**
 * Creates empty initial state.
 */
export function createInitialState(): SherpaState {
  return {
    activeTour: null,
    completedTours: {},
    completedSteps: {},
  };
}

/**
 * Type guard for SherpaState.
 */
export function isSherpaState(value: unknown): value is SherpaState {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  return (
    (obj.activeTour === null || typeof obj.activeTour === 'object') &&
    typeof obj.completedTours === 'object' &&
    obj.completedTours !== null &&
    typeof obj.completedSteps === 'object' &&
    obj.completedSteps !== null
  );
}
