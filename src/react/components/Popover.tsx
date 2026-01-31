/**
 * Popover display component.
 */

import React, { useState, useEffect, useRef, type ReactElement } from 'react';
import type { StepComponentProps } from '../types.js';
import { StepControls } from './StepControls.js';
import { Position } from '../../core/steps/types.js';

/**
 * Larger popover with richer content support.
 */
export function Popover({
  step,
  target,
  tour,
  index,
  total,
  next,
  prev,
  skip,
  dismiss,
  isFirst,
  isLast,
}: StepComponentProps): ReactElement | null {
  const popoverRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({
    position: 'absolute',
    visibility: 'hidden',
  });
  const [actualPosition, setActualPosition] = useState<Position>(Position.Bottom);

  useEffect(() => {
    if (!target || !popoverRef.current) return;

    const updatePosition = () => {
      if (!popoverRef.current) return;

      const targetRect = target.getBoundingClientRect();
      const popoverRect = popoverRef.current.getBoundingClientRect();
      const padding = 16;
      let position = step.display.position || Position.Auto;

      // Auto-detect best position
      if (position === Position.Auto) {
        const spaceBelow = window.innerHeight - targetRect.bottom;
        const spaceAbove = targetRect.top;
        const spaceRight = window.innerWidth - targetRect.right;
        const spaceLeft = targetRect.left;

        if (spaceBelow >= popoverRect.height + padding) {
          position = Position.Bottom;
        } else if (spaceAbove >= popoverRect.height + padding) {
          position = Position.Top;
        } else if (spaceRight >= popoverRect.width + padding) {
          position = Position.Right;
        } else if (spaceLeft >= popoverRect.width + padding) {
          position = Position.Left;
        } else {
          position = Position.Bottom;
        }
      }

      let top = 0;
      let left = 0;

      switch (position) {
        case Position.Top:
          top = targetRect.top - popoverRect.height - padding + window.scrollY;
          left = targetRect.left + (targetRect.width - popoverRect.width) / 2 + window.scrollX;
          break;
        case Position.Bottom:
        default:
          top = targetRect.bottom + padding + window.scrollY;
          left = targetRect.left + (targetRect.width - popoverRect.width) / 2 + window.scrollX;
          break;
        case Position.Left:
          top = targetRect.top + (targetRect.height - popoverRect.height) / 2 + window.scrollY;
          left = targetRect.left - popoverRect.width - padding + window.scrollX;
          break;
        case Position.Right:
          top = targetRect.top + (targetRect.height - popoverRect.height) / 2 + window.scrollY;
          left = targetRect.right + padding + window.scrollX;
          break;
      }

      // Keep in viewport
      left = Math.max(padding, Math.min(left, window.innerWidth - popoverRect.width - padding));
      top = Math.max(padding + window.scrollY, top);

      setStyle({
        position: 'absolute',
        top: `${top}px`,
        left: `${left}px`,
        visibility: 'visible',
      });
      setActualPosition(position);
    };

    updatePosition();

    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [target, step.display.position]);

  // Close on click outside
  useEffect(() => {
    if (step.display.dismissible === false) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        target &&
        !target.contains(e.target as Node)
      ) {
        dismiss();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dismiss, step.display.dismissible, target]);

  if (!target) return null;

  return (
    <div
      ref={popoverRef}
      className={`sherpa-popover sherpa-popover-${actualPosition}`}
      style={style}
      role="dialog"
      aria-labelledby={`sherpa-title-${step.id}`}
    >
      <div className="sherpa-popover-arrow" />
      <div className="sherpa-popover-content">
        <h3 id={`sherpa-title-${step.id}`} className="sherpa-title">
          {step.title}
        </h3>
        {step.content && (
          <div className="sherpa-content sherpa-content-rich">
            {step.content}
          </div>
        )}
        {tour && (
          <StepControls
            onNext={next}
            onPrev={prev}
            onSkip={skip}
            isFirst={isFirst}
            isLast={isLast}
            index={index}
            total={total}
          />
        )}
      </div>
    </div>
  );
}
