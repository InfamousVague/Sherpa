import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useEffect, useState } from 'react';
import { Popover } from '../../react/components/Popover.js';
import { DisplayType, Position } from '../../core/steps/types.js';
import type { Step } from '../../core/steps/types.js';
import { containerStyles, mockTargetStyles } from '../helpers/SherpaDecorator.js';

const meta: Meta<typeof Popover> = {
  title: 'Components/Popover',
  component: Popover,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Larger tooltip with richer content support (images, lists, etc.). Best for feature explanations with detailed content.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Popover>;

const createStep = (position?: Position): Step => ({
  id: 'popover-step',
  target: 'popover-target',
  title: 'Feature Overview',
  content: 'This popover can contain richer content than a simple tooltip. It supports longer descriptions and can be used for more detailed explanations.',
  display: {
    type: DisplayType.Popover,
    position: position ?? Position.Bottom,
  },
});

function PopoverDemo({ position }: { position?: Position }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const step = createStep(position);

  useEffect(() => {
    setTarget(document.querySelector('[data-sherpa="popover-target"]'));
  }, []);

  return (
    <div style={containerStyles}>
      <div data-sherpa="popover-target" style={mockTargetStyles}>
        Feature Element
      </div>
      {target && (
        <Popover
          step={step}
          target={target}
          tour={{ id: 'demo', start: 'popover-step', steps: ['popover-step', 'step-2', 'step-3'] }}
          index={1}
          total={3}
          next={() => console.log('Next clicked')}
          prev={() => console.log('Prev clicked')}
          skip={() => console.log('Skip clicked')}
          dismiss={() => console.log('Dismiss clicked')}
          isFirst={false}
          isLast={false}
        />
      )}
    </div>
  );
}

export const Default: Story = {
  render: () => <PopoverDemo />,
};

export const PositionTop: Story = {
  render: () => <PopoverDemo position={Position.Top} />,
};

export const PositionLeft: Story = {
  render: () => <PopoverDemo position={Position.Left} />,
};

export const PositionRight: Story = {
  render: () => <PopoverDemo position={Position.Right} />,
};

export const AutoPosition: Story = {
  render: () => <PopoverDemo position={Position.Auto} />,
  parameters: {
    docs: {
      description: {
        story: 'Popover automatically positions itself based on available space.',
      },
    },
  },
};
