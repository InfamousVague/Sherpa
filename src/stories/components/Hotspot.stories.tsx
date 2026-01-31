import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useEffect, useState } from 'react';
import { Hotspot } from '../../react/components/Hotspot.js';
import { DisplayType } from '../../core/steps/types.js';
import type { Step } from '../../core/steps/types.js';
import { containerStyles, mockTargetStyles } from '../helpers/SherpaDecorator.js';

const meta: Meta<typeof Hotspot> = {
  title: 'Components/Hotspot',
  component: Hotspot,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Persistent clickable indicator on an element. Best for always-visible hints for discoverable features.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Hotspot>;

const createStep = (pulse?: boolean): Step => ({
  id: 'hotspot-step',
  target: 'hotspot-target',
  title: 'Help Available',
  content: 'Click this hotspot anytime to get help with this feature.',
  display: {
    type: DisplayType.Hotspot,
    pulse: pulse ?? true,
  },
});

function HotspotDemo({ pulse }: { pulse?: boolean }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const step = createStep(pulse);

  useEffect(() => {
    setTarget(document.querySelector('[data-sherpa="hotspot-target"]'));
  }, []);

  return (
    <div style={containerStyles}>
      <div data-sherpa="hotspot-target" style={mockTargetStyles}>
        Feature with Help
      </div>
      <p style={{ marginTop: '20px', color: '#6b7280', fontSize: '14px' }}>
        Click the "?" icon to reveal help content
      </p>
      {target && (
        <Hotspot
          step={step}
          target={target}
          tour={null}
          index={0}
          total={1}
          next={() => console.log('Next/Got it clicked')}
          prev={() => console.log('Prev clicked')}
          skip={() => console.log('Skip clicked')}
          dismiss={() => console.log('Dismiss clicked')}
          isFirst={true}
          isLast={true}
        />
      )}
    </div>
  );
}

export const Default: Story = {
  render: () => <HotspotDemo />,
};

export const WithoutPulse: Story = {
  render: () => <HotspotDemo pulse={false} />,
  parameters: {
    docs: {
      description: {
        story: 'Hotspot without the pulsing animation.',
      },
    },
  },
};
