/**
 * Registry for tour definitions.
 */

import type { Tour, TourInput } from './types.js';
import type { StepRegistry } from '../steps/StepRegistry.js';

/**
 * Validation error for tours.
 */
export interface TourValidationError {
  tourId: string;
  message: string;
  missingSteps?: string[];
}

/**
 * Manages tour registration and retrieval.
 */
export class TourRegistry {
  private tours: Map<string, Tour> = new Map();

  /**
   * Registers a tour.
   *
   * @param id - Unique tour identifier
   * @param input - Tour configuration
   * @throws If a tour with the same ID already exists
   */
  register(id: string, input: TourInput): void {
    if (this.tours.has(id)) {
      throw new Error(`Tour with id "${id}" is already registered`);
    }

    this.tours.set(id, { id, ...input });
  }

  /**
   * Registers multiple tours.
   *
   * @param tours - Array of tours with IDs
   * @throws If any tour ID is already registered
   */
  registerAll(tours: Tour[]): void {
    for (const tour of tours) {
      if (this.tours.has(tour.id)) {
        throw new Error(`Tour with id "${tour.id}" is already registered`);
      }
    }

    for (const tour of tours) {
      this.tours.set(tour.id, tour);
    }
  }

  /**
   * Gets a tour by ID.
   *
   * @param id - Tour ID
   * @returns Tour or undefined if not found
   */
  get(id: string): Tour | undefined {
    return this.tours.get(id);
  }

  /**
   * Checks if a tour exists.
   *
   * @param id - Tour ID
   * @returns True if tour exists
   */
  has(id: string): boolean {
    return this.tours.has(id);
  }

  /**
   * Gets all registered tours.
   *
   * @returns Array of all tours
   */
  getAll(): Tour[] {
    return Array.from(this.tours.values());
  }

  /**
   * Unregisters a tour.
   *
   * @param id - Tour ID
   * @returns True if tour was removed
   */
  unregister(id: string): boolean {
    return this.tours.delete(id);
  }

  /**
   * Clears all registered tours.
   */
  clear(): void {
    this.tours.clear();
  }

  /**
   * Gets the count of registered tours.
   */
  get count(): number {
    return this.tours.size;
  }

  /**
   * Validates a tour's step references.
   *
   * @param tour - Tour to validate
   * @param stepRegistry - Step registry to check against
   * @returns Validation errors (empty if valid)
   */
  validate(tour: Tour, stepRegistry: StepRegistry): TourValidationError[] {
    const errors: TourValidationError[] = [];
    const missingSteps: string[] = [];

    // Check start step exists
    if (!stepRegistry.has(tour.start)) {
      missingSteps.push(tour.start);
    }

    // Check all step references exist
    for (const stepId of tour.steps) {
      if (!stepRegistry.has(stepId)) {
        missingSteps.push(stepId);
      }
    }

    // Check start is in steps array
    if (!tour.steps.includes(tour.start)) {
      errors.push({
        tourId: tour.id,
        message: `Start step "${tour.start}" is not in the steps array`,
      });
    }

    if (missingSteps.length > 0) {
      errors.push({
        tourId: tour.id,
        message: `Missing step references: ${missingSteps.join(', ')}`,
        missingSteps,
      });
    }

    return errors;
  }

  /**
   * Validates all registered tours.
   *
   * @param stepRegistry - Step registry to check against
   * @returns All validation errors
   */
  validateAll(stepRegistry: StepRegistry): TourValidationError[] {
    const errors: TourValidationError[] = [];

    for (const tour of this.tours.values()) {
      errors.push(...this.validate(tour, stepRegistry));
    }

    return errors;
  }
}
