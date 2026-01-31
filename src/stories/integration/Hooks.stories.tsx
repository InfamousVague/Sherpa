import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useEffect, useState } from 'react';
import { Sherpa } from '../../sherpa/Sherpa.js';
import { createMemoryAdapter } from '../../adapters/memory.js';
import { SherpaProvider } from '../../react/SherpaProvider.js';
import { useSherpa } from '../../react/hooks/useSherpa.js';
import { useCurrentStep } from '../../react/hooks/useCurrentStep.js';
import { useSherpaTarget } from '../../react/hooks/useSherpaTarget.js';
import { DisplayType, Position } from '../../core/steps/types.js';

const meta: Meta = {
  title: 'Integration/Hooks',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'React hooks for building custom UI or accessing Sherpa state.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

function createDemoSherpa() {
  const sherpa = new Sherpa({ storage: createMemoryAdapter() });

  sherpa.step('step-1', {
    target: 'target-1',
    title: 'First Step',
    content: 'This is the first step of the tour.',
    display: { type: DisplayType.Tooltip, position: Position.Bottom },
  });

  sherpa.step('step-2', {
    target: 'target-2',
    title: 'Second Step',
    content: 'This is the second step.',
    display: { type: DisplayType.Tooltip, position: Position.Bottom },
  });

  sherpa.tour('demo', {
    start: 'step-1',
    steps: ['step-1', 'step-2'],
  });

  return sherpa;
}

// useSherpa story
function UseSherpaDemo() {
  const {
    currentStep,
    currentTour,
    progress,
    isActive,
    direction,
    next,
    prev,
    skip,
    start,
  } = useSherpa();

  return (
    <div style={{ padding: '24px', fontFamily: 'system-ui, sans-serif' }}>
      <h2 style={{ marginBottom: '16px' }}>useSherpa() Hook</h2>

      <div style={{
        background: '#f9fafb',
        padding: '16px',
        borderRadius: '8px',
        marginBottom: '24px',
        fontFamily: 'monospace',
        fontSize: '14px',
      }}>
        <div><strong>isActive:</strong> {String(isActive)}</div>
        <div><strong>currentTour:</strong> {currentTour?.id ?? 'null'}</div>
        <div><strong>currentStep:</strong> {currentStep?.id ?? 'null'}</div>
        <div><strong>progress:</strong> {progress ? `${progress.index + 1}/${progress.total}` : 'null'}</div>
        <div><strong>direction:</strong> {direction ?? 'null'}</div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button
          onClick={() => start('demo')}
          disabled={isActive}
          style={{
            padding: '8px 16px',
            background: isActive ? '#d1d5db' : '#4f46e5',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: isActive ? 'not-allowed' : 'pointer',
          }}
        >
          start('demo')
        </button>
        <button
          onClick={prev}
          disabled={!isActive}
          style={{
            padding: '8px 16px',
            background: isActive ? '#6b7280' : '#d1d5db',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: isActive ? 'pointer' : 'not-allowed',
          }}
        >
          prev()
        </button>
        <button
          onClick={next}
          disabled={!isActive}
          style={{
            padding: '8px 16px',
            background: isActive ? '#10b981' : '#d1d5db',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: isActive ? 'pointer' : 'not-allowed',
          }}
        >
          next()
        </button>
        <button
          onClick={skip}
          disabled={!isActive}
          style={{
            padding: '8px 16px',
            background: isActive ? '#ef4444' : '#d1d5db',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: isActive ? 'pointer' : 'not-allowed',
          }}
        >
          skip()
        </button>
      </div>

      <div style={{ display: 'flex', gap: '24px' }}>
        <div data-sherpa="target-1" style={{
          padding: '16px 32px',
          background: 'white',
          border: '2px dashed #d1d5db',
          borderRadius: '8px',
        }}>
          Target 1
        </div>
        <div data-sherpa="target-2" style={{
          padding: '16px 32px',
          background: 'white',
          border: '2px dashed #d1d5db',
          borderRadius: '8px',
        }}>
          Target 2
        </div>
      </div>
    </div>
  );
}

function UseSherpaStoryWrapper() {
  const [sherpa] = useState(() => createDemoSherpa());

  return (
    <SherpaProvider sherpa={sherpa}>
      <UseSherpaDemo />
    </SherpaProvider>
  );
}

export const UseSherpaHook: Story = {
  render: () => <UseSherpaStoryWrapper />,
  parameters: {
    docs: {
      description: {
        story: 'The main hook that provides full access to Sherpa state and methods. Use this for building completely custom UI.',
      },
    },
  },
};

// useCurrentStep story
function UseCurrentStepDemo() {
  const step = useCurrentStep();
  const { start, isActive } = useSherpa();

  return (
    <div style={{ padding: '24px', fontFamily: 'system-ui, sans-serif' }}>
      <h2 style={{ marginBottom: '16px' }}>useCurrentStep() Hook</h2>

      <div style={{
        background: '#f9fafb',
        padding: '16px',
        borderRadius: '8px',
        marginBottom: '24px',
      }}>
        {step ? (
          <div style={{ fontFamily: 'monospace', fontSize: '14px' }}>
            <div><strong>id:</strong> {step.id}</div>
            <div><strong>title:</strong> {step.title}</div>
            <div><strong>target:</strong> {step.target}</div>
            <div><strong>display.type:</strong> {step.display.type}</div>
          </div>
        ) : (
          <p style={{ color: '#6b7280' }}>No active step. Start a tour to see data.</p>
        )}
      </div>

      <button
        onClick={() => start('demo')}
        disabled={isActive}
        style={{
          padding: '8px 16px',
          background: isActive ? '#d1d5db' : '#4f46e5',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: isActive ? 'not-allowed' : 'pointer',
        }}
      >
        Start Tour
      </button>

      <div style={{ marginTop: '24px', display: 'flex', gap: '24px' }}>
        <div data-sherpa="target-1" style={{
          padding: '16px 32px',
          background: 'white',
          border: '2px dashed #d1d5db',
          borderRadius: '8px',
        }}>
          Target 1
        </div>
        <div data-sherpa="target-2" style={{
          padding: '16px 32px',
          background: 'white',
          border: '2px dashed #d1d5db',
          borderRadius: '8px',
        }}>
          Target 2
        </div>
      </div>
    </div>
  );
}

function UseCurrentStepStoryWrapper() {
  const [sherpa] = useState(() => createDemoSherpa());

  return (
    <SherpaProvider sherpa={sherpa}>
      <UseCurrentStepDemo />
    </SherpaProvider>
  );
}

export const UseCurrentStepHook: Story = {
  render: () => <UseCurrentStepStoryWrapper />,
  parameters: {
    docs: {
      description: {
        story: 'A simpler hook that just returns the current step. Useful when you only need to display step information.',
      },
    },
  },
};

// useSherpaTarget story
function DynamicElement({ id }: { id: string }) {
  const targetRef = useSherpaTarget(id);

  return (
    <div
      ref={targetRef}
      style={{
        padding: '16px 32px',
        background: 'white',
        border: '2px dashed #10b981',
        borderRadius: '8px',
      }}
    >
      Dynamic Element (registered via useSherpaTarget)
    </div>
  );
}

function UseSherpaTargetDemo() {
  const [showDynamic, setShowDynamic] = useState(false);
  const { start, isActive } = useSherpa();

  return (
    <div style={{ padding: '24px', fontFamily: 'system-ui, sans-serif' }}>
      <h2 style={{ marginBottom: '16px' }}>useSherpaTarget() Hook</h2>

      <p style={{ color: '#6b7280', marginBottom: '16px' }}>
        Use this hook to register dynamically rendered elements as tour targets.
      </p>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button
          onClick={() => setShowDynamic(!showDynamic)}
          style={{
            padding: '8px 16px',
            background: '#6b7280',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
        >
          {showDynamic ? 'Hide' : 'Show'} Dynamic Element
        </button>
        <button
          onClick={() => start('dynamic')}
          disabled={!showDynamic || isActive}
          style={{
            padding: '8px 16px',
            background: !showDynamic || isActive ? '#d1d5db' : '#4f46e5',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: !showDynamic || isActive ? 'not-allowed' : 'pointer',
          }}
        >
          Start Tour
        </button>
      </div>

      {showDynamic && <DynamicElement id="dynamic-target" />}

      <div style={{
        marginTop: '24px',
        padding: '16px',
        background: '#f9fafb',
        borderRadius: '8px',
        fontFamily: 'monospace',
        fontSize: '13px',
      }}>
        <pre style={{ margin: 0 }}>{`// For static elements, use data-sherpa attribute:
<div data-sherpa="my-target">...</div>

// For dynamic elements, use the hook:
function DynamicElement() {
  const targetRef = useSherpaTarget('my-target');
  return <div ref={targetRef}>...</div>;
}`}</pre>
      </div>
    </div>
  );
}

function UseSherpaTargetStoryWrapper() {
  const [sherpa] = useState(() => {
    const s = new Sherpa({ storage: createMemoryAdapter() });
    s.step('dynamic-step', {
      target: 'dynamic-target',
      title: 'Dynamic Target',
      content: 'This step targets a dynamically rendered element.',
      display: { type: DisplayType.Tooltip, position: Position.Bottom },
    });
    s.tour('dynamic', { start: 'dynamic-step', steps: ['dynamic-step'] });
    return s;
  });

  return (
    <SherpaProvider sherpa={sherpa}>
      <UseSherpaTargetDemo />
    </SherpaProvider>
  );
}

export const UseSherpaTargetHook: Story = {
  render: () => <UseSherpaTargetStoryWrapper />,
  parameters: {
    docs: {
      description: {
        story: 'Use this hook to register dynamically rendered elements as tour targets. For static elements, prefer using `data-sherpa` attributes.',
      },
    },
  },
};
