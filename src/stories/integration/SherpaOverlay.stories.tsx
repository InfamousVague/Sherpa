import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useEffect, useState } from 'react';
import { Sherpa } from '../../sherpa/Sherpa.js';
import { createMemoryAdapter } from '../../adapters/memory.js';
import { SherpaProvider } from '../../react/SherpaProvider.js';
import { SherpaOverlay } from '../../react/SherpaOverlay.js';
import { useSherpa } from '../../react/hooks/useSherpa.js';
import { DisplayType, Position } from '../../core/steps/types.js';

const meta: Meta<typeof SherpaOverlay> = {
  title: 'Integration/SherpaOverlay',
  component: SherpaOverlay,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'The main overlay component that automatically renders the current step based on its display type. This is the "batteries included" approach.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof SherpaOverlay>;

function createDemoSherpa() {
  const sherpa = new Sherpa({ storage: createMemoryAdapter() });

  sherpa.step('welcome', {
    target: 'header',
    title: 'Welcome to Our App!',
    content: 'Let us show you around with a quick tour.',
    display: { type: DisplayType.Spotlight, backdrop: true },
  });

  sherpa.step('search', {
    target: 'search-box',
    title: 'Search Anything',
    content: 'Use the search box to find what you need quickly.',
    display: { type: DisplayType.Tooltip, position: Position.Bottom },
  });

  sherpa.step('create', {
    target: 'create-btn',
    title: 'Create New Items',
    content: 'Click here to create something new.',
    display: { type: DisplayType.Coachmark, position: Position.Right },
  });

  sherpa.tour('onboarding', {
    start: 'welcome',
    steps: ['welcome', 'search', 'create'],
  });

  return sherpa;
}

function TourControls() {
  const { isActive, start, currentStep, progress } = useSherpa();

  if (isActive) {
    return (
      <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 10001 }}>
        <div style={{
          background: '#1f2937',
          color: 'white',
          padding: '12px 16px',
          borderRadius: '8px',
          fontSize: '14px',
        }}>
          Step: {currentStep?.title} ({progress?.index! + 1}/{progress?.total})
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => start('onboarding')}
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        padding: '12px 24px',
        background: '#4f46e5',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: 500,
        zIndex: 10001,
      }}
    >
      Start Tour
    </button>
  );
}

function MockApp() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#f9fafb',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <header
        data-sherpa="header"
        style={{
          background: 'white',
          padding: '16px 24px',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ fontWeight: 600, fontSize: '20px' }}>MyApp</div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <input
            data-sherpa="search-box"
            type="text"
            placeholder="Search..."
            style={{
              padding: '8px 16px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              width: '200px',
            }}
          />
          <button
            data-sherpa="create-btn"
            style={{
              padding: '8px 16px',
              background: '#4f46e5',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            + Create
          </button>
        </div>
      </header>
      <main style={{ padding: '24px' }}>
        <h1 style={{ margin: '0 0 16px', color: '#1f2937' }}>Dashboard</h1>
        <p style={{ color: '#6b7280' }}>Welcome to the app. Click "Start Tour" to begin the onboarding.</p>
      </main>
    </div>
  );
}

function OverlayDemo() {
  const [sherpa] = useState(() => createDemoSherpa());

  return (
    <SherpaProvider sherpa={sherpa}>
      <SherpaOverlay />
      <MockApp />
      <TourControls />
    </SherpaProvider>
  );
}

export const Default: Story = {
  render: () => <OverlayDemo />,
  parameters: {
    docs: {
      description: {
        story: 'Complete integration example with SherpaProvider and SherpaOverlay. Click "Start Tour" to see the multi-step tour in action.',
      },
    },
  },
};

// Custom component override story
function CustomTooltip({ step, next, isLast }: any) {
  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      padding: '32px',
      borderRadius: '16px',
      maxWidth: '400px',
      textAlign: 'center',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    }}>
      <h2 style={{ margin: '0 0 12px', fontSize: '24px' }}>{step.title}</h2>
      <p style={{ margin: '0 0 20px', opacity: 0.9 }}>{step.content}</p>
      <button
        onClick={next}
        style={{
          padding: '12px 32px',
          background: 'white',
          color: '#764ba2',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: 600,
        }}
      >
        {isLast ? 'Done!' : 'Continue'}
      </button>
    </div>
  );
}

function CustomComponentDemo() {
  const [sherpa] = useState(() => {
    const s = new Sherpa({ storage: createMemoryAdapter() });
    s.step('custom', {
      target: 'custom-target',
      title: 'Custom Styled Step',
      content: 'This tooltip uses a completely custom component instead of the default.',
      display: { type: DisplayType.Tooltip },
    });
    s.tour('custom-tour', { start: 'custom', steps: ['custom'] });
    return s;
  });

  useEffect(() => {
    sherpa.ready.then(() => sherpa.start('custom-tour'));
  }, [sherpa]);

  return (
    <SherpaProvider sherpa={sherpa}>
      <SherpaOverlay components={{ tooltip: CustomTooltip }} />
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f9fafb',
        fontFamily: 'system-ui, sans-serif',
      }}>
        <div data-sherpa="custom-target" style={{
          padding: '16px 32px',
          background: 'white',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        }}>
          Target Element
        </div>
      </div>
    </SherpaProvider>
  );
}

export const CustomComponent: Story = {
  render: () => <CustomComponentDemo />,
  parameters: {
    docs: {
      description: {
        story: 'You can override any display type component with your own custom implementation.',
      },
    },
  },
};
