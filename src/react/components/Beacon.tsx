/**
 * Beacon display component.
 */

import React, { useState, useEffect, useRef, type ReactElement } from 'react';
import type { StepComponentProps } from '../types.js';
import { StepControls } from './StepControls.js';
import { Position } from '../../core/steps/types.js';

/**
 * Pulsing beacon that reveals content when clicked.
 */
export function Beacon({
  step,
  target,
  tour,
  index,
  total,
  next,
  prev,
  skip,
  dismiss: _dismiss,
  isFirst,
  isLast,
}: StepComponentProps): ReactElement | null {
  const [isExpanded, setIsExpanded] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [beaconPos, setBeaconPos] = useState({ top: 0, left: 0 });
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({
    position: 'absolute',
    visibility: 'hidden',
  });

  useEffect(() => {
    if (!target) return;

    const updatePosition = () => {
      const rect = target.getBoundingClientRect();

      // Position beacon at top-right of target
      setBeaconPos({
        top: rect.top - 8 + window.scrollY,
        left: rect.right - 8 + window.scrollX,
      });

      if (!tooltipRef.current || !isExpanded) return;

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
  }, [target, step.display.position, isExpanded]);

  // Close on click outside
  useEffect(() => {
    if (!isExpanded) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(e.target as Node)
      ) {
        setIsExpanded(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isExpanded]);

  if (!target) return null;

  return (
    <>
      {/* Beacon dot */}
      <button
        type="button"
        className={`sherpa-beacon ${step.display.pulse !== false ? 'sherpa-beacon-pulse' : ''}`}
        style={{
          position: 'absolute',
          top: beaconPos.top,
          left: beaconPos.left,
        }}
        onClick={() => setIsExpanded(!isExpanded)}
        aria-label={`${step.title} - Click to learn more`}
        aria-expanded={isExpanded}
      />

      {/* Expanded tooltip */}
      {isExpanded && (
        <div
          ref={tooltipRef}
          className="sherpa-beacon-tooltip"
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
      )}
    </>
  );
}
