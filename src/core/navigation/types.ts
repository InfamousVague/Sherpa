/**
 * Navigation type definitions for Sherpa.
 */

import type { Step, StepContext } from '../steps/types.js';
import type { Tour } from '../tours/types.js';

/**
 * Extended navigation context with full objects.
 * Used internally by Navigator, builds StepContext for resolvers.
 */
export interface NavigationState {
  /** Current tour (null if ad-hoc step) */
  tour: Tour | null;

  /** Current step */
  step: Step;

  /** Current step index within tour */
  index: number;

  /** Total steps in tour */
  total: number;

  /** IDs of completed steps */
  completedSteps: string[];
}

/**
 * Builds a StepContext from NavigationState for resolver functions.
 */
export function buildStepContext(
  state: NavigationState,
  customData?: Record<string, unknown>
): StepContext {
  return {
    tourId: state.tour?.id ?? null,
    stepId: state.step.id,
    index: state.index,
    total: state.total,
    completedSteps: state.completedSteps,
    ...customData,
  };
}
