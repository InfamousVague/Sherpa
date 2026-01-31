/**
 * Coachmark display component.
 */

import React, { useState, useEffect, useRef, type ReactElement } from 'react';
import type { StepComponentProps } from '../types.js';
import { StepControls } from './StepControls.js';
import { Position } from '../../core/steps/types.js';

/**
 * Full-screen overlay with cutout around target element.
 */
export function Coachmark({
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
      const padding = 16;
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
  const cutoutX = targetRect.left - padding + window.scrollX;
  const cutoutY = targetRect.top - padding + window.scrollY;
  const cutoutW = targetRect.width + padding * 2;
  const cutoutH = targetRect.height + padding * 2;

  const handleBackdropClick = () => {
    if (step.display.dismissible !== false) {
      dismiss();
    }
  };

  return (
    <>
      {/* Full overlay with cutout */}
      <div className="sherpa-coachmark-backdrop" onClick={handleBackdropClick}>
        <svg className="sherpa-coachmark-svg" width="100%" height="100%">
          <defs>
            <mask id={`sherpa-coachmark-mask-${step.id}`}>
              <rect x="0" y="0" width="100%" height="100%" fill="white" />
              <rect
                x={cutoutX}
                y={cutoutY}
                width={cutoutW}
                height={cutoutH}
                rx="8"
                fill="black"
              />
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="rgba(0, 0, 0, 0.75)"
            mask={`url(#sherpa-coachmark-mask-${step.id})`}
          />
        </svg>
      </div>

      {/* Highlight ring */}
      <div
        className="sherpa-coachmark-highlight"
        style={{
          position: 'absolute',
          top: cutoutY,
          left: cutoutX,
          width: cutoutW,
          height: cutoutH,
          borderRadius: '8px',
        }}
      />

      {/* Content card */}
      <div
        ref={tooltipRef}
        className="sherpa-coachmark-card"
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
