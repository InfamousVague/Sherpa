# Navigation

Sherpa provides methods to control tour flow and step navigation.

## Starting Tours

### start(tourId)

Starts a registered tour.

```typescript
await sherpa.start('onboarding');
```

**Behavior:**
1. Loads tour configuration
2. Sets first step as active
3. Emits `tourStart` event
4. Emits `stepChange` event with direction `'jump'`

**Errors:**
- Throws if tour ID not found
- Throws if start step not found

### show(stepId)

Shows a single step without a tour (ad-hoc mode).

```typescript
await sherpa.show('feature-hint');
```

**Behavior:**
1. Clears any active tour
2. Emits `stepChange` event with `tour: null`

## Step Navigation

### next()

Advances to the next step.

```typescript
await sherpa.next();
```

**Behavior:**
1. Marks current step complete
2. Resolves next step (may use conditional logic)
3. If no next step, completes tour
4. Otherwise, emits `stepChange` with direction `'next'`

### prev()

Goes back to the previous step.

```typescript
await sherpa.prev();
```

**Behavior:**
1. Finds previous step in tour sequence
2. If at first step, does nothing
3. Otherwise, emits `stepChange` with direction `'prev'`

### goTo(stepId)

Jumps to a specific step within the current tour.

```typescript
await sherpa.goTo('profile');
```

**Behavior:**
1. Validates step is part of current tour
2. Emits `stepChange` with direction `'jump'`

**Errors:**
- Throws if step is not in current tour

## Ending Tours

### skip()

Skips the remaining steps of the current tour.

```typescript
await sherpa.skip();
```

**Behavior:**
1. Emits `tourSkip` event with remaining step count
2. Clears active tour
3. Does NOT emit `tourComplete`

### complete()

Completes the current tour immediately.

```typescript
await sherpa.complete();
```

**Behavior:**
1. Marks current step complete
2. Marks tour as complete
3. Emits `tourComplete` event
4. Clears active tour

### dismiss()

Dismisses the current step/tour without marking anything complete.

```typescript
await sherpa.dismiss();
```

**Behavior:**
1. Emits `dismiss` event
2. Clears active tour

## Conditional Navigation

Steps can define dynamic `next` resolvers:

```typescript
sherpa.step('choice', {
  target: 'panel',
  title: 'Choose Path',
  display: { type: DisplayType.Modal },
  next: (ctx) => {
    // Return step ID, or null for tour end
    if (ctx.userType === 'admin') return 'admin-intro';
    return 'user-intro';
  },
});
```

### StepContext

The resolver receives context about current state:

```typescript
interface StepContext {
  tourId: string | null;     // Current tour ID
  stepId: string;            // Current step ID
  index: number;             // Current step index
  total: number;             // Total steps in tour
  completedSteps: string[];  // Completed step IDs
  [key: string]: unknown;    // Custom context data
}
```

### Setting Custom Context

```typescript
sherpa.setContext({
  userType: 'admin',
  subscription: 'premium',
  completedOnboarding: true,
});
```

### Clearing Context

```typescript
sherpa.clearContext();
```

## Navigation Flow

```
start('tour')
    |
    v
+-- stepChange (direction: 'jump') --+
|                                     |
|   next() -> stepChange ('next')     |
|   prev() -> stepChange ('prev')     |
|   goTo() -> stepChange ('jump')     |
|                                     |
+-------------------------------------+
    |
    v (no more steps)
    |
+---+------------------------+
|                            |
v                            v
complete() -> tourComplete   skip() -> tourSkip
```

## Checking State

```typescript
// Is a tour currently active?
if (sherpa.isActive()) {
  // Get current step
  const step = sherpa.getCurrentStep();

  // Get current tour
  const tour = sherpa.getCurrentTour();

  // Get progress
  const { index, total } = sherpa.getProgress();
}

// Has a specific tour been completed?
if (sherpa.hasCompleted('onboarding')) {
  // Don't show again
}
```

## Example: Button Handlers

```typescript
// UI renders buttons based on stepChange event
sherpa.on('stepChange', ({ step, index, total }) => {
  renderStep(step, {
    onNext: () => sherpa.next(),
    onPrev: index > 0 ? () => sherpa.prev() : undefined,
    onSkip: () => sherpa.skip(),
    onDismiss: () => sherpa.dismiss(),
  });
});
```

## Example: Keyboard Navigation

```typescript
document.addEventListener('keydown', async (e) => {
  if (!sherpa.isActive()) return;

  switch (e.key) {
    case 'ArrowRight':
    case 'Enter':
      await sherpa.next();
      break;
    case 'ArrowLeft':
      await sherpa.prev();
      break;
    case 'Escape':
      await sherpa.dismiss();
      break;
  }
});
```
