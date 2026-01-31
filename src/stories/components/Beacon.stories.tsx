import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useEffect, useState } from 'react';
import { Beacon } from '../../react/components/Beacon.js';
import { DisplayType, Position } from '../../core/steps/types.js';
import type { Step } from '../../core/steps/types.js';
import { containerStyles, mockTargetStyles } from '../helpers/SherpaDecorator.js';

const meta: Meta<typeof Beacon> = {
  title: 'Components/Beacon',
  component: Beacon,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Pulsing dot/ring on the target that reveals content when clicked. Best for non-intrusive hints users can explore at their own pace.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Beacon>;

const createStep = (options?: { pulse?: boolean; position?: Position }): Step => ({
  id: 'beacon-step',
  target: 'beacon-target',
  title: 'New Feature!',
  content: 'Click the beacon to learn about this new feature. It will stay here until you interact with it.',
  display: {
    type: DisplayType.Beacon,
    pulse: options?.pulse ?? true,
    position: options?.position ?? Position.Bottom,
  },
});

function BeaconDemo({ pulse, position }: { pulse?: boolean; position?: Position }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const step = createStep({ pulse, position });

  useEffect(() => {
    setTarget(document.querySelector('[data-sherpa="beacon-target"]'));
  }, []);

  return (
    <div style={containerStyles}>
      <div data-sherpa="beacon-target" style={mockTargetStyles}>
        New Feature Here
      </div>
      <p style={{ marginTop: '20px', color: '#6b7280', fontSize: '14px' }}>
        Click the pulsing beacon to see the tooltip
      </p>
      {target && (
        <Beacon
          step={step}
          target={target}
          tour={{ id: 'demo', start: 'beacon-step', steps: ['beacon-step', 'step-2'] }}
          index={0}
          total={2}
          next={() => console.log('Next clicked')}
          prev={() => console.log('Prev clicked')}
          skip={() => console.log('Skip clicked')}
          dismiss={() => console.log('Dismiss clicked')}
          isFirst={true}
          isLast={false}
        />
      )}
    </div>
  );
}

export const Default: Story = {
  render: () => <BeaconDemo />,
};

export const WithoutPulse: Story = {
  render: () => <BeaconDemo pulse={false} />,
  parameters: {
    docs: {
      description: {
        story: 'Beacon without the pulsing animation.',
      },
    },
  },
};

export const PositionRight: Story = {
  render: () => <BeaconDemo position={Position.Right} />,
};

export const PositionTop: Story = {
  render: () => <BeaconDemo position={Position.Top} />,
};
