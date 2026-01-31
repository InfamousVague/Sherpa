import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { StepControls } from '../../react/components/StepControls.js';

const meta: Meta<typeof StepControls> = {
  title: 'Components/StepControls',
  component: StepControls,
  parameters: {
    docs: {
      description: {
        component: 'Navigation controls for tour steps. Includes previous, next, and skip buttons with progress indicator.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    isFirst: {
      control: 'boolean',
      description: 'Whether this is the first step (hides back button)',
    },
    isLast: {
      control: 'boolean',
      description: 'Whether this is the last step (shows "Finish" instead of "Next")',
    },
    index: {
      control: { type: 'number', min: 0, max: 9 },
      description: 'Current step index (0-based)',
    },
    total: {
      control: { type: 'number', min: 1, max: 10 },
      description: 'Total number of steps',
    },
  },
};

export default meta;
type Story = StoryObj<typeof StepControls>;

export const FirstStep: Story = {
  args: {
    isFirst: true,
    isLast: false,
    index: 0,
    total: 5,
    onNext: () => console.log('Next clicked'),
    onPrev: () => console.log('Prev clicked'),
    onSkip: () => console.log('Skip clicked'),
  },
  parameters: {
    docs: {
      description: {
        story: 'First step hides the back button.',
      },
    },
  },
};

export const MiddleStep: Story = {
  args: {
    isFirst: false,
    isLast: false,
    index: 2,
    total: 5,
    onNext: () => console.log('Next clicked'),
    onPrev: () => console.log('Prev clicked'),
    onSkip: () => console.log('Skip clicked'),
  },
  parameters: {
    docs: {
      description: {
        story: 'Middle step shows both back and next buttons.',
      },
    },
  },
};

export const LastStep: Story = {
  args: {
    isFirst: false,
    isLast: true,
    index: 4,
    total: 5,
    onNext: () => console.log('Finish clicked'),
    onPrev: () => console.log('Prev clicked'),
    onSkip: () => console.log('Skip clicked'),
  },
  parameters: {
    docs: {
      description: {
        story: 'Last step shows "Finish" instead of "Next".',
      },
    },
  },
};

export const CustomLabels: Story = {
  args: {
    isFirst: false,
    isLast: false,
    index: 1,
    total: 3,
    onNext: () => console.log('Continue clicked'),
    onPrev: () => console.log('Go Back clicked'),
    onSkip: () => console.log('Exit clicked'),
    labels: {
      next: 'Continue',
      prev: 'Go Back',
      skip: 'Exit Tour',
      finish: 'Complete',
    },
  },
  parameters: {
    docs: {
      description: {
        story: 'Custom labels can be provided for all buttons.',
      },
    },
  },
};

export const SingleStep: Story = {
  args: {
    isFirst: true,
    isLast: true,
    index: 0,
    total: 1,
    onNext: () => console.log('Finish clicked'),
    onPrev: () => console.log('Prev clicked'),
    onSkip: () => console.log('Skip clicked'),
  },
  parameters: {
    docs: {
      description: {
        story: 'Single step tour - no back button, shows "Finish".',
      },
    },
  },
};
