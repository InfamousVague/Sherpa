import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';
import { Banner } from '../../react/components/Banner.js';
import { DisplayType, Position } from '../../core/steps/types.js';
import type { Step } from '../../core/steps/types.js';

const meta: Meta<typeof Banner> = {
  title: 'Components/Banner',
  component: Banner,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Top or bottom banner notification. Best for announcements and non-blocking notifications.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Banner>;

const createStep = (position: Position, dismissible?: boolean): Step => ({
  id: 'banner-step',
  target: 'banner-target',
  title: 'New Version Available',
  content: 'Version 2.0 is here with exciting new features. Click to learn more.',
  display: {
    type: DisplayType.Banner,
    position,
    dismissible: dismissible ?? true,
  },
});

function BannerDemo({ position, dismissible }: { position: Position; dismissible?: boolean }) {
  const [visible, setVisible] = useState(true);
  const step = createStep(position, dismissible);

  if (!visible) {
    return (
      <div style={{
        minHeight: '300px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'system-ui, sans-serif',
      }}>
        <button
          onClick={() => setVisible(true)}
          style={{ padding: '12px 24px', fontSize: '16px' }}
        >
          Show Banner
        </button>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '300px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <p style={{ color: '#6b7280' }}>
        {position === Position.Top ? 'Look up! ☝️' : 'Look down! 👇'}
      </p>
      <Banner
        step={step}
        target={null}
        tour={{ id: 'demo', start: 'banner-step', steps: ['banner-step', 'step-2', 'step-3'] }}
        index={0}
        total={3}
        next={() => setVisible(false)}
        prev={() => console.log('Prev clicked')}
        skip={() => setVisible(false)}
        dismiss={() => setVisible(false)}
        isFirst={true}
        isLast={false}
      />
    </div>
  );
}

export const TopBanner: Story = {
  render: () => <BannerDemo position={Position.Top} />,
};

export const BottomBanner: Story = {
  render: () => <BannerDemo position={Position.Bottom} />,
};

export const NotDismissible: Story = {
  render: () => <BannerDemo position={Position.Top} dismissible={false} />,
  parameters: {
    docs: {
      description: {
        story: 'Banner without a dismiss button. User must interact with the tour controls.',
      },
    },
  },
};
