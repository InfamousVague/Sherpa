/**
 * Sherpa React integration.
 *
 * @example
 * ```tsx
 * import { Sherpa, createMemoryAdapter, DisplayType } from 'sherpa';
 * import { SherpaProvider, SherpaOverlay } from 'sherpa/react';
 * import 'sherpa/react/styles/sherpa.css';
 *
 * const sherpa = new Sherpa({ storage: createMemoryAdapter() });
 *
 * // Define steps
 * sherpa.step('welcome', {
 *   target: 'header',
 *   title: 'Welcome!',
 *   display: { type: DisplayType.Spotlight },
 * });
 *
 * // Define tour
 * sherpa.tour('onboarding', {
 *   start: 'welcome',
 *   steps: ['welcome'],
 * });
 *
 * function App() {
 *   return (
 *     <SherpaProvider sherpa={sherpa}>
 *       <SherpaOverlay />
 *       <main>
 *         <header data-sherpa="header">My App</header>
 *       </main>
 *     </SherpaProvider>
 *   );
 * }
 * ```
 */

// Provider
export { SherpaProvider } from './SherpaProvider.js';

// Overlay
export { SherpaOverlay } from './SherpaOverlay.js';

// Hooks
export { useSherpa } from './hooks/useSherpa.js';
export { useCurrentStep } from './hooks/useCurrentStep.js';
export { useSherpaTarget } from './hooks/useSherpaTarget.js';

// Components (for custom usage)
export {
  StepControls,
  Tooltip,
  Spotlight,
  Modal,
  Beacon,
  Coachmark,
  Popover,
  Hotspot,
  Banner,
  Nudge,
} from './components/index.js';

// Types
export type {
  SherpaContextValue,
  SherpaProviderProps,
  SherpaOverlayProps,
  StepComponentProps,
  StepControlsProps,
  ComponentOverrides,
} from './types.js';
