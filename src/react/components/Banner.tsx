/**
 * Banner display component.
 */

import { type ReactElement } from 'react';
import type { StepComponentProps } from '../types.js';
import { Position } from '../../core/steps/types.js';

/**
 * Top or bottom banner notification.
 */
export function Banner({
  step,
  target: _target,
  tour,
  index,
  total,
  next,
  prev,
  skip: _skip,
  dismiss,
  isFirst,
  isLast,
}: StepComponentProps): ReactElement {
  const position = step.display.position === Position.Bottom ? 'bottom' : 'top';

  return (
    <div
      className={`sherpa-banner sherpa-banner-${position}`}
      role="alert"
      aria-labelledby={`sherpa-title-${step.id}`}
    >
      <div className="sherpa-banner-content">
        <div className="sherpa-banner-text">
          <h3 id={`sherpa-title-${step.id}`} className="sherpa-title">
            {step.title}
          </h3>
          {step.content && <p className="sherpa-content">{step.content}</p>}
        </div>
        <div className="sherpa-banner-actions">
          {tour && (
            <>
              <span className="sherpa-progress">
                {index + 1} / {total}
              </span>
              {!isFirst && (
                <button
                  type="button"
                  className="sherpa-btn sherpa-btn-secondary"
                  onClick={prev}
                >
                  Back
                </button>
              )}
              <button
                type="button"
                className="sherpa-btn sherpa-btn-primary"
                onClick={next}
              >
                {isLast ? 'Finish' : 'Next'}
              </button>
            </>
          )}
          {step.display.dismissible !== false && (
            <button
              type="button"
              className="sherpa-banner-close"
              onClick={dismiss}
              aria-label="Dismiss"
            >
              ×
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
