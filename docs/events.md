# Events

Sherpa uses an event-driven architecture to communicate state changes to your UI layer.

## Event Methods

```typescript
// Subscribe to events
const unsubscribe = sherpa.on('stepChange', (payload) => { ... });

// One-time subscription
sherpa.once('tourComplete', (payload) => { ... });

// Unsubscribe
unsubscribe();
// or
sherpa.off('stepChange', listener);
```

## Event Types

### tourStart

Fired when a tour begins.

```typescript
interface TourStartPayload {
  tour: Tour;   // The tour that started
  step: Step;   // The first step
}
```

```typescript
sherpa.on('tourStart', ({ tour, step }) => {
  console.log(`Starting tour: ${tour.id}`);
  console.log(`First step: ${step.title}`);
});
```

### stepChange

Fired when the current step changes.

```typescript
interface StepChangePayload {
  tour: Tour | null;              // Current tour (null if ad-hoc)
  step: Step;                     // The new current step
  index: number;                  // Step index in tour
  total: number;                  // Total steps in tour
  direction: NavigationDirection; // How we got here
}

type NavigationDirection = 'next' | 'prev' | 'jump';
```

```typescript
sherpa.on('stepChange', ({ step, index, total, direction }) => {
  console.log(`Step ${index + 1}/${total}: ${step.title}`);
  console.log(`Navigation: ${direction}`);

  // Render the step UI based on step.display
  renderStep(step);
});
```

### tourComplete

Fired when a tour is completed (all steps finished).

```typescript
interface TourCompletePayload {
  tour: Tour;       // The completed tour
  totalSteps: number; // Total steps completed
}
```

```typescript
sherpa.on('tourComplete', ({ tour, totalSteps }) => {
  console.log(`Completed ${tour.id} with ${totalSteps} steps`);
  showCompletionMessage();
});
```

### tourSkip

Fired when a user skips a tour.

```typescript
interface TourSkipPayload {
  tour: Tour;           // The skipped tour
  step: Step;           // Step where skip occurred
  stepsRemaining: number; // Steps left when skipped
}
```

```typescript
sherpa.on('tourSkip', ({ tour, stepsRemaining }) => {
  console.log(`Skipped ${tour.id} with ${stepsRemaining} steps remaining`);
  trackAnalytics('tour_skipped', { tourId: tour.id });
});
```

### dismiss

Fired when the user dismisses the current step/tour.

```typescript
interface DismissPayload {
  tour: Tour | null;  // Current tour (null if ad-hoc)
  step: Step;         // The dismissed step
}
```

```typescript
sherpa.on('dismiss', ({ tour, step }) => {
  console.log(`Dismissed: ${step.title}`);
  hideStepUI();
});
```

## Event Summary

| Event | When Fired |
|-------|------------|
| `tourStart` | Tour begins via `start()` |
| `stepChange` | Current step changes |
| `tourComplete` | Tour finished normally |
| `tourSkip` | User skips via `skip()` |
| `dismiss` | User dismisses via `dismiss()` |

## Unsubscribing

Two ways to unsubscribe:

```typescript
// Method 1: Use returned function
const unsubscribe = sherpa.on('stepChange', handler);
unsubscribe();

// Method 2: Use off() with same function reference
function handler(payload) { ... }
sherpa.on('stepChange', handler);
sherpa.off('stepChange', handler);
```

## One-time Listeners

For events you only need to handle once:

```typescript
sherpa.once('tourComplete', ({ tour }) => {
  showCelebration();
});
```

## UI Integration Example

```typescript
sherpa.on('stepChange', ({ step, tour, index, total }) => {
  // Get target element
  const target = document.querySelector(`[data-sherpa="${step.target}"]`);
  if (!target) return;

  // Render based on display type
  switch (step.display.type) {
    case DisplayType.Tooltip:
      showTooltip(target, step, { index, total });
      break;
    case DisplayType.Spotlight:
      showSpotlight(target, step, { index, total });
      break;
    case DisplayType.Modal:
      showModal(step, { index, total });
      break;
    // ... handle other types
  }
});

sherpa.on('dismiss', () => {
  hideAllStepUI();
});

sherpa.on('tourComplete', () => {
  hideAllStepUI();
  showCompletionMessage();
});
```

## Analytics Integration

```typescript
sherpa.on('tourStart', ({ tour }) => {
  analytics.track('tour_started', { tourId: tour.id });
});

sherpa.on('stepChange', ({ tour, step, index }) => {
  analytics.track('step_viewed', {
    tourId: tour?.id,
    stepId: step.id,
    stepIndex: index,
  });
});

sherpa.on('tourComplete', ({ tour }) => {
  analytics.track('tour_completed', { tourId: tour.id });
});

sherpa.on('tourSkip', ({ tour, stepsRemaining }) => {
  analytics.track('tour_skipped', {
    tourId: tour.id,
    stepsRemaining,
  });
});
```
