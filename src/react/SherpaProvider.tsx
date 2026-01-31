/**
 * Sherpa React Provider.
 */

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
  type ReactElement,
} from 'react';
import { SherpaContext } from './context.js';
import type { SherpaProviderProps, SherpaContextValue } from './types.js';
import type { Step } from '../core/steps/types.js';
import type { Tour } from '../core/tours/types.js';
import type { NavigationDirection, StepChangePayload } from '../core/events/types.js';

/**
 * Provider component that makes Sherpa available to child components.
 *
 * @example
 * ```tsx
 * import { Sherpa, createMemoryAdapter } from 'sherpa';
 * import { SherpaProvider, SherpaOverlay } from 'sherpa/react';
 *
 * const sherpa = new Sherpa({ storage: createMemoryAdapter() });
 *
 * function App() {
 *   return (
 *     <SherpaProvider sherpa={sherpa}>
 *       <SherpaOverlay />
 *       <YourApp />
 *     </SherpaProvider>
 *   );
 * }
 * ```
 */
export function SherpaProvider({
  sherpa,
  children,
}: SherpaProviderProps): ReactElement {
  const [currentStep, setCurrentStep] = useState<Step | null>(null);
  const [currentTour, setCurrentTour] = useState<Tour | null>(null);
  const [progress, setProgress] = useState<{ index: number; total: number } | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [direction, setDirection] = useState<NavigationDirection | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Target registry for ref-based registration
  const targetRegistry = useRef<Map<string, HTMLElement>>(new Map());

  // Initialize state from Sherpa instance
  useEffect(() => {
    let mounted = true;

    sherpa.ready.then(() => {
      if (!mounted) return;

      setCurrentStep(sherpa.getCurrentStep());
      setCurrentTour(sherpa.getCurrentTour());
      setProgress(sherpa.getProgress());
      setIsActive(sherpa.isActive());
      setIsReady(true);
    });

    return () => {
      mounted = false;
    };
  }, [sherpa]);

  // Subscribe to Sherpa events
  useEffect(() => {
    if (!isReady) return;

    const handleStepChange = (payload: StepChangePayload) => {
      setCurrentStep(payload.step);
      setCurrentTour(payload.tour);
      setProgress({ index: payload.index, total: payload.total });
      setDirection(payload.direction);
      setIsActive(true);
    };

    const handleTourComplete = () => {
      setCurrentStep(null);
      setCurrentTour(null);
      setProgress(null);
      setIsActive(false);
      setDirection(null);
    };

    const handleDismiss = () => {
      setCurrentStep(null);
      setCurrentTour(null);
      setProgress(null);
      setIsActive(false);
      setDirection(null);
    };

    const unsubStepChange = sherpa.on('stepChange', handleStepChange);
    const unsubTourComplete = sherpa.on('tourComplete', handleTourComplete);
    const unsubTourSkip = sherpa.on('tourSkip', handleTourComplete);
    const unsubDismiss = sherpa.on('dismiss', handleDismiss);

    return () => {
      unsubStepChange();
      unsubTourComplete();
      unsubTourSkip();
      unsubDismiss();
    };
  }, [sherpa, isReady]);

  // Navigation methods
  const next = useCallback(() => sherpa.next(), [sherpa]);
  const prev = useCallback(() => sherpa.prev(), [sherpa]);
  const skip = useCallback(() => sherpa.skip(), [sherpa]);
  const dismiss = useCallback(() => sherpa.dismiss(), [sherpa]);
  const complete = useCallback(() => sherpa.complete(), [sherpa]);
  const start = useCallback((tourId: string) => sherpa.start(tourId), [sherpa]);
  const show = useCallback((stepId: string) => sherpa.show(stepId), [sherpa]);
  const hasCompleted = useCallback(
    (tourId: string) => sherpa.hasCompleted(tourId),
    [sherpa]
  );

  // Target registration
  const registerTarget = useCallback((id: string, element: HTMLElement | null) => {
    if (element) {
      targetRegistry.current.set(id, element);
    } else {
      targetRegistry.current.delete(id);
    }
  }, []);

  // Get target element (checks registry first, then data attribute)
  const getTarget = useCallback((id: string): HTMLElement | null => {
    // Check registry first
    const registered = targetRegistry.current.get(id);
    if (registered) return registered;

    // Fall back to data attribute
    if (typeof document !== 'undefined') {
      return document.querySelector(`[data-sherpa="${id}"]`);
    }

    return null;
  }, []);

  const value: SherpaContextValue = useMemo(
    () => ({
      currentStep,
      currentTour,
      progress,
      isActive,
      direction,
      next,
      prev,
      skip,
      dismiss,
      complete,
      start,
      show,
      hasCompleted,
      registerTarget,
      getTarget,
    }),
    [
      currentStep,
      currentTour,
      progress,
      isActive,
      direction,
      next,
      prev,
      skip,
      dismiss,
      complete,
      start,
      show,
      hasCompleted,
      registerTarget,
      getTarget,
    ]
  );

  return (
    <SherpaContext.Provider value={value}>{children}</SherpaContext.Provider>
  );
}
