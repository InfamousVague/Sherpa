/**
 * Sherpa overlay that auto-renders current step.
 */

import { useMemo, type ReactElement, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { useSherpa } from './hooks/useSherpa.js';
import type { SherpaOverlayProps, StepComponentProps } from './types.js';
import { DisplayType } from '../core/steps/types.js';

// Default components
import { Tooltip } from './components/Tooltip.js';
import { Spotlight } from './components/Spotlight.js';
import { Modal } from './components/Modal.js';
import { Beacon } from './components/Beacon.js';
import { Coachmark } from './components/Coachmark.js';
import { Popover } from './components/Popover.js';
import { Hotspot } from './components/Hotspot.js';
import { Banner } from './components/Banner.js';
import { Nudge } from './components/Nudge.js';

/**
 * Default component map for display types.
 */
const defaultComponents: Record<DisplayType, ComponentType<StepComponentProps>> = {
  [DisplayType.Tooltip]: Tooltip,
  [DisplayType.Spotlight]: Spotlight,
  [DisplayType.Modal]: Modal,
  [DisplayType.Beacon]: Beacon,
  [DisplayType.Coachmark]: Coachmark,
  [DisplayType.Popover]: Popover,
  [DisplayType.Hotspot]: Hotspot,
  [DisplayType.Banner]: Banner,
  [DisplayType.Nudge]: Nudge,
};

/**
 * Overlay component that automatically renders the current step.
 *
 * @example
 * ```tsx
 * // Basic usage - renders all step types automatically
 * <SherpaProvider sherpa={sherpa}>
 *   <SherpaOverlay />
 *   <App />
 * </SherpaProvider>
 * ```
 *
 * @example
 * ```tsx
 * // Custom component for specific display type
 * <SherpaOverlay
 *   components={{
 *     tooltip: MyCustomTooltip,
 *   }}
 * />
 * ```
 *
 * @example
 * ```tsx
 * // Render without portal
 * <SherpaOverlay portal={false} />
 * ```
 */
export function SherpaOverlay({
  components: componentOverrides = {},
  className = '',
  portal = true,
  portalContainer,
}: SherpaOverlayProps): ReactElement | null {
  const {
    currentStep,
    currentTour,
    progress,
    next,
    prev,
    skip,
    dismiss,
    getTarget,
  } = useSherpa();

  // Merge default components with overrides
  const components = useMemo<Record<DisplayType, ComponentType<StepComponentProps>>>(
    () => ({
      ...defaultComponents,
      ...(componentOverrides as Record<DisplayType, ComponentType<StepComponentProps>>),
    }),
    [componentOverrides]
  );

  // Don't render if no active step
  if (!currentStep) return null;

  // Get target element
  const target = getTarget(currentStep.target);

  // Get the appropriate component for this display type
  const Component = components[currentStep.display.type];
  if (!Component) {
    console.warn(`No component found for display type: ${currentStep.display.type}`);
    return null;
  }

  // Build props
  const componentProps: StepComponentProps = {
    step: currentStep,
    target,
    tour: currentTour,
    index: progress?.index ?? 0,
    total: progress?.total ?? 1,
    next,
    prev,
    skip,
    dismiss,
    isFirst: (progress?.index ?? 0) === 0,
    isLast: (progress?.index ?? 0) === (progress?.total ?? 1) - 1,
  };

  const content = (
    <div className={`sherpa-overlay ${className}`.trim()}>
      <Component {...componentProps} />
    </div>
  );

  // Render with or without portal
  if (portal && typeof document !== 'undefined') {
    const container = portalContainer ?? document.body;
    return createPortal(content, container);
  }

  return content;
}
