/**
 * Spotlight display component.
 */

import React, { useState, useEffect, useRef, type ReactElement } from 'react';
import type { StepComponentProps } from '../types.js';
import { StepControls } from './StepControls.js';
import { Position } from '../../core/steps/types.js';

/**
 * Spotlight that dims everything except the target element.
 */
export function Spotlight({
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
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({
    position: 'absolute',
    visibility: 'hidden',
  });

  useEffect(() => {
    if (!target) return;

    const updatePosition = () => {
      const rect = target.getBoundingClientRect();
      setTargetRect(rect);

      if (!tooltipRef.current) return;

      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const padding = 12;
      const position = step.display.position || Position.Bottom;

      let top = 0;
      let left = 0;

      switch (position) {
        case Position.Top:
          top = rect.top - tooltipRect.height - padding + window.scrollY;
          left = rect.left + (rect.width - tooltipRect.width) / 2 + window.scrollX;
          break;
        case Position.Bottom:
        case Position.Auto:
        default:
          top = rect.bottom + padding + window.scrollY;
          left = rect.left + (rect.width - tooltipRect.width) / 2 + window.scrollX;
          break;
        case Position.Left:
          top = rect.top + (rect.height - tooltipRect.height) / 2 + window.scrollY;
          left = rect.left - tooltipRect.width - padding + window.scrollX;
          break;
        case Position.Right:
          top = rect.top + (rect.height - tooltipRect.height) / 2 + window.scrollY;
          left = rect.right + padding + window.scrollX;
          break;
      }

      // Keep in viewport
      left = Math.max(padding, Math.min(left, window.innerWidth - tooltipRect.width - padding));
      top = Math.max(padding + window.scrollY, top);

      setTooltipStyle({
        position: 'absolute',
        top: `${top}px`,
        left: `${left}px`,
        visibility: 'visible',
      });
    };

    updatePosition();

    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [target, step.display.position]);

  if (!target || !targetRect) return null;

  const padding = 8;
  const cutoutStyle: React.CSSProperties = {
    position: 'absolute',
    top: targetRect.top - padding + window.scrollY,
    left: targetRect.left - padding + window.scrollX,
    width: targetRect.width + padding * 2,
    height: targetRect.height + padding * 2,
    borderRadius: '4px',
  };

  const handleBackdropClick = () => {
    if (step.display.dismissible !== false) {
      dismiss();
    }
  };

  return (
    <>
      {/* Backdrop with cutout */}
      <div className="sherpa-spotlight-backdrop" onClick={handleBackdropClick}>
        <svg className="sherpa-spotlight-svg" width="100%" height="100%">
          <defs>
            <mask id={`sherpa-mask-${step.id}`}>
              <rect x="0" y="0" width="100%" height="100%" fill="white" />
              <rect
                x={cutoutStyle.left as number}
                y={cutoutStyle.top as number}
                width={cutoutStyle.width as number}
                height={cutoutStyle.height as number}
                rx="4"
                fill="black"
              />
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="rgba(0, 0, 0, 0.5)"
            mask={`url(#sherpa-mask-${step.id})`}
          />
        </svg>
      </div>

      {/* Highlight border */}
      <div className="sherpa-spotlight-highlight" style={cutoutStyle} />

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className="sherpa-spotlight-tooltip"
        style={tooltipStyle}
        role="dialog"
        aria-labelledby={`sherpa-title-${step.id}`}
      >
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
    </>
  );
}
