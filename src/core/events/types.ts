/**
 * Event type definitions for Sherpa.
 */

import type { Step } from '../steps/types.js';
import type { Tour } from '../tours/types.js';

/**
 * Payload for tour start events.
 */
export interface TourStartPayload {
  /** The tour that started */
  tour: Tour;

  /** The first step of the tour */
  step: Step;
}

/**
 * Direction of navigation.
 */
export type NavigationDirection = 'next' | 'prev' | 'jump';

/**
 * Payload for step change events.
 */
export interface StepChangePayload {
  /** The current tour (null if ad-hoc step) */
  tour: Tour | null;

  /** The new current step */
  step: Step;

  /** Current step index within tour */
  index: number;

  /** Total steps in tour */
  total: number;

  /** How we got to this step */
  direction: NavigationDirection;
}

/**
 * Payload for tour complete events.
 */
export interface TourCompletePayload {
  /** The completed tour */
  tour: Tour;

  /** Total steps completed */
  totalSteps: number;
}

/**
 * Payload for tour skip events.
 */
export interface TourSkipPayload {
  /** The skipped tour */
  tour: Tour;

  /** The step where user skipped */
  step: Step;

  /** Number of steps remaining when skipped */
  stepsRemaining: number;
}

/**
 * Payload for dismiss events.
 */
export interface DismissPayload {
  /** The tour being dismissed (null if ad-hoc step) */
  tour: Tour | null;

  /** The step being dismissed */
  step: Step;
}

/**
 * Map of event names to their payload types.
 */
export interface SherpaEventMap {
  /** Fired when a tour starts */
  tourStart: TourStartPayload;

  /** Fired when the current step changes */
  stepChange: StepChangePayload;

  /** Fired when a tour is completed */
  tourComplete: TourCompletePayload;

  /** Fired when a tour is skipped */
  tourSkip: TourSkipPayload;

  /** Fired when user dismisses current step/tour */
  dismiss: DismissPayload;

  /** Index signature for type compatibility */
  [key: string]:
    | TourStartPayload
    | StepChangePayload
    | TourCompletePayload
    | TourSkipPayload
    | DismissPayload;
}

/**
 * Valid event names for Sherpa.
 */
export type SherpaEventName = keyof SherpaEventMap;

/**
 * Listener function type for a specific event.
 */
export type EventListener<T> = (payload: T) => void;

/**
 * Unsubscribe function returned when adding a listener.
 */
export type Unsubscribe = () => void;
