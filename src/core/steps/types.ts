/**
 * Step type definitions for Sherpa.
 */

/**
 * Display type for step UI treatment.
 */
export enum DisplayType {
  /** Dims everything except target, tooltip alongside */
  Spotlight = 'spotlight',

  /** Simple tooltip pointing to target */
  Tooltip = 'tooltip',

  /** Centered modal overlay */
  Modal = 'modal',

  /** Pulsing dot/ring on target (click to reveal) */
  Beacon = 'beacon',

  /** Full-screen overlay with cutout around target */
  Coachmark = 'coachmark',

  /** Larger tooltip with richer content */
  Popover = 'popover',

  /** Persistent clickable indicator on element */
  Hotspot = 'hotspot',

  /** Top/bottom banner, optional target highlight */
  Banner = 'banner',

  /** Subtle dot/badge indicator on target */
  Nudge = 'nudge',
}

/**
 * Position hint for tooltip/popover placement.
 */
export enum Position {
  Top = 'top',
  Bottom = 'bottom',
  Left = 'left',
  Right = 'right',
  Auto = 'auto',
}

/**
 * Display configuration for a step.
 * UI adapters interpret this to render appropriate components.
 */
export interface DisplayConfig {
  /** The type of UI treatment */
  type: DisplayType;

  /** Position hint for tooltip placement */
  position?: Position;

  /** Whether to dim/blur the background */
  backdrop?: boolean;

  /** Whether user can click through to target element */
  interactive?: boolean;

  /** Whether clicking outside dismisses the step */
  dismissible?: boolean;

  /** Whether to animate/pulse to draw attention */
  pulse?: boolean;
}

/**
 * Context provided to conditional next step resolvers.
 * Defined here to avoid circular dependency with navigation module.
 */
export interface StepContext {
  /** Current tour ID (null if ad-hoc step) */
  tourId: string | null;

  /** Current step ID */
  stepId: string;

  /** Current step index within tour */
  index: number;

  /** Total steps in tour */
  total: number;

  /** IDs of completed steps */
  completedSteps: string[];

  /** Allow custom context data */
  [key: string]: unknown;
}

/**
 * Function to determine the next step dynamically.
 */
export type NextStepResolver = (ctx: StepContext) => string | null;

/**
 * Step definition.
 */
export interface Step {
  /** Unique identifier */
  id: string;

  /** Abstract target identifier (mapped by UI adapters) */
  target: string;

  /** Step title */
  title: string;

  /** Step content/description */
  content?: string;

  /** Display configuration */
  display: DisplayConfig;

  /** Next step ID, null for end, or function for conditional */
  next?: string | null | NextStepResolver;

  /** Custom metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Input for registering a step (id provided separately).
 */
export type StepInput = Omit<Step, 'id'>;

/**
 * Type guard to check if next is a resolver function.
 */
export function isNextStepResolver(
  next: Step['next']
): next is NextStepResolver {
  return typeof next === 'function';
}
