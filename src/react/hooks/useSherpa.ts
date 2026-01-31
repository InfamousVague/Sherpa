/**
 * Main Sherpa hook.
 */

import { useContext } from 'react';
import { SherpaContext } from '../context.js';
import type { SherpaContextValue } from '../types.js';

/**
 * Hook to access Sherpa context.
 *
 * @returns Sherpa context value
 * @throws If used outside of SherpaProvider
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { currentStep, next, prev, isActive } = useSherpa();
 *
 *   if (!isActive) return null;
 *
 *   return (
 *     <div>
 *       <h2>{currentStep?.title}</h2>
 *       <button onClick={prev}>Back</button>
 *       <button onClick={next}>Next</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useSherpa(): SherpaContextValue {
  const context = useContext(SherpaContext);

  if (!context) {
    throw new Error('useSherpa must be used within a SherpaProvider');
  }

  return context;
}
