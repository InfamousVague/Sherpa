import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useEffect, useState } from 'react';
import { Spotlight } from '../../react/components/Spotlight.js';
import { DisplayType, Position } from '../../core/steps/types.js';
import type { Step } from '../../core/steps/types.js';
import { containerStyles, mockTargetStyles } from '../helpers/SherpaDecorator.js';

const meta: Meta<typeof Spotlight> = {
  title: 'Components/Spotlight',
  component: Spotlight,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Dims everything except the target element, with a tooltip alongside. Best for drawing strong attention to a specific element.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Spotlight>;

const createStep = (position?: Position, dismissible?: boolean): Step => ({
  id: 'spotlight-step',
  target: 'spotlight-target',
  title: 'Focus Here',
  content: 'This element is highlighted while everything else is dimmed. Click outside to dismiss.',
  display: {
    type: DisplayType.Spotlight,
    position: position ?? Position.Bottom,
    backdrop: true,
    dismissible: dismissible ?? true,
  },
});

function SpotlightDemo({ position, dismissible }: { position?: Position; dismissible?: boolean }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [visible, setVisible] = useState(true);
  const step = createStep(position, dismissible);

  useEffect(() => {
    setTarget(document.querySelector('[data-sherpa="spotlight-target"]'));
  }, []);

  if (!visible) {
    return (
      <div style={containerStyles}>
        <div data-sherpa="spotlight-target" style={mockTargetStyles}>
          Important Element
        </div>
        <button
          onClick={() => setVisible(true)}
          style={{ marginTop: '20px', padding: '8px 16px' }}
        >
          Show Spotlight Again
        </button>
      </div>
    );
  }

  return (
    <div style={containerStyles}>
      <div data-sherpa="spotlight-target" style={mockTargetStyles}>
        Important Element
      </div>
      {target && (
        <Spotlight
          step={step}
          target={target}
          tour={{ id: 'demo', start: 'spotlight-step', steps: ['spotlight-step', 'step-2'] }}
          index={0}
          total={2}
          next={() => console.log('Next clicked')}
          prev={() => console.log('Prev clicked')}
          skip={() => console.log('Skip clicked')}
          dismiss={() => setVisible(false)}
          isFirst={true}
          isLast={false}
        />
      )}
    </div>
  );
}

export const Default: Story = {
  render: () => <SpotlightDemo />,
};

export const PositionTop: Story = {
  render: () => <SpotlightDemo position={Position.Top} />,
};

export const PositionRight: Story = {
  render: () => <SpotlightDemo position={Position.Right} />,
};

export const NotDismissible: Story = {
  render: () => <SpotlightDemo dismissible={false} />,
  parameters: {
    docs: {
      description: {
        story: 'Spotlight that cannot be dismissed by clicking the backdrop.',
      },
    },
  },
};
