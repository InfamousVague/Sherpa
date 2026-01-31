import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useEffect, useState } from 'react';
import { Tooltip } from '../../react/components/Tooltip.js';
import { DisplayType, Position } from '../../core/steps/types.js';
import type { Step } from '../../core/steps/types.js';
import { containerStyles, mockTargetStyles } from '../helpers/SherpaDecorator.js';

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Simple tooltip pointing to the target element. Best for quick hints and simple explanations.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

const createStep = (position?: Position): Step => ({
  id: 'tooltip-step',
  target: 'tooltip-target',
  title: 'Quick Tip',
  content: 'This is a helpful tooltip that provides additional context.',
  display: {
    type: DisplayType.Tooltip,
    position: position ?? Position.Bottom,
  },
});

function TooltipDemo({ position }: { position?: Position }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const step = createStep(position);

  useEffect(() => {
    setTarget(document.querySelector('[data-sherpa="tooltip-target"]'));
  }, []);

  return (
    <div style={containerStyles}>
      <div data-sherpa="tooltip-target" style={mockTargetStyles}>
        Hover Target
      </div>
      {target && (
        <Tooltip
          step={step}
          target={target}
          tour={{ id: 'demo', start: 'tooltip-step', steps: ['tooltip-step', 'step-2', 'step-3'] }}
          index={0}
          total={3}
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
  render: () => <TooltipDemo />,
};

export const PositionTop: Story = {
  render: () => <TooltipDemo position={Position.Top} />,
  parameters: {
    docs: {
      description: {
        story: 'Tooltip positioned above the target element.',
      },
    },
  },
};

export const PositionLeft: Story = {
  render: () => <TooltipDemo position={Position.Left} />,
};

export const PositionRight: Story = {
  render: () => <TooltipDemo position={Position.Right} />,
};

export const PositionBottom: Story = {
  render: () => <TooltipDemo position={Position.Bottom} />,
};

export const AutoPosition: Story = {
  render: () => <TooltipDemo position={Position.Auto} />,
  parameters: {
    docs: {
      description: {
        story: 'Tooltip automatically positions itself based on available space.',
      },
    },
  },
};
