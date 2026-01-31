/**
 * Registry for step definitions.
 */

import type { Step, StepInput } from './types.js';

/**
 * Manages step registration and retrieval.
 */
export class StepRegistry {
  private steps: Map<string, Step> = new Map();

  /**
   * Registers a step.
   *
   * @param id - Unique step identifier
   * @param input - Step configuration
   * @throws If a step with the same ID already exists
   */
  register(id: string, input: StepInput): void {
    if (this.steps.has(id)) {
      throw new Error(`Step with id "${id}" is already registered`);
    }

    this.steps.set(id, { id, ...input });
  }

  /**
   * Registers multiple steps.
   *
   * @param steps - Array of steps with IDs
   * @throws If any step ID is already registered
   */
  registerAll(steps: Step[]): void {
    for (const step of steps) {
      if (this.steps.has(step.id)) {
        throw new Error(`Step with id "${step.id}" is already registered`);
      }
    }

    for (const step of steps) {
      this.steps.set(step.id, step);
    }
  }

  /**
   * Gets a step by ID.
   *
   * @param id - Step ID
   * @returns Step or undefined if not found
   */
  get(id: string): Step | undefined {
    return this.steps.get(id);
  }

  /**
   * Checks if a step exists.
   *
   * @param id - Step ID
   * @returns True if step exists
   */
  has(id: string): boolean {
    return this.steps.has(id);
  }

  /**
   * Gets all registered steps.
   *
   * @returns Array of all steps
   */
  getAll(): Step[] {
    return Array.from(this.steps.values());
  }

  /**
   * Unregisters a step.
   *
   * @param id - Step ID
   * @returns True if step was removed
   */
  unregister(id: string): boolean {
    return this.steps.delete(id);
  }

  /**
   * Clears all registered steps.
   */
  clear(): void {
    this.steps.clear();
  }

  /**
   * Gets the count of registered steps.
   */
  get count(): number {
    return this.steps.size;
  }
}
