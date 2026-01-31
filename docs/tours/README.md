# Tours

Tours are collections of steps that form a guided experience. Each tour has a starting step and a defined sequence of steps.

## Tour Interface

```typescript
interface Tour {
  id: string;                    // Unique identifier
  start: string;                 // Starting step ID
  steps: string[];               // Step IDs in sequence
  metadata?: Record<string, unknown>;  // Custom data
}
```

## Properties

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `id` | `string` | Yes | Unique identifier for the tour |
| `start` | `string` | Yes | Step ID where the tour begins |
| `steps` | `string[]` | Yes | Array of step IDs included in the tour |
| `metadata` | `Record<string, unknown>` | No | Custom data for your application |

## Registering Tours

### Single Tour

```typescript
sherpa.tour('onboarding', {
  start: 'welcome',
  steps: ['welcome', 'search', 'profile'],
});
```

### Multiple Tours

```typescript
sherpa.tours([
  {
    id: 'onboarding',
    start: 'welcome',
    steps: ['welcome', 'search', 'profile'],
  },
  {
    id: 'feature-intro',
    start: 'new-dashboard',
    steps: ['new-dashboard', 'analytics', 'reports'],
  },
]);
```

## Tour Navigation

### Starting a Tour

```typescript
await sherpa.start('onboarding');
```

This:
1. Loads the tour configuration
2. Sets the first step as active
3. Emits `tourStart` event
4. Emits `stepChange` event

### Navigating Steps

```typescript
await sherpa.next();  // Go to next step
await sherpa.prev();  // Go to previous step
await sherpa.goTo('profile');  // Jump to specific step
```

### Ending a Tour

```typescript
await sherpa.skip();      // Skip remaining steps
await sherpa.complete();  // Complete the tour
await sherpa.dismiss();   // Dismiss without completion
```

## Conditional Navigation

Steps can define conditional `next` resolvers for branching paths:

```typescript
sherpa.step('user-type', {
  target: 'user-panel',
  title: 'Choose Your Path',
  display: { type: DisplayType.Modal },
  next: (ctx) => {
    if (ctx.isAdmin) return 'admin-features';
    if (ctx.isPremium) return 'premium-features';
    return 'basic-features';
  },
});
```

Set context data with:

```typescript
sherpa.setContext({ isAdmin: true, isPremium: false });
```

## Tour Validation

Validate that all tour steps exist:

```typescript
const result = sherpa.validate();

if (!result.valid) {
  console.error('Tour validation errors:', result.errors);
}
```

## Querying Tour State

```typescript
// Get tour by ID
const tour = sherpa.getTour('onboarding');

// Get current tour
const current = sherpa.getCurrentTour();

// Check if any tour is active
const isActive = sherpa.isActive();

// Check if tour was completed
const completed = sherpa.hasCompleted('onboarding');

// Get progress
const progress = sherpa.getProgress();
// { index: 1, total: 3 }
```

## Tour Events

```typescript
sherpa.on('tourStart', ({ tour, step }) => {
  console.log(`Started tour: ${tour.id}`);
});

sherpa.on('tourComplete', ({ tour, totalSteps }) => {
  console.log(`Completed ${tour.id} with ${totalSteps} steps`);
});

sherpa.on('tourSkip', ({ tour, step, stepsRemaining }) => {
  console.log(`Skipped ${tour.id} at step ${step.id}`);
});
```

## Complete Example

```typescript
import { Sherpa, createMemoryAdapter, DisplayType, Position } from 'sherpa';

async function setupTours() {
  const sherpa = new Sherpa({
    storage: createMemoryAdapter(),
  });

  await sherpa.ready;

  // Define steps
  sherpa.step('welcome', {
    target: 'header',
    title: 'Welcome!',
    display: { type: DisplayType.Spotlight, backdrop: true },
  });

  sherpa.step('search', {
    target: 'search-box',
    title: 'Search',
    display: { type: DisplayType.Tooltip, position: Position.Bottom },
  });

  sherpa.step('profile', {
    target: 'profile-menu',
    title: 'Your Profile',
    display: { type: DisplayType.Popover, position: Position.Left },
  });

  sherpa.step('admin-panel', {
    target: 'admin-btn',
    title: 'Admin Tools',
    display: { type: DisplayType.Coachmark },
  });

  // Define tours
  sherpa.tour('onboarding', {
    start: 'welcome',
    steps: ['welcome', 'search', 'profile'],
  });

  sherpa.tour('admin-intro', {
    start: 'admin-panel',
    steps: ['admin-panel'],
  });

  // Validate
  const { valid, errors } = sherpa.validate();
  if (!valid) {
    console.error(errors);
  }

  // Event listeners
  sherpa.on('tourComplete', ({ tour }) => {
    console.log(`Completed: ${tour.id}`);
  });

  // Start tour
  await sherpa.start('onboarding');
}

setupTours();
```

## Metadata

Attach custom data to tours:

```typescript
sherpa.tour('premium-features', {
  start: 'premium-intro',
  steps: ['premium-intro', 'premium-analytics'],
  metadata: {
    requiresPremium: true,
    version: '2.0',
    category: 'premium',
  },
});

// Access metadata
const tour = sherpa.getTour('premium-features');
if (tour?.metadata?.requiresPremium) {
  // Check user subscription
}
```
