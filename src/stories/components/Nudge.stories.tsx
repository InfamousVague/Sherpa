import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useEffect, useState } from 'react';
import { Nudge } from '../../react/components/Nudge.js';
import { DisplayType } from '../../core/steps/types.js';
import type { Step } from '../../core/steps/types.js';
import { containerStyles, mockTargetStyles } from '../helpers/SherpaDecorator.js';

const meta: Meta<typeof Nudge> = {
  title: 'Components/Nudge',
  component: Nudge,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Subtle dot or badge indicator on the target. Best for minimal attention-drawing for new features.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Nudge>;

const createStep = (): Step => ({
  id: 'nudge-step',
  target: 'nudge-target',
  title: 'New!',
  content: '',
  display: {
    type: DisplayType.Nudge,
  },
});

function NudgeDemo() {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [clicked, setClicked] = useState(false);
  const step = createStep();

  useEffect(() => {
    setTarget(document.querySelector('[data-sherpa="nudge-target"]'));
  }, []);

  if (clicked) {
    return (
      <div style={containerStyles}>
        <div data-sherpa="nudge-target" style={mockTargetStyles}>
          New Feature
        </div>
        <p style={{ marginTop: '20px', color: '#10b981', fontSize: '14px' }}>
          ✓ You discovered the new feature!
        </p>
        <button
          onClick={() => setClicked(false)}
          style={{ marginTop: '12px', padding: '8px 16px' }}
        >
          Reset
        </button>
      </div>
    );
  }

  return (
    <div style={containerStyles}>
      <div data-sherpa="nudge-target" style={mockTargetStyles}>
        New Feature
      </div>
      <p style={{ marginTop: '20px', color: '#6b7280', fontSize: '14px' }}>
        Notice the small indicator on the element above. Click it!
      </p>
      {target && (
        <Nudge
          step={step}
          target={target}
          tour={null}
          index={0}
          total={1}
          next={() => setClicked(true)}
          prev={() => {}}
          skip={() => {}}
          dismiss={() => {}}
          isFirst={true}
          isLast={true}
        />
      )}
    </div>
  );
}

export const Default: Story = {
  render: () => <NudgeDemo />,
};

function MultipleNudgesDemo() {
  const [targets, setTargets] = useState<Map<string, HTMLElement | null>>(new Map());

  useEffect(() => {
    const newTargets = new Map<string, HTMLElement | null>();
    newTargets.set('feature-1', document.querySelector('[data-sherpa="feature-1"]'));
    newTargets.set('feature-2', document.querySelector('[data-sherpa="feature-2"]'));
    newTargets.set('feature-3', document.querySelector('[data-sherpa="feature-3"]'));
    setTargets(newTargets);
  }, []);

  const features = [
    { id: 'feature-1', label: 'Feature A' },
    { id: 'feature-2', label: 'Feature B' },
    { id: 'feature-3', label: 'Feature C' },
  ];

  return (
    <div style={containerStyles}>
      <div style={{ display: 'flex', gap: '24px' }}>
        {features.map((feature) => (
          <div
            key={feature.id}
            data-sherpa={feature.id}
            style={mockTargetStyles}
          >
            {feature.label}
          </div>
        ))}
      </div>
      <p style={{ marginTop: '20px', color: '#6b7280', fontSize: '14px' }}>
        Multiple nudges can indicate several new features
      </p>
      {features.map((feature) => {
        const target = targets.get(feature.id);
        if (!target) return null;
        return (
          <Nudge
            key={feature.id}
            step={{
              id: feature.id,
              target: feature.id,
              title: 'New!',
              content: '',
              display: { type: DisplayType.Nudge },
            }}
            target={target}
            tour={null}
            index={0}
            total={1}
            next={() => console.log(`Clicked ${feature.id}`)}
            prev={() => {}}
            skip={() => {}}
            dismiss={() => {}}
            isFirst={true}
            isLast={true}
          />
        );
      })}
    </div>
  );
}

export const MultipleNudges: Story = {
  render: () => <MultipleNudgesDemo />,
  parameters: {
    docs: {
      description: {
        story: 'Multiple nudges can be used to indicate several new features at once.',
      },
    },
  },
};
