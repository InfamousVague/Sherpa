/**
 * Main Sherpa class.
 */

import {
  StorageEnabled,
  type StorageEnabledOptions,
} from '../core/StorageEnabled.js';
import { StepRegistry } from '../core/steps/StepRegistry.js';
import { TourRegistry } from '../core/tours/TourRegistry.js';
import { StateManager } from '../core/state/StateManager.js';
import { Navigator } from '../core/navigation/Navigator.js';
import { EventEmitter } from '../core/events/EventEmitter.js';
import type { Step, StepInput } from '../core/steps/types.js';
import type { Tour, TourInput } from '../core/tours/types.js';
import type {
  SherpaEventMap,
  SherpaEventName,
  EventListener,
  Unsubscribe,
  NavigationDirection,
} from '../core/events/types.js';

/**
 * Configuration options for Sherpa.
 */
export interface SherpaOptions extends StorageEnabledOptions {}

/**
 * Main Sherpa guided tour class.
 */
export class Sherpa extends StorageEnabled {
  private stepRegistry: StepRegistry;
  private tourRegistry: TourRegistry;
  private stateManager: StateManager;
  private navigator: Navigator;
  private events: EventEmitter<SherpaEventMap>;

  /** Custom context data for step resolvers */
  private customContext: Record<string, unknown> = {};

  constructor(options: SherpaOptions) {
    super(options);

    this.stepRegistry = new StepRegistry();
    this.tourRegistry = new TourRegistry();
    this.events = new EventEmitter();

    this.stateManager = new StateManager({
      getState: () => this.data,
      saveState: () => this.save(),
    });

    this.navigator = new Navigator({
      stepRegistry: this.stepRegistry,
    });
  }

  // ============================================================
  // Registration
  // ============================================================

  /**
   * Registers a step.
   */
  step(id: string, input: StepInput): void {
    this.stepRegistry.register(id, input);
  }

  /**
   * Registers multiple steps.
   */
  steps(steps: Step[]): void {
    this.stepRegistry.registerAll(steps);
  }

  /**
   * Registers a tour.
   */
  tour(id: string, input: TourInput): void {
    this.tourRegistry.register(id, input);
  }

  /**
   * Registers multiple tours.
   */
  tours(tours: Tour[]): void {
    this.tourRegistry.registerAll(tours);
  }

  // ============================================================
  // Queries
  // ============================================================

  /**
   * Gets a step by ID.
   */
  getStep(id: string): Step | undefined {
    return this.stepRegistry.get(id);
  }

  /**
   * Gets a tour by ID.
   */
  getTour(id: string): Tour | undefined {
    return this.tourRegistry.get(id);
  }

  /**
   * Gets the current step (if any).
   */
  getCurrentStep(): Step | null {
    const active = this.stateManager.getActiveTour();
    if (!active) return null;
    return this.stepRegistry.get(active.stepId) ?? null;
  }

  /**
   * Gets the current tour (if any).
   */
  getCurrentTour(): Tour | null {
    const active = this.stateManager.getActiveTour();
    if (!active) return null;
    return this.tourRegistry.get(active.tourId) ?? null;
  }

  /**
   * Checks if a tour is active.
   */
  isActive(): boolean {
    return this.stateManager.hasActiveTour();
  }

  /**
   * Checks if a tour has been completed.
   */
  hasCompleted(tourId: string): boolean {
    return this.stateManager.isTourComplete(tourId);
  }

  /**
   * Gets current step index and total.
   */
  getProgress(): { index: number; total: number } | null {
    const active = this.stateManager.getActiveTour();
    if (!active) return null;

    const tour = this.tourRegistry.get(active.tourId);
    if (!tour) return null;

    return {
      index: active.stepIndex,
      total: tour.steps.length,
    };
  }

  // ============================================================
  // Context
  // ============================================================

  /**
   * Sets custom context data for step resolvers.
   */
  setContext(data: Record<string, unknown>): void {
    this.customContext = { ...this.customContext, ...data };
  }

  /**
   * Clears custom context data.
   */
  clearContext(): void {
    this.customContext = {};
  }

  // ============================================================
  // Navigation
  // ============================================================

  /**
   * Starts a tour.
   */
  async start(tourId: string): Promise<void> {
    const tour = this.tourRegistry.get(tourId);
    if (!tour) {
      throw new Error(`Tour "${tourId}" not found`);
    }

    const step = this.stepRegistry.get(tour.start);
    if (!step) {
      throw new Error(`Start step "${tour.start}" not found`);
    }

    const stepIndex = this.navigator.getStepIndex(tour, tour.start);
    await this.stateManager.setActiveTour(tourId, tour.start, stepIndex);

    this.events.emit('tourStart', { tour, step });
    this.emitStepChange(tour, step, stepIndex, 'jump');
  }

  /**
   * Shows a single step (ad-hoc, no tour).
   */
  async show(stepId: string): Promise<void> {
    const step = this.stepRegistry.get(stepId);
    if (!step) {
      throw new Error(`Step "${stepId}" not found`);
    }

    // Clear any active tour
    await this.stateManager.clearActiveTour();

    this.emitStepChange(null, step, 0, 'jump');
  }

  /**
   * Advances to the next step.
   */
  async next(): Promise<void> {
    const active = this.stateManager.getActiveTour();
    if (!active) return;

    const tour = this.tourRegistry.get(active.tourId);
    const currentStep = this.stepRegistry.get(active.stepId);
    if (!tour || !currentStep) return;

    const state = this.navigator.buildNavigationState(
      tour,
      currentStep,
      this.stateManager.getCompletedStepIds()
    );

    const nextStepId = this.navigator.getNextStepInTour(
      tour,
      active.stepId,
      state,
      this.customContext
    );

    // Mark current step complete
    await this.stateManager.markStepComplete(active.stepId);

    if (!nextStepId) {
      // Tour complete
      await this.completeTour(tour, false);
      return;
    }

    const nextStep = this.stepRegistry.get(nextStepId);
    if (!nextStep) return;

    const nextIndex = this.navigator.getStepIndex(tour, nextStepId);
    await this.stateManager.updateCurrentStep(nextStepId, nextIndex);

    this.emitStepChange(tour, nextStep, nextIndex, 'next');
  }

  /**
   * Goes back to the previous step.
   */
  async prev(): Promise<void> {
    const active = this.stateManager.getActiveTour();
    if (!active) return;

    const tour = this.tourRegistry.get(active.tourId);
    if (!tour) return;

    const prevStepId = this.navigator.getPrevStepInTour(tour, active.stepId);
    if (!prevStepId) return;

    const prevStep = this.stepRegistry.get(prevStepId);
    if (!prevStep) return;

    const prevIndex = this.navigator.getStepIndex(tour, prevStepId);
    await this.stateManager.updateCurrentStep(prevStepId, prevIndex);

    this.emitStepChange(tour, prevStep, prevIndex, 'prev');
  }

  /**
   * Jumps to a specific step within the current tour.
   */
  async goTo(stepId: string): Promise<void> {
    const active = this.stateManager.getActiveTour();
    if (!active) return;

    const tour = this.tourRegistry.get(active.tourId);
    if (!tour) return;

    if (!this.navigator.isStepInTour(tour, stepId)) {
      throw new Error(`Step "${stepId}" is not part of tour "${tour.id}"`);
    }

    const step = this.stepRegistry.get(stepId);
    if (!step) return;

    const index = this.navigator.getStepIndex(tour, stepId);
    await this.stateManager.updateCurrentStep(stepId, index);

    this.emitStepChange(tour, step, index, 'jump');
  }

  /**
   * Skips the current tour.
   */
  async skip(): Promise<void> {
    const active = this.stateManager.getActiveTour();
    if (!active) return;

    const tour = this.tourRegistry.get(active.tourId);
    const step = this.stepRegistry.get(active.stepId);
    if (!tour || !step) return;

    const remaining = this.navigator.getRemainingSteps(tour, active.stepId);

    this.events.emit('tourSkip', {
      tour,
      step,
      stepsRemaining: remaining,
    });

    await this.completeTour(tour, true);
  }

  /**
   * Dismisses the current step/tour.
   */
  async dismiss(): Promise<void> {
    const active = this.stateManager.getActiveTour();
    const tour = active ? this.tourRegistry.get(active.tourId) ?? null : null;
    const step = active ? this.stepRegistry.get(active.stepId) : null;

    if (step) {
      this.events.emit('dismiss', { tour, step });
    }

    await this.stateManager.clearActiveTour();
  }

  /**
   * Completes the current tour.
   */
  async complete(): Promise<void> {
    const active = this.stateManager.getActiveTour();
    if (!active) return;

    const tour = this.tourRegistry.get(active.tourId);
    if (!tour) return;

    // Mark remaining steps complete
    await this.stateManager.markStepComplete(active.stepId);
    await this.completeTour(tour, false);
  }

  // ============================================================
  // Events
  // ============================================================

  /**
   * Adds an event listener.
   */
  on<K extends SherpaEventName>(
    event: K,
    listener: EventListener<SherpaEventMap[K]>
  ): Unsubscribe {
    return this.events.on(event, listener);
  }

  /**
   * Adds a one-time event listener.
   */
  once<K extends SherpaEventName>(
    event: K,
    listener: EventListener<SherpaEventMap[K]>
  ): Unsubscribe {
    return this.events.once(event, listener);
  }

  /**
   * Removes an event listener.
   */
  off<K extends SherpaEventName>(
    event: K,
    listener: EventListener<SherpaEventMap[K]>
  ): boolean {
    return this.events.off(event, listener);
  }

  // ============================================================
  // State
  // ============================================================

  /**
   * Resets all state.
   */
  async reset(): Promise<void> {
    await this.stateManager.reset();
  }

  /**
   * Validates all registered tours.
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors = this.tourRegistry.validateAll(this.stepRegistry);
    return {
      valid: errors.length === 0,
      errors: errors.map((e) => e.message),
    };
  }

  // ============================================================
  // Private Helpers
  // ============================================================

  private emitStepChange(
    tour: Tour | null,
    step: Step,
    index: number,
    direction: NavigationDirection
  ): void {
    const total = tour ? tour.steps.length : 1;
    this.events.emit('stepChange', { tour, step, index, total, direction });
  }

  private async completeTour(tour: Tour, skipped: boolean): Promise<void> {
    await this.stateManager.markTourComplete(tour.id, skipped);
    await this.stateManager.clearActiveTour();

    if (!skipped) {
      this.events.emit('tourComplete', {
        tour,
        totalSteps: tour.steps.length,
      });
    }
  }
}
