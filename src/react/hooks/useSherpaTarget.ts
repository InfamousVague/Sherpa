/**
 * Hook for registering target refs.
 */

import { useEffect, useRef, useCallback } from 'react';
import { useSherpa } from './useSherpa.js';

/**
 * Hook to register an element as a Sherpa target.
 *
 * Use this for dynamically rendered elements or when data attributes
 * aren't convenient. For static elements, prefer using `data-sherpa="id"`.
 *
 * @param targetId - The target ID to register
 * @returns Ref callback to attach to the element
 *
 * @example
 * ```tsx
 * function DynamicButton() {
 *   const targetRef = useSherpaTarget('dynamic-btn');
 *
 *   return <button ref={targetRef}>Click me</button>;
 * }
 * ```
 */
export function useSherpaTarget(
  targetId: string
): (element: HTMLElement | null) => void {
  const { registerTarget } = useSherpa();
  const elementRef = useRef<HTMLElement | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      registerTarget(targetId, null);
    };
  }, [targetId, registerTarget]);

  // Ref callback
  const setRef = useCallback(
    (element: HTMLElement | null) => {
      elementRef.current = element;
      registerTarget(targetId, element);
    },
    [targetId, registerTarget]
  );

  return setRef;
}
