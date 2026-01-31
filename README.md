# Sherpa

A framework-agnostic guided tour and tutorial library. Like a mountain guide, Sherpa leads users through your application with flexible, non-linear paths.

**Part of the RPG-themed library family:**
- **SideQuest** - Achievements and bounties
- **Sherpa** - Guided tours and tutorials

---

## Philosophy

Sherpa follows the same design principles as SideQuest:

1. **Framework-agnostic core** - Pure TypeScript logic, no DOM manipulation
2. **Storage-flexible** - Bring your own storage adapter
3. **Event-driven** - Subscribe to events, render your own UI
4. **UI adapters render** - React, Vue, React Native packages handle display

The core library manages **state and logic**. UI adapters handle **rendering**.

---

## Core Concepts

### Steps
Individual guide points. Steps are defined globally and can be reused across multiple tours.

```typescript
sherpa.step('welcome', {
  target: 'header',              // Abstract identifier (not a CSS selector)
  title: 'Welcome!',
  content: 'This is your dashboard',
  display: {
    type: DisplayType.Spotlight,
    position: Position.Bottom,
    backdrop: true,
  },
  next: 'create-button',         // Default next step (or null to end)
});

// Conditional next step
sherpa.step('create-button', {
  target: 'create-btn',
  title: 'Create something',
  content: 'Click here to get started',
  display: { type: DisplayType.Tooltip },
  next: (ctx) => ctx.user?.isNew ? 'deep-tutorial' : 'quick-finish',
});
```

### Tours
Named collections of steps with a starting point. Tours scope which steps are available in that flow.

```typescript
// Full onboarding tour
sherpa.tour('onboarding', {
  start: 'welcome',
  steps: ['welcome', 'create-button', 'sidebar', 'deep-tutorial', 'quick-finish'],
});

// Mini tour for a specific feature
sherpa.tour('new-feature-spotlight', {
  start: 'new-feature',
  steps: ['new-feature', 'new-feature-details'],
});
```

### Abstract Targets
The `target` property is a **string identifier**, not a CSS selector. This keeps the core platform-agnostic.

UI adapters map these identifiers to actual elements:

```tsx
// React (web)
<Header data-sherpa="header" />

// React Native
const headerRef = useSherpaTarget('header');
<View ref={headerRef}>...</View>

// Vue
<Header v-sherpa="'header'" />
```

---

## Display Types

Steps specify their UI treatment via `display.type`. UI adapters interpret these:

| Type | Description |
|------|-------------|
| `spotlight` | Dims everything except target, tooltip alongside |
| `tooltip` | Simple tooltip pointing to target |
| `modal` | Centered modal overlay, optional target highlight |
| `beacon` | Pulsing dot/ring on target (click to reveal) |
| `coachmark` | Full-screen overlay with cutout around target |
| `popover` | Larger tooltip with richer content |
| `hotspot` | Persistent clickable indicator on element |
| `banner` | Top/bottom banner, optional target highlight |
| `nudge` | Subtle dot/badge indicator on target |

### Display Options

```typescript
interface DisplayConfig {
  type: DisplayType;
  position?: Position;       // top, bottom, left, right, auto
  backdrop?: boolean;        // Dim/blur background
  interactive?: boolean;     // Can user click through to target
  dismissible?: boolean;     // Click away to dismiss
  pulse?: boolean;           // Animate attention on target
}
```

---

## API Design

### Registration

```typescript
// Register individual step
sherpa.step('step-id', { target, title, content, display, next });

// Register individual tour
sherpa.tour('tour-id', { start, steps });

// Bulk registration
sherpa.steps([...]);
sherpa.tours([...]);
```

### Navigation

```typescript
sherpa.start('onboarding');     // Start a tour
sherpa.show('step-id');         // Show single step (ad-hoc, no tour)
sherpa.next();                  // Go to next step
sherpa.prev();                  // Go to previous step
sherpa.goTo('step-id');         // Jump to specific step
sherpa.skip();                  // Skip current tour
sherpa.dismiss();               // Dismiss current step/tour
sherpa.complete();              // Mark tour complete
```

### Queries

```typescript
sherpa.isActive(): boolean
sherpa.getCurrentStep(): Step | null
sherpa.getCurrentTour(): Tour | null
sherpa.hasCompleted('tour-id'): boolean
sherpa.getStep('step-id'): Step | undefined
sherpa.getTour('tour-id'): Tour | undefined
```

### Events

```typescript
sherpa.on('tourStart', ({ tour, step }) => {});
sherpa.on('stepChange', ({ tour, step, index, total, direction }) => {});
sherpa.on('tourComplete', ({ tour, totalSteps }) => {});
sherpa.on('tourSkip', ({ tour, step, stepsRemaining }) => {});
sherpa.on('dismiss', ({ tour, step }) => {});
```

### State Management

```typescript
sherpa.reset();                           // Clear all completion state
sherpa.hasCompleted('onboarding');        // Check if tour was completed
```

---

## Type Definitions

### Enums

```typescript
enum DisplayType {
  Spotlight = 'spotlight',
  Tooltip = 'tooltip',
  Modal = 'modal',
  Beacon = 'beacon',
  Coachmark = 'coachmark',
  Popover = 'popover',
  Hotspot = 'hotspot',
  Banner = 'banner',
  Nudge = 'nudge',
}

enum Position {
  Top = 'top',
  Bottom = 'bottom',
  Left = 'left',
  Right = 'right',
  Auto = 'auto',
}
```

### Step

```typescript
interface DisplayConfig {
  type: DisplayType;
  position?: Position;
  backdrop?: boolean;
  interactive?: boolean;
  dismissible?: boolean;
  pulse?: boolean;
}

interface Step {
  id: string;
  target: string;
  title: string;
  content?: string;
  display: DisplayConfig;
  next?: string | null | ((ctx: NavigationContext) => string | null);
  metadata?: Record<string, unknown>;
}
```

### Tour

```typescript
interface Tour {
  id: string;
  start: string;
  steps: string[];
  metadata?: Record<string, unknown>;
}
```

### State

```typescript
interface ActiveTour {
  tourId: string;
  stepId: string;
  stepIndex: number;
  startedAt: number;
}

interface CompletionRecord {
  completedAt: number;
  skipped: boolean;
}

interface SherpaState {
  activeTour: ActiveTour | null;
  completedTours: Record<string, CompletionRecord>;
  completedSteps: Record<string, CompletionRecord>;
  dismissed: boolean;
}
```

### Events

```typescript
interface TourStartPayload {
  tour: Tour;
  step: Step;
}

interface StepChangePayload {
  tour: Tour | null;
  step: Step;
  index: number;
  total: number;
  direction: 'next' | 'prev' | 'jump';
}

interface TourCompletePayload {
  tour: Tour;
  totalSteps: number;
}

interface TourSkipPayload {
  tour: Tour;
  step: Step;
  stepsRemaining: number;
}

interface DismissPayload {
  tour: Tour | null;
  step: Step;
}

interface SherpaEventMap {
  tourStart: TourStartPayload;
  stepChange: StepChangePayload;
  tourComplete: TourCompletePayload;
  tourSkip: TourSkipPayload;
  dismiss: DismissPayload;
}
```

### Storage Adapter

```typescript
interface StorageAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}
```

### Navigation Context

```typescript
interface NavigationContext {
  tour: Tour | null;
  step: Step;
  index: number;
  total: number;
  completedSteps: string[];
  [key: string]: unknown;  // Custom context data
}
```

---

## Project Structure

```
src/
├── core/
│   ├── types.ts                    # StorageAdapter interface
│   ├── steps/
│   │   ├── types.ts                # Step, DisplayType, DisplayConfig
│   │   ├── StepRegistry.ts         # Register/retrieve steps
│   │   └── index.ts
│   ├── tours/
│   │   ├── types.ts                # Tour definition types
│   │   ├── TourRegistry.ts         # Register/retrieve tours
│   │   └── index.ts
│   ├── state/
│   │   ├── types.ts                # SherpaState, CompletionRecord
│   │   ├── StateManager.ts         # Current tour/step state
│   │   └── index.ts
│   ├── events/
│   │   ├── types.ts                # Event payloads
│   │   ├── EventEmitter.ts         # Typed event emitter
│   │   └── index.ts
│   ├── navigation/
│   │   ├── types.ts                # NavigationContext
│   │   ├── Navigator.ts            # next, prev, goTo logic
│   │   └── index.ts
│   ├── StorageEnabled.ts           # Base class for persistence
│   └── index.ts                    # Export all core modules
├── adapters/
│   ├── memory.ts                   # In-memory adapter
│   ├── localStorage.ts             # Browser localStorage
│   └── index.ts
└── index.ts                        # Main Sherpa class

tests/
├── events/
│   └── EventEmitter.test.ts
├── steps/
│   └── StepRegistry.test.ts
├── tours/
│   └── TourRegistry.test.ts
├── state/
│   └── StateManager.test.ts
├── navigation/
│   └── Navigator.test.ts
└── sherpa.test.ts                  # Integration tests

packages/                           # Future UI adapters
├── react/
├── vue/
└── react-native/
```

---

## Module Responsibilities

| Module | Responsibility | Est. Lines |
|--------|----------------|------------|
| `EventEmitter` | Typed pub/sub event system | ~80 |
| `StepRegistry` | Store/retrieve step definitions | ~60 |
| `TourRegistry` | Store/retrieve tours, validate step refs | ~80 |
| `StateManager` | Active tour state, completion tracking | ~100 |
| `Navigator` | Resolve next/prev, handle conditional paths | ~80 |
| `StorageEnabled` | Base class for persistence | ~70 |
| `Sherpa` | Main orchestrator class | ~200 |

---

## Implementation Order

### Phase 1: Core Infrastructure
1. `src/core/types.ts` - StorageAdapter
2. `src/core/events/types.ts` - Event types
3. `src/core/events/EventEmitter.ts` - Event emitter
4. `src/core/events/index.ts`
5. `src/adapters/memory.ts`
6. `src/adapters/localStorage.ts`
7. `src/adapters/index.ts`

### Phase 2: Steps & Tours
8. `src/core/steps/types.ts` - Step types, DisplayType, Position
9. `src/core/steps/StepRegistry.ts`
10. `src/core/steps/index.ts`
11. `src/core/tours/types.ts`
12. `src/core/tours/TourRegistry.ts`
13. `src/core/tours/index.ts`

### Phase 3: State & Navigation
14. `src/core/state/types.ts`
15. `src/core/state/StateManager.ts`
16. `src/core/state/index.ts`
17. `src/core/navigation/types.ts`
18. `src/core/navigation/Navigator.ts`
19. `src/core/navigation/index.ts`

### Phase 4: Integration
20. `src/core/StorageEnabled.ts`
21. `src/core/index.ts`
22. `src/index.ts` - Main Sherpa class

### Phase 5: Tests
23. `tests/events/EventEmitter.test.ts`
24. `tests/steps/StepRegistry.test.ts`
25. `tests/tours/TourRegistry.test.ts`
26. `tests/state/StateManager.test.ts`
27. `tests/navigation/Navigator.test.ts`
28. `tests/sherpa.test.ts`

---

## Usage Example

```typescript
import { Sherpa, createMemoryAdapter, DisplayType, Position } from 'sherpa';

// Create instance
const sherpa = new Sherpa({
  storage: createMemoryAdapter(),
});

await sherpa.ready;

// Define steps
sherpa.step('welcome', {
  target: 'header',
  title: 'Welcome to the App!',
  content: 'Let us show you around.',
  display: {
    type: DisplayType.Spotlight,
    position: Position.Bottom,
    backdrop: true,
  },
  next: 'create-button',
});

sherpa.step('create-button', {
  target: 'create-btn',
  title: 'Create Your First Item',
  content: 'Click here to get started.',
  display: {
    type: DisplayType.Tooltip,
    position: Position.Right,
  },
  next: 'sidebar',
});

sherpa.step('sidebar', {
  target: 'sidebar',
  title: 'Your Items Live Here',
  content: 'All your created items appear in the sidebar.',
  display: {
    type: DisplayType.Coachmark,
  },
  next: null, // End of tour
});

// Define tour
sherpa.tour('onboarding', {
  start: 'welcome',
  steps: ['welcome', 'create-button', 'sidebar'],
});

// Listen to events (UI layer handles rendering)
sherpa.on('stepChange', ({ step, index, total }) => {
  // Render tooltip/spotlight at step.target
  // Use step.display config for styling
  console.log(`Step ${index + 1}/${total}: ${step.title}`);
});

sherpa.on('tourComplete', ({ tour }) => {
  console.log(`Completed: ${tour.id}`);
});

// Start the tour
sherpa.start('onboarding');

// Navigation
sherpa.next();
sherpa.prev();
sherpa.skip();
```

---

## Future: UI Adapters

After the core MVP, we'll create UI adapter packages:

### React (`packages/react`)
```tsx
import { SherpaProvider, useStep, Spotlight, Tooltip } from '@sherpa/react';

function App() {
  return (
    <SherpaProvider sherpa={sherpa}>
      <Header data-sherpa="header" />
      <SherpaOverlay />  {/* Renders current step UI */}
    </SherpaProvider>
  );
}
```

### Vue (`packages/vue`)
```vue
<template>
  <Header v-sherpa="'header'" />
  <SherpaOverlay />
</template>
```

### React Native (`packages/react-native`)
```tsx
import { useSherpaTarget, SherpaOverlay } from '@sherpa/react-native';

function Screen() {
  const headerRef = useSherpaTarget('header');
  return (
    <View ref={headerRef}>...</View>
    <SherpaOverlay />
  );
}
```

---

## Related Projects

- **SideQuest** (`/Users/infamousvague/Development/SideQuest`) - Achievement/bounty system with similar architecture

---

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Build
npm run build
```

---

## Current Status

**Project scaffolding complete:**
- [x] Directory structure created
- [x] package.json configured
- [x] tsconfig.json configured
- [x] vitest configured
- [x] Dependencies installed

**Implementation pending:**
- [ ] Phase 1: Core Infrastructure
- [ ] Phase 2: Steps & Tours
- [ ] Phase 3: State & Navigation
- [ ] Phase 4: Integration
- [ ] Phase 5: Tests

---

## Design Decisions Log

1. **Abstract targets** - `target` is a string ID, not a CSS selector, to support web and React Native
2. **Graph-based steps** - Steps define their own `next`, enabling non-linear tours
3. **Tours as scopes** - Tours list which steps are available, allowing step reuse
4. **Display type in core** - Steps declare UI treatment, adapters render it
5. **Conditional navigation** - `next` can be a function for branching logic
6. **Same patterns as SideQuest** - Storage adapters, events, registries for consistency
