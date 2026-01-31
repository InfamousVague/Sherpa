/**
 * Tooltip display component.
 */

import React, { useState, useEffect, useRef, type ReactElement } from 'react';
import type { StepComponentProps } from '../types.js';
import { StepControls } from './StepControls.js';
import { Position } from '../../core/steps/types.js';

/**
 * Calculates tooltip position relative to target.
 */
function calculatePosition(
  target: HTMLElement,
  tooltip: HTMLElement,
  position: Position = Position.Auto
): { top: number; left: number; actualPosition: Position } {
  const targetRect = target.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  const padding = 12;

  let actualPosition = position;

  // Auto-detect best position
  if (position === Position.Auto) {
    const spaceAbove = targetRect.top;
    const spaceBelow = window.innerHeight - targetRect.bottom;
    const spaceRight = window.innerWidth - targetRect.right;

    if (spaceBelow >= tooltipRect.height + padding) {
      actualPosition = Position.Bottom;
    } else if (spaceAbove >= tooltipRect.height + padding) {
      actualPosition = Position.Top;
    } else if (spaceRight >= tooltipRect.width + padding) {
      actualPosition = Position.Right;
    } else {
      actualPosition = Position.Left;
    }
  }

  let top = 0;
  let left = 0;

  switch (actualPosition) {
    case Position.Top:
      top = targetRect.top - tooltipRect.height - padding + window.scrollY;
      left = targetRect.left + (targetRect.width - tooltipRect.width) / 2 + window.scrollX;
      break;
    case Position.Bottom:
      top = targetRect.bottom + padding + window.scrollY;
      left = targetRect.left + (targetRect.width - tooltipRect.width) / 2 + window.scrollX;
      break;
    case Position.Left:
      top = targetRect.top + (targetRect.height - tooltipRect.height) / 2 + window.scrollY;
      left = targetRect.left - tooltipRect.width - padding + window.scrollX;
      break;
    case Position.Right:
      top = targetRect.top + (targetRect.height - tooltipRect.height) / 2 + window.scrollY;
      left = targetRect.right + padding + window.scrollX;
      break;
  }

  // Keep tooltip in viewport
  left = Math.max(padding, Math.min(left, window.innerWidth - tooltipRect.width - padding));
  top = Math.max(padding + window.scrollY, top);

  return { top, left, actualPosition };
}

/**
 * Simple tooltip pointing to the target element.
 */
export function Tooltip({
  step,
  target,
  tour,
  index,
  total,
  next,
  prev,
  skip,
  isFirst,
  isLast,
}: StepComponentProps): ReactElement | null {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({
    position: 'absolute',
    visibility: 'hidden',
  });
  const [actualPosition, setActualPosition] = useState<Position>(Position.Bottom);

  useEffect(() => {
    if (!target || !tooltipRef.current) return;

    const updatePosition = () => {
      if (!tooltipRef.current) return;

      const { top, left, actualPosition: pos } = calculatePosition(
        target,
        tooltipRef.current,
        step.display.position
      );

      setStyle({
        position: 'absolute',
        top: `${top}px`,
        left: `${left}px`,
        visibility: 'visible',
      });
      setActualPosition(pos);
    };

    // Initial position
    updatePosition();

    // Update on scroll/resize
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [target, step.display.position]);

  if (!target) return null;

  return (
    <div
      ref={tooltipRef}
      className={`sherpa-tooltip sherpa-tooltip-${actualPosition}`}
      style={style}
      role="dialog"
      aria-labelledby={`sherpa-title-${step.id}`}
    >
      <div className="sherpa-tooltip-arrow" />
      <div className="sherpa-tooltip-content">
        <h3 id={`sherpa-title-${step.id}`} className="sherpa-title">
          {step.title}
        </h3>
        {step.content && <p className="sherpa-content">{step.content}</p>}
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
