/**
 * Manages Sherpa state.
 */

import type {
  SherpaState,
  ActiveTour,
  CompletionRecord,
} from './types.js';

/**
 * Configuration for StateManager.
 */
export interface StateManagerConfig {
  /** Function to get current state */
  getState: () => SherpaState;

  /** Function to persist state changes */
  saveState: () => Promise<void>;
}

/**
 * Manages tour and step state.
 */
export class StateManager {
  private readonly getState: () => SherpaState;
  private readonly saveState: () => Promise<void>;

  constructor(config: StateManagerConfig) {
    this.getState = config.getState;
    this.saveState = config.saveState;
  }

  /**
   * Gets the currently active tour.
   */
  getActiveTour(): ActiveTour | null {
    return this.getState().activeTour;
  }

  /**
   * Sets the active tour.
   */
  async setActiveTour(
    tourId: string,
    stepId: string,
    stepIndex: number
  ): Promise<void> {
    const state = this.getState();
    state.activeTour = {
      tourId,
      stepId,
      stepIndex,
      startedAt: Date.now(),
    };
    await this.saveState();
  }

  /**
   * Updates the current step within active tour.
   */
  async updateCurrentStep(stepId: string, stepIndex: number): Promise<void> {
    const state = this.getState();
    if (state.activeTour) {
      state.activeTour.stepId = stepId;
      state.activeTour.stepIndex = stepIndex;
      await this.saveState();
    }
  }

  /**
   * Clears the active tour.
   */
  async clearActiveTour(): Promise<void> {
    const state = this.getState();
    state.activeTour = null;
    await this.saveState();
  }

  /**
   * Checks if there's an active tour.
   */
  hasActiveTour(): boolean {
    return this.getState().activeTour !== null;
  }

  /**
   * Marks a tour as complete.
   */
  async markTourComplete(tourId: string, skipped = false): Promise<void> {
    const state = this.getState();
    state.completedTours[tourId] = {
      completedAt: Date.now(),
      skipped,
    };
    await this.saveState();
  }

  /**
   * Marks a step as complete.
   */
  async markStepComplete(stepId: string, skipped = false): Promise<void> {
    const state = this.getState();
    state.completedSteps[stepId] = {
      completedAt: Date.now(),
      skipped,
    };
    await this.saveState();
  }

  /**
   * Checks if a tour has been completed.
   */
  isTourComplete(tourId: string): boolean {
    return tourId in this.getState().completedTours;
  }

  /**
   * Checks if a step has been completed.
   */
  isStepComplete(stepId: string): boolean {
    return stepId in this.getState().completedSteps;
  }

  /**
   * Gets completion record for a tour.
   */
  getTourCompletion(tourId: string): CompletionRecord | undefined {
    return this.getState().completedTours[tourId];
  }

  /**
   * Gets completion record for a step.
   */
  getStepCompletion(stepId: string): CompletionRecord | undefined {
    return this.getState().completedSteps[stepId];
  }

  /**
   * Gets all completed step IDs.
   */
  getCompletedStepIds(): string[] {
    return Object.keys(this.getState().completedSteps);
  }

  /**
   * Gets all completed tour IDs.
   */
  getCompletedTourIds(): string[] {
    return Object.keys(this.getState().completedTours);
  }

  /**
   * Resets all state.
   */
  async reset(): Promise<void> {
    const state = this.getState();
    state.activeTour = null;
    state.completedTours = {};
    state.completedSteps = {};
    await this.saveState();
  }

  /**
   * Resets completion state but keeps active tour.
   */
  async resetCompletions(): Promise<void> {
    const state = this.getState();
    state.completedTours = {};
    state.completedSteps = {};
    await this.saveState();
  }
}
