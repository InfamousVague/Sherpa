/**
 * React-specific types for Sherpa.
 */

import type { ReactNode, ComponentType } from 'react';
import type { Step, DisplayType } from '../core/steps/types.js';
import type { Tour } from '../core/tours/types.js';
import type { NavigationDirection } from '../core/events/types.js';

/**
 * Props passed to step display components.
 */
export interface StepComponentProps {
  /** The current step */
  step: Step;

  /** The target element (null if not found) */
  target: HTMLElement | null;

  /** Current tour (null if ad-hoc step) */
  tour: Tour | null;

  /** Current step index */
  index: number;

  /** Total steps in tour */
  total: number;

  /** Go to next step */
  next: () => void;

  /** Go to previous step */
  prev: () => void;

  /** Skip the tour */
  skip: () => void;

  /** Dismiss current step */
  dismiss: () => void;

  /** Whether this is the first step */
  isFirst: boolean;

  /** Whether this is the last step */
  isLast: boolean;
}

/**
 * Map of display types to custom components.
 */
export type ComponentOverrides = Partial<
  Record<DisplayType, ComponentType<StepComponentProps>>
>;

/**
 * Sherpa context value.
 */
export interface SherpaContextValue {
  /** Current step being displayed */
  currentStep: Step | null;

  /** Current tour (null if ad-hoc step or no active tour) */
  currentTour: Tour | null;

  /** Current progress */
  progress: { index: number; total: number } | null;

  /** Whether a tour is active */
  isActive: boolean;

  /** Navigation direction of last step change */
  direction: NavigationDirection | null;

  /** Navigate to next step */
  next: () => Promise<void>;

  /** Navigate to previous step */
  prev: () => Promise<void>;

  /** Skip the current tour */
  skip: () => Promise<void>;

  /** Dismiss the current step/tour */
  dismiss: () => Promise<void>;

  /** Complete the current tour */
  complete: () => Promise<void>;

  /** Start a tour */
  start: (tourId: string) => Promise<void>;

  /** Show a single step */
  show: (stepId: string) => Promise<void>;

  /** Check if a tour has been completed */
  hasCompleted: (tourId: string) => boolean;

  /** Register a target element */
  registerTarget: (id: string, element: HTMLElement | null) => void;

  /** Get a target element by ID */
  getTarget: (id: string) => HTMLElement | null;
}

/**
 * Props for SherpaProvider.
 */
export interface SherpaProviderProps {
  /** Sherpa instance */
  sherpa: {
    ready: Promise<void>;
    on: Function;
    off: Function;
    next: () => Promise<void>;
    prev: () => Promise<void>;
    skip: () => Promise<void>;
    dismiss: () => Promise<void>;
    complete: () => Promise<void>;
    start: (tourId: string) => Promise<void>;
    show: (stepId: string) => Promise<void>;
    hasCompleted: (tourId: string) => boolean;
    getCurrentStep: () => Step | null;
    getCurrentTour: () => Tour | null;
    getProgress: () => { index: number; total: number } | null;
    isActive: () => boolean;
  };

  /** Children */
  children: ReactNode;
}

/**
 * Props for SherpaOverlay.
 */
export interface SherpaOverlayProps {
  /** Custom component overrides by display type */
  components?: ComponentOverrides;

  /** Additional class name for the overlay container */
  className?: string;

  /** Whether to render a portal (default: true) */
  portal?: boolean;

  /** Portal container (default: document.body) */
  portalContainer?: HTMLElement;
}

/**
 * Props for StepControls component.
 */
export interface StepControlsProps {
  /** Go to next step */
  onNext: () => void;

  /** Go to previous step */
  onPrev: () => void;

  /** Skip the tour */
  onSkip: () => void;

  /** Whether this is the first step */
  isFirst: boolean;

  /** Whether this is the last step */
  isLast: boolean;

  /** Current step index */
  index: number;

  /** Total steps */
  total: number;

  /** Additional class name */
  className?: string;

  /** Custom labels */
  labels?: {
    next?: string;
    prev?: string;
    skip?: string;
    finish?: string;
  };
}
