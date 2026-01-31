/**
 * Modal display component.
 */

import React, { useEffect, type ReactElement } from 'react';
import type { StepComponentProps } from '../types.js';
import { StepControls } from './StepControls.js';

/**
 * Centered modal overlay.
 */
export function Modal({
  step,
  target: _target,
  tour,
  index,
  total,
  next,
  prev,
  skip,
  dismiss,
  isFirst,
  isLast,
}: StepComponentProps): ReactElement {
  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && step.display.dismissible !== false) {
        dismiss();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [dismiss, step.display.dismissible]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && step.display.dismissible !== false) {
      dismiss();
    }
  };

  return (
    <div
      className={`sherpa-modal-backdrop ${step.display.backdrop !== false ? 'sherpa-modal-backdrop-dim' : ''}`}
      onClick={handleBackdropClick}
    >
      <div
        className="sherpa-modal"
        role="dialog"
        aria-labelledby={`sherpa-title-${step.id}`}
        aria-modal="true"
      >
        {step.display.dismissible !== false && (
          <button
            type="button"
            className="sherpa-modal-close"
            onClick={dismiss}
            aria-label="Close"
          >
            ×
          </button>
        )}
        <div className="sherpa-modal-content">
          <h3 id={`sherpa-title-${step.id}`} className="sherpa-title">
            {step.title}
          </h3>
          {step.content && <p className="sherpa-content">{step.content}</p>}
        </div>
        {tour && (
          <div className="sherpa-modal-footer">
            <StepControls
              onNext={next}
              onPrev={prev}
              onSkip={skip}
              isFirst={isFirst}
              isLast={isLast}
              index={index}
              total={total}
            />
          </div>
        )}
      </div>
    </div>
  );
}
