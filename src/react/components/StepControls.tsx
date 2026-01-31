/**
 * Step navigation controls component.
 */

import { type ReactElement } from 'react';
import type { StepControlsProps } from '../types.js';

/**
 * Navigation controls for tour steps.
 *
 * @example
 * ```tsx
 * <StepControls
 *   onNext={next}
 *   onPrev={prev}
 *   onSkip={skip}
 *   isFirst={index === 0}
 *   isLast={index === total - 1}
 *   index={index}
 *   total={total}
 * />
 * ```
 */
export function StepControls({
  onNext,
  onPrev,
  onSkip,
  isFirst,
  isLast,
  index,
  total,
  className = '',
  labels = {},
}: StepControlsProps): ReactElement {
  const {
    next = 'Next',
    prev = 'Back',
    skip = 'Skip',
    finish = 'Finish',
  } = labels;

  return (
    <div className={`sherpa-controls ${className}`.trim()}>
      <div className="sherpa-controls-left">
        <button
          type="button"
          className="sherpa-btn sherpa-btn-skip"
          onClick={onSkip}
        >
          {skip}
        </button>
      </div>

      <div className="sherpa-controls-center">
        <span className="sherpa-progress">
          {index + 1} / {total}
        </span>
      </div>

      <div className="sherpa-controls-right">
        {!isFirst && (
          <button
            type="button"
            className="sherpa-btn sherpa-btn-prev"
            onClick={onPrev}
          >
            {prev}
          </button>
        )}
        <button
          type="button"
          className="sherpa-btn sherpa-btn-next"
          onClick={onNext}
        >
          {isLast ? finish : next}
        </button>
      </div>
    </div>
  );
}
