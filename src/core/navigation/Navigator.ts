/**
 * Navigation logic for Sherpa.
 */

import type { Step } from '../steps/types.js';
import { isNextStepResolver } from '../steps/types.js';
import type { Tour } from '../tours/types.js';
import type { StepRegistry } from '../steps/StepRegistry.js';
import type { NavigationState } from './types.js';
import { buildStepContext } from './types.js';

/**
 * Configuration for Navigator.
 */
export interface NavigatorConfig {
  /** Step registry for lookups */
  stepRegistry: StepRegistry;
}

/**
 * Handles tour navigation logic.
 */
export class Navigator {
  private stepRegistry: StepRegistry;

  constructor(config: NavigatorConfig) {
    this.stepRegistry = config.stepRegistry;
  }

  /**
   * Gets the index of a step within a tour.
   *
   * @returns Index or -1 if not found
   */
  getStepIndex(tour: Tour, stepId: string): number {
    return tour.steps.indexOf(stepId);
  }

  /**
   * Resolves the next step ID from a step's next property.
   */
  resolveNextStep(
    step: Step,
    state: NavigationState,
    customContext?: Record<string, unknown>
  ): string | null {
    if (step.next === undefined || step.next === null) {
      return null;
    }

    if (isNextStepResolver(step.next)) {
      const ctx = buildStepContext(state, customContext);
      return step.next(ctx);
    }

    return step.next;
  }

  /**
   * Gets the next step in a tour based on step ordering.
   * Falls back to step's next property if not in tour order.
   */
  getNextStepInTour(
    tour: Tour,
    currentStepId: string,
    state: NavigationState,
    customContext?: Record<string, unknown>
  ): string | null {
    const currentIndex = this.getStepIndex(tour, currentStepId);

    // If at end of tour, use step's next property
    if (currentIndex === -1 || currentIndex >= tour.steps.length - 1) {
      const step = this.stepRegistry.get(currentStepId);
      if (!step) return null;
      return this.resolveNextStep(step, state, customContext);
    }

    // Return next step in tour order
    const nextStepId = tour.steps[currentIndex + 1];

    // Verify step exists
    if (!this.stepRegistry.has(nextStepId)) {
      return null;
    }

    return nextStepId;
  }

  /**
   * Gets the previous step in a tour.
   */
  getPrevStepInTour(tour: Tour, currentStepId: string): string | null {
    const currentIndex = this.getStepIndex(tour, currentStepId);

    if (currentIndex <= 0) {
      return null;
    }

    const prevStepId = tour.steps[currentIndex - 1];

    if (!this.stepRegistry.has(prevStepId)) {
      return null;
    }

    return prevStepId;
  }

  /**
   * Checks if navigation to next step is possible.
   */
  canGoNext(
    tour: Tour,
    currentStepId: string,
    state: NavigationState,
    customContext?: Record<string, unknown>
  ): boolean {
    return this.getNextStepInTour(tour, currentStepId, state, customContext) !== null;
  }

  /**
   * Checks if navigation to previous step is possible.
   */
  canGoPrev(tour: Tour, currentStepId: string): boolean {
    return this.getPrevStepInTour(tour, currentStepId) !== null;
  }

  /**
   * Checks if a step is part of a tour.
   */
  isStepInTour(tour: Tour, stepId: string): boolean {
    return tour.steps.includes(stepId);
  }

  /**
   * Gets remaining steps count from current position.
   */
  getRemainingSteps(tour: Tour, currentStepId: string): number {
    const currentIndex = this.getStepIndex(tour, currentStepId);
    if (currentIndex === -1) return 0;
    return tour.steps.length - currentIndex - 1;
  }

  /**
   * Builds a NavigationState object.
   */
  buildNavigationState(
    tour: Tour | null,
    step: Step,
    completedSteps: string[]
  ): NavigationState {
    const index = tour ? this.getStepIndex(tour, step.id) : 0;
    const total = tour ? tour.steps.length : 1;

    return {
      tour,
      step,
      index,
      total,
      completedSteps,
    };
  }
}
