/**
 * Hook for current step only.
 */

import { useSherpa } from './useSherpa.js';
import type { Step } from '../../core/steps/types.js';

/**
 * Hook to get just the current step.
 *
 * @returns Current step or null
 *
 * @example
 * ```tsx
 * function StepIndicator() {
 *   const step = useCurrentStep();
 *
 *   if (!step) return null;
 *
 *   return <div>Current: {step.title}</div>;
 * }
 * ```
 */
export function useCurrentStep(): Step | null {
  const { currentStep } = useSherpa();
  return currentStep;
}
