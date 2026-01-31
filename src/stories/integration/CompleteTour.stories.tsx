import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState, useEffect } from 'react';
import { Sherpa } from '../../sherpa/Sherpa.js';
import { createMemoryAdapter } from '../../adapters/memory.js';
import { SherpaProvider } from '../../react/SherpaProvider.js';
import { SherpaOverlay } from '../../react/SherpaOverlay.js';
import { useSherpa } from '../../react/hooks/useSherpa.js';
import { DisplayType, Position } from '../../core/steps/types.js';

const meta: Meta = {
  title: 'Integration/Complete Tour',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'A complete example showing a realistic onboarding tour with multiple display types.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

function createOnboardingSherpa() {
  const sherpa = new Sherpa({ storage: createMemoryAdapter() });

  // Define steps with different display types
  sherpa.step('welcome', {
    target: 'app-header',
    title: 'Welcome to TaskFlow!',
    content: 'Let us show you around. This quick tour will help you get started.',
    display: {
      type: DisplayType.Modal,
      backdrop: true,
      dismissible: false,
    },
  });

  sherpa.step('sidebar', {
    target: 'sidebar',
    title: 'Navigation',
    content: 'Use the sidebar to navigate between different sections of the app.',
    display: {
      type: DisplayType.Spotlight,
      backdrop: true,
      position: Position.Right,
    },
  });

  sherpa.step('new-task', {
    target: 'new-task-btn',
    title: 'Create Tasks',
    content: 'Click here to create a new task. Try it out!',
    display: {
      type: DisplayType.Coachmark,
      position: Position.Bottom,
    },
  });

  sherpa.step('task-list', {
    target: 'task-list',
    title: 'Your Tasks',
    content: 'All your tasks appear here. You can filter, sort, and organize them.',
    display: {
      type: DisplayType.Tooltip,
      position: Position.Left,
    },
  });

  sherpa.step('search', {
    target: 'search-input',
    title: 'Quick Search',
    content: 'Use the search bar to quickly find any task by name or tag.',
    display: {
      type: DisplayType.Popover,
      position: Position.Bottom,
    },
  });

  sherpa.step('profile', {
    target: 'profile-btn',
    title: 'Your Profile',
    content: 'Access your settings, preferences, and account details here.',
    display: {
      type: DisplayType.Tooltip,
      position: Position.Left,
    },
  });

  sherpa.step('complete', {
    target: 'app-header',
    title: "You're All Set!",
    content: "You've completed the tour. Start creating tasks and boost your productivity!",
    display: {
      type: DisplayType.Modal,
      backdrop: true,
    },
  });

  // Define the tour
  sherpa.tour('onboarding', {
    start: 'welcome',
    steps: ['welcome', 'sidebar', 'new-task', 'task-list', 'search', 'profile', 'complete'],
  });

  return sherpa;
}

function TourButton() {
  const { isActive, start, hasCompleted } = useSherpa();
  const completed = hasCompleted('onboarding');

  if (isActive) return null;

  return (
    <button
      onClick={() => start('onboarding')}
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        padding: '12px 24px',
        background: completed ? '#6b7280' : '#4f46e5',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 500,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        zIndex: 100,
      }}
    >
      {completed ? 'Replay Tour' : 'Start Tour'}
    </button>
  );
}

function MockTaskApp() {
  const [tasks] = useState([
    { id: 1, title: 'Review project proposal', done: false },
    { id: 2, title: 'Update documentation', done: true },
    { id: 3, title: 'Schedule team meeting', done: false },
    { id: 4, title: 'Fix login bug', done: false },
  ]);

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: '#f3f4f6',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      {/* Sidebar */}
      <aside
        data-sherpa="sidebar"
        style={{
          width: '240px',
          background: '#1f2937',
          color: 'white',
          padding: '20px 0',
        }}
      >
        <div style={{ padding: '0 20px', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>TaskFlow</h1>
        </div>
        <nav>
          {['Dashboard', 'Tasks', 'Projects', 'Calendar', 'Reports'].map((item, i) => (
            <a
              key={item}
              href="#"
              style={{
                display: 'block',
                padding: '12px 20px',
                color: i === 1 ? 'white' : '#9ca3af',
                background: i === 1 ? '#374151' : 'transparent',
                textDecoration: 'none',
                fontSize: '14px',
              }}
            >
              {item}
            </a>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <header
          data-sherpa="app-header"
          style={{
            background: 'white',
            padding: '16px 24px',
            borderBottom: '1px solid #e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <input
            data-sherpa="search-input"
            type="text"
            placeholder="Search tasks..."
            style={{
              padding: '10px 16px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              width: '300px',
              fontSize: '14px',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              data-sherpa="new-task-btn"
              style={{
                padding: '10px 20px',
                background: '#4f46e5',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              + New Task
            </button>
            <button
              data-sherpa="profile-btn"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: '#e5e7eb',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
              }}
            >
              👤
            </button>
          </div>
        </header>

        {/* Task list */}
        <main style={{ padding: '24px', flex: 1 }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
          }}>
            <h2 style={{ margin: 0, fontSize: '24px', color: '#1f2937' }}>My Tasks</h2>
            <select style={{
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '14px',
            }}>
              <option>All Tasks</option>
              <option>Active</option>
              <option>Completed</option>
            </select>
          </div>

          <div
            data-sherpa="task-list"
            style={{
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              overflow: 'hidden',
            }}
          >
            {tasks.map((task, i) => (
              <div
                key={task.id}
                style={{
                  padding: '16px 20px',
                  borderBottom: i < tasks.length - 1 ? '1px solid #e5e7eb' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <input
                  type="checkbox"
                  checked={task.done}
                  readOnly
                  style={{ width: '18px', height: '18px' }}
                />
                <span style={{
                  flex: 1,
                  color: task.done ? '#9ca3af' : '#1f2937',
                  textDecoration: task.done ? 'line-through' : 'none',
                }}>
                  {task.title}
                </span>
                <button style={{
                  padding: '6px 12px',
                  background: '#f3f4f6',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  color: '#6b7280',
                }}>
                  Edit
                </button>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

function CompleteTourDemo() {
  const [sherpa] = useState(() => createOnboardingSherpa());

  return (
    <SherpaProvider sherpa={sherpa}>
      <SherpaOverlay />
      <MockTaskApp />
      <TourButton />
    </SherpaProvider>
  );
}

export const Default: Story = {
  render: () => <CompleteTourDemo />,
  parameters: {
    docs: {
      description: {
        story: 'A realistic task management app with a complete onboarding tour. This demonstrates multiple display types working together: Modal, Spotlight, Coachmark, Tooltip, and Popover.',
      },
    },
  },
};
