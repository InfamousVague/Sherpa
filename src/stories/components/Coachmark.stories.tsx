import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useEffect, useState } from 'react';
import { Coachmark } from '../../react/components/Coachmark.js';
import { DisplayType, Position } from '../../core/steps/types.js';
import type { Step } from '../../core/steps/types.js';
import { containerStyles, mockTargetStyles } from '../helpers/SherpaDecorator.js';

const meta: Meta<typeof Coachmark> = {
  title: 'Components/Coachmark',
  component: Coachmark,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Full-screen overlay with a cutout around the target element. Best for focused attention during onboarding flows.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Coachmark>;

const createStep = (position?: Position): Step => ({
  id: 'coachmark-step',
  target: 'coachmark-target',
  title: 'Important Action',
  content: 'This button is crucial for your workflow. The surrounding area is darkened to help you focus.',
  display: {
    type: DisplayType.Coachmark,
    backdrop: true,
    interactive: false,
    position: position ?? Position.Bottom,
  },
});

function CoachmarkDemo({ position }: { position?: Position }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [visible, setVisible] = useState(true);
  const step = createStep(position);

  useEffect(() => {
    setTarget(document.querySelector('[data-sherpa="coachmark-target"]'));
  }, []);

  if (!visible) {
    return (
      <div style={containerStyles}>
        <div data-sherpa="coachmark-target" style={mockTargetStyles}>
          Primary Action
        </div>
        <button
          onClick={() => setVisible(true)}
          style={{ marginTop: '20px', padding: '8px 16px' }}
        >
          Show Coachmark Again
        </button>
      </div>
    );
  }

  return (
    <div style={containerStyles}>
      <div data-sherpa="coachmark-target" style={mockTargetStyles}>
        Primary Action
      </div>
      {target && (
        <Coachmark
          step={step}
          target={target}
          tour={{ id: 'demo', start: 'coachmark-step', steps: ['coachmark-step', 'step-2', 'step-3'] }}
          index={0}
          total={3}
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
  render: () => <CoachmarkDemo />,
};

export const PositionTop: Story = {
  render: () => <CoachmarkDemo position={Position.Top} />,
};

export const PositionRight: Story = {
  render: () => <CoachmarkDemo position={Position.Right} />,
};

export const PositionLeft: Story = {
  render: () => <CoachmarkDemo position={Position.Left} />,
};
