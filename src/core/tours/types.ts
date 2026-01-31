/**
 * Tour type definitions for Sherpa.
 */

/**
 * Tour definition.
 */
export interface Tour {
  /** Unique identifier */
  id: string;

  /** Starting step ID */
  start: string;

  /** Step IDs included in this tour */
  steps: string[];

  /** Custom metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Input for registering a tour (id provided separately).
 */
export type TourInput = Omit<Tour, 'id'>;
