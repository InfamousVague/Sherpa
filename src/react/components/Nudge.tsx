/**
 * Nudge display component.
 */

import { useState, useEffect, type ReactElement } from 'react';
import type { StepComponentProps } from '../types.js';

/**
 * Subtle dot/badge indicator on the target.
 */
export function Nudge({
  step,
  target,
  tour: _tour,
  index: _index,
  total: _total,
  next,
  prev: _prev,
  skip: _skip,
  dismiss: _dismiss,
  isFirst: _isFirst,
  isLast: _isLast,
}: StepComponentProps): ReactElement | null {
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!target) return;

    const updatePosition = () => {
      const rect = target.getBoundingClientRect();

      // Position nudge at top-right corner
      setPosition({
        top: rect.top - 4 + window.scrollY,
        left: rect.right - 4 + window.scrollX,
      });
    };

    updatePosition();

    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [target]);

  if (!target) return null;

  const handleClick = () => {
    // Clicking the nudge advances the tour
    next();
  };

  return (
    <button
      type="button"
      className="sherpa-nudge"
      style={{
        position: 'absolute',
        top: position.top,
        left: position.left,
      }}
      onClick={handleClick}
      aria-label={step.title}
      title={step.title}
    />
  );
}
