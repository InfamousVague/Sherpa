/**
 * Storybook decorator and helpers for Sherpa stories.
 */

import React, { useEffect, type ReactNode } from 'react';
import { Sherpa } from '../../sherpa/Sherpa.js';
import { createMemoryAdapter } from '../../adapters/memory.js';
import { SherpaProvider } from '../../react/SherpaProvider.js';
import { DisplayType, Position } from '../../core/steps/types.js';

export { DisplayType, Position };

/**
 * Creates a Sherpa instance with sample steps for stories.
 */
export function createStorySherpa() {
  const sherpa = new Sherpa({
    storage: createMemoryAdapter(),
  });

  return sherpa;
}

/**
 * Mock target element styles.
 */
export const mockTargetStyles: React.CSSProperties = {
  padding: '12px 24px',
  background: '#f3f4f6',
  border: '2px dashed #9ca3af',
  borderRadius: '8px',
  fontFamily: 'system-ui, sans-serif',
  fontSize: '14px',
  color: '#374151',
};

/**
 * Container styles for stories.
 */
export const containerStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '400px',
  padding: '40px',
  fontFamily: 'system-ui, sans-serif',
};

/**
 * Props for the SherpaStoryWrapper.
 */
interface SherpaStoryWrapperProps {
  children: ReactNode;
  sherpa?: Sherpa;
  autoStart?: string;
}

/**
 * Wrapper component that provides Sherpa context for stories.
 */
export function SherpaStoryWrapper({
  children,
  sherpa: sherpaProp,
  autoStart,
}: SherpaStoryWrapperProps) {
  const sherpa = sherpaProp ?? createStorySherpa();

  useEffect(() => {
    let mounted = true;

    sherpa.ready.then(() => {
      if (mounted && autoStart) {
        sherpa.start(autoStart);
      }
    });

    return () => {
      mounted = false;
    };
  }, [sherpa, autoStart]);

  return <SherpaProvider sherpa={sherpa}>{children}</SherpaProvider>;
}

/**
 * Sample target component for stories.
 */
export function SampleTarget({
  id,
  label = 'Target Element',
}: {
  id: string;
  label?: string;
}) {
  return (
    <div data-sherpa={id} style={mockTargetStyles}>
      {label}
    </div>
  );
}
