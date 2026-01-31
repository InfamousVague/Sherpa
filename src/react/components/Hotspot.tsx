/**
 * Hotspot display component.
 */

import React, { useState, useEffect, useRef, type ReactElement } from 'react';
import type { StepComponentProps } from '../types.js';

/**
 * Persistent clickable indicator on an element.
 */
export function Hotspot({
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
  const [isExpanded, setIsExpanded] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [hotspotPos, setHotspotPos] = useState({ top: 0, left: 0 });
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({
    position: 'absolute',
    visibility: 'hidden',
  });

  useEffect(() => {
    if (!target) return;

    const updatePosition = () => {
      const rect = target.getBoundingClientRect();

      // Position hotspot at center-right of target
      setHotspotPos({
        top: rect.top + rect.height / 2 - 12 + window.scrollY,
        left: rect.right + 8 + window.scrollX,
      });

      if (!tooltipRef.current || !isExpanded) return;

      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const padding = 12;

      // Position tooltip below hotspot
      let top = rect.bottom + padding + window.scrollY;
      let left = rect.left + (rect.width - tooltipRect.width) / 2 + window.scrollX;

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
  }, [target, isExpanded]);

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
      {/* Hotspot indicator */}
      <button
        type="button"
        className={`sherpa-hotspot ${step.display.pulse !== false ? 'sherpa-hotspot-pulse' : ''}`}
        style={{
          position: 'absolute',
          top: hotspotPos.top,
          left: hotspotPos.left,
        }}
        onClick={() => setIsExpanded(!isExpanded)}
        aria-label={`${step.title} - Click to learn more`}
        aria-expanded={isExpanded}
      >
        ?
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div
          ref={tooltipRef}
          className="sherpa-hotspot-content"
          style={tooltipStyle}
          role="dialog"
          aria-labelledby={`sherpa-title-${step.id}`}
        >
          <h3 id={`sherpa-title-${step.id}`} className="sherpa-title">
            {step.title}
          </h3>
          {step.content && <p className="sherpa-content">{step.content}</p>}
          <button
            type="button"
            className="sherpa-btn sherpa-btn-primary"
            onClick={() => {
              setIsExpanded(false);
              next();
            }}
          >
            Got it
          </button>
        </div>
      )}
    </>
  );
}
