# Getting Started

This guide will help you set up Sherpa and create your first guided tour.

## Installation

```bash
npm install sherpa
```

## Basic Setup

```typescript
import { Sherpa, createMemoryAdapter, DisplayType } from 'sherpa';

// Create a Sherpa instance with a storage adapter
const sherpa = new Sherpa({
  storage: createMemoryAdapter(),
});

// Wait for initialization
await sherpa.ready;
```

## Define Steps

Steps are individual guide points. Each step has a target (an abstract identifier), a title, and display configuration.

```typescript
// Define a welcome step
sherpa.step('welcome', {
  target: 'header',           // Abstract identifier, not a CSS selector
  title: 'Welcome!',
  content: 'Let us show you around.',
  display: {
    type: DisplayType.Spotlight,
    position: Position.Bottom,
    backdrop: true,
  },
});

// Define more steps
sherpa.step('create-button', {
  target: 'create-btn',
  title: 'Create Something',
  content: 'Click here to create your first item.',
  display: {
    type: DisplayType.Tooltip,
    position: Position.Right,
  },
});

sherpa.step('sidebar', {
  target: 'sidebar',
  title: 'Your Items',
  content: 'All your created items appear here.',
  display: {
    type: DisplayType.Coachmark,
  },
});
```

## Define a Tour

Tours are collections of steps with a starting point.

```typescript
sherpa.tour('onboarding', {
  start: 'welcome',
  steps: ['welcome', 'create-button', 'sidebar'],
});
```

## Listen to Events

Sherpa emits events that your UI layer uses to render the tour components.

```typescript
sherpa.on('stepChange', ({ step, index, total }) => {
  console.log(`Step ${index + 1}/${total}: ${step.title}`);
  // Render your tooltip/spotlight at step.target
  // Use step.display for styling configuration
});

sherpa.on('tourComplete', ({ tour }) => {
  console.log(`Completed tour: ${tour.id}`);
});
```

## Start the Tour

```typescript
sherpa.start('onboarding');
```

## Navigate

```typescript
sherpa.next();      // Go to next step
sherpa.prev();      // Go to previous step
sherpa.skip();      // Skip the tour
sherpa.dismiss();   // Dismiss current step
```

## Complete Example

```typescript
import { Sherpa, createMemoryAdapter, DisplayType, Position } from 'sherpa';

async function main() {
  const sherpa = new Sherpa({
    storage: createMemoryAdapter(),
  });

  await sherpa.ready;

  // Define steps
  sherpa.step('welcome', {
    target: 'header',
    title: 'Welcome to Our App!',
    content: 'Let us give you a quick tour.',
    display: {
      type: DisplayType.Spotlight,
      position: Position.Bottom,
      backdrop: true,
    },
  });

  sherpa.step('search', {
    target: 'search-box',
    title: 'Search',
    content: 'Find anything quickly with our search.',
    display: {
      type: DisplayType.Tooltip,
      position: Position.Bottom,
    },
  });

  sherpa.step('profile', {
    target: 'profile-menu',
    title: 'Your Profile',
    content: 'Access your settings and preferences here.',
    display: {
      type: DisplayType.Popover,
      position: Position.Left,
    },
  });

  // Define tour
  sherpa.tour('onboarding', {
    start: 'welcome',
    steps: ['welcome', 'search', 'profile'],
  });

  // Listen to events
  sherpa.on('stepChange', ({ step, index, total, direction }) => {
    console.log(`[${direction}] Step ${index + 1}/${total}: ${step.title}`);
  });

  sherpa.on('tourComplete', ({ tour }) => {
    console.log(`Tour "${tour.id}" completed!`);
  });

  // Start the tour
  await sherpa.start('onboarding');

  // Navigate through steps
  await sherpa.next();  // Move to search
  await sherpa.next();  // Move to profile
  await sherpa.next();  // Complete tour
}

main();
```

## Next Steps

- Learn about [Step Types](../steps/) and display configurations
- Explore [Tour Configuration](../tours/)
- Set up [Storage Adapters](../adapters/) for persistence
- Understand the [Event System](../events.md)
