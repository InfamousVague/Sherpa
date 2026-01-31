import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';
import { Modal } from '../../react/components/Modal.js';
import { DisplayType } from '../../core/steps/types.js';
import type { Step } from '../../core/steps/types.js';
import { containerStyles } from '../helpers/SherpaDecorator.js';

const meta: Meta<typeof Modal> = {
  title: 'Components/Modal',
  component: Modal,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Centered modal overlay. Best for important information that requires acknowledgment.',
      },
    },
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Modal>;

const createStep = (options?: { backdrop?: boolean; dismissible?: boolean }): Step => ({
  id: 'modal-step',
  target: 'modal-target',
  title: 'Welcome to the App!',
  content: 'This is an important message that requires your attention. Please read carefully and proceed when ready.',
  display: {
    type: DisplayType.Modal,
    backdrop: options?.backdrop ?? true,
    dismissible: options?.dismissible ?? true,
  },
});

function ModalDemo({ backdrop, dismissible }: { backdrop?: boolean; dismissible?: boolean }) {
  const [visible, setVisible] = useState(true);
  const step = createStep({ backdrop, dismissible });

  if (!visible) {
    return (
      <div style={containerStyles}>
        <button
          onClick={() => setVisible(true)}
          style={{ padding: '12px 24px', fontSize: '16px' }}
        >
          Show Modal
        </button>
      </div>
    );
  }

  return (
    <div style={containerStyles}>
      <Modal
        step={step}
        target={null}
        tour={{ id: 'demo', start: 'modal-step', steps: ['modal-step', 'step-2', 'step-3'] }}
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

export const Default: Story = {
  render: () => <ModalDemo />,
};

export const WithoutBackdrop: Story = {
  render: () => <ModalDemo backdrop={false} />,
  parameters: {
    docs: {
      description: {
        story: 'Modal without a dimmed backdrop.',
      },
    },
  },
};

export const NotDismissible: Story = {
  render: () => <ModalDemo dismissible={false} />,
  parameters: {
    docs: {
      description: {
        story: 'Modal that cannot be dismissed by clicking outside or pressing Escape. User must click a button.',
      },
    },
  },
};

function LastStepModal() {
  const [visible, setVisible] = useState(true);
  const step: Step = {
    id: 'modal-step',
    target: 'modal-target',
    title: 'All Done!',
    content: 'You have completed the tour. Click finish to close.',
    display: { type: DisplayType.Modal, backdrop: true },
  };

  if (!visible) {
    return (
      <div style={containerStyles}>
        <p>Tour completed!</p>
        <button
          onClick={() => setVisible(true)}
          style={{ padding: '12px 24px', marginTop: '16px' }}
        >
          Show Again
        </button>
      </div>
    );
  }

  return (
    <div style={containerStyles}>
      <Modal
        step={step}
        target={null}
        tour={{ id: 'demo', start: 'step-1', steps: ['step-1', 'step-2', 'modal-step'] }}
        index={2}
        total={3}
        next={() => setVisible(false)}
        prev={() => console.log('Prev clicked')}
        skip={() => setVisible(false)}
        dismiss={() => setVisible(false)}
        isFirst={false}
        isLast={true}
      />
    </div>
  );
}

export const LastStep: Story = {
  render: () => <LastStepModal />,
  parameters: {
    docs: {
      description: {
        story: 'Modal as the last step shows "Finish" instead of "Next".',
      },
    },
  },
};
