# Sherpa MVP Implementation Plan

## Overview

Sherpa is a framework-agnostic guided tour and tutorial library. The core handles state, navigation, and events while UI adapters (React, Vue, React Native) handle rendering.

---

## Architecture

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
```

---

## Core Types

### Display Types (src/core/steps/types.ts)

```typescript
enum DisplayType {
  Spotlight = 'spotlight',     // Dims everything except target
  Tooltip = 'tooltip',         // Simple tooltip pointing to target
  Modal = 'modal',             // Centered modal overlay
  Beacon = 'beacon',           // Pulsing dot until clicked
  Coachmark = 'coachmark',     // Full-screen with cutout
  Popover = 'popover',         // Rich content popover
  Hotspot = 'hotspot',         // Persistent clickable indicator
  Banner = 'banner',           // Top/bottom banner
  Nudge = 'nudge',             // Subtle dot/badge indicator
}

enum Position {
  Top = 'top',
  Bottom = 'bottom',
  Left = 'left',
  Right = 'right',
  Auto = 'auto',
}

interface DisplayConfig {
  type: DisplayType;
  position?: Position;
  backdrop?: boolean;          // Dim/blur background
  interactive?: boolean;       // Can click through to target
  dismissible?: boolean;       // Click away to dismiss
  pulse?: boolean;             // Animate attention
}
```

### Step Definition (src/core/steps/types.ts)

```typescript
interface Step {
  id: string;
  target: string;              // Abstract identifier
  title: string;
  content?: string;
  display: DisplayConfig;
  next?: string | null | ((ctx: NavigationContext) => string | null);
  metadata?: Record<string, unknown>;
}
```

### Tour Definition (src/core/tours/types.ts)

```typescript
interface Tour {
  id: string;
  start: string;               // Starting step ID
  steps: string[];             // Step IDs included in this tour
  metadata?: Record<string, unknown>;
}
```

### State Types (src/core/state/types.ts)

```typescript
interface ActiveTour {
  tourId: string;
  stepId: string;
  stepIndex: number;           // Position within tour's steps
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
  dismissed: boolean;          // User dismissed current tour
}
```

### Events (src/core/events/types.ts)

```typescript
interface TourStartPayload {
  tour: Tour;
  step: Step;
}

interface StepChangePayload {
  tour: Tour | null;           // null if showing ad-hoc step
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

---

## Module Breakdown

### 1. StorageAdapter (src/core/types.ts)
- Same interface as SideQuest
- `get(key): Promise<string | null>`
- `set(key, value): Promise<void>`
- `remove(key): Promise<void>`

### 2. EventEmitter (src/core/events/EventEmitter.ts)
- Generic typed event emitter
- `on(event, listener): Unsubscribe`
- `once(event, listener): Unsubscribe`
- `off(event, listener): boolean`
- `emit(event, payload): void`
- `removeAllListeners(event?): void`

### 3. StepRegistry (src/core/steps/StepRegistry.ts)
- Store step definitions
- `register(step: Step): void`
- `registerAll(steps: Step[]): void`
- `get(id: string): Step | undefined`
- `has(id: string): boolean`
- `getAll(): Step[]`
- `unregister(id: string): boolean`

### 4. TourRegistry (src/core/tours/TourRegistry.ts)
- Store tour definitions
- `register(tour: Tour): void`
- `registerAll(tours: Tour[]): void`
- `get(id: string): Tour | undefined`
- `has(id: string): boolean`
- `getAll(): Tour[]`
- `unregister(id: string): boolean`
- `validate(tour: Tour): string[]` - Check all step IDs exist

### 5. StateManager (src/core/state/StateManager.ts)
- Manage current state
- `getState(): SherpaState`
- `setActiveTour(tourId, stepId): void`
- `clearActiveTour(): void`
- `markTourComplete(tourId, skipped?): void`
- `markStepComplete(stepId, skipped?): void`
- `isStepComplete(stepId): boolean`
- `isTourComplete(tourId): boolean`
- `reset(): void`

### 6. Navigator (src/core/navigation/Navigator.ts)
- Handle tour navigation logic
- `resolveNext(step, context): string | null`
- `getStepIndex(tour, stepId): number`
- `getNextStep(tour, currentStepId): string | null`
- `getPrevStep(tour, currentStepId): string | null`
- `canGoNext(tour, currentStepId): boolean`
- `canGoPrev(tour, currentStepId): boolean`

### 7. StorageEnabled (src/core/StorageEnabled.ts)
- Base class for persistence (same pattern as SideQuest)
- Handles load/save/ready promise

### 8. Sherpa (src/index.ts)
Main class orchestrating everything:

```typescript
class Sherpa extends StorageEnabled {
  // Registration
  step(id: string, config: Omit<Step, 'id'>): void
  tour(id: string, config: Omit<Tour, 'id'>): void

  // Queries
  getStep(id: string): Step | undefined
  getTour(id: string): Tour | undefined
  getCurrentStep(): Step | null
  getCurrentTour(): Tour | null
  isActive(): boolean
  hasCompleted(tourId: string): boolean

  // Navigation
  start(tourId: string): void
  show(stepId: string): void          // Ad-hoc single step
  next(): void
  prev(): void
  goTo(stepId: string): void
  skip(): void
  dismiss(): void
  complete(): void

  // Events
  on(event, listener): Unsubscribe
  once(event, listener): Unsubscribe
  off(event, listener): boolean

  // State
  reset(): Promise<void>
}
```

---

## Implementation Order

### Phase 1: Core Infrastructure
1. `src/core/types.ts` - StorageAdapter
2. `src/core/events/types.ts` - Event types
3. `src/core/events/EventEmitter.ts` - Event emitter
4. `src/core/events/index.ts` - Exports
5. `src/adapters/memory.ts` - Memory adapter
6. `src/adapters/localStorage.ts` - localStorage adapter
7. `src/adapters/index.ts` - Exports

### Phase 2: Steps & Tours
8. `src/core/steps/types.ts` - Step types, DisplayType, etc.
9. `src/core/steps/StepRegistry.ts` - Step registry
10. `src/core/steps/index.ts` - Exports
11. `src/core/tours/types.ts` - Tour types
12. `src/core/tours/TourRegistry.ts` - Tour registry
13. `src/core/tours/index.ts` - Exports

### Phase 3: State & Navigation
14. `src/core/state/types.ts` - State types
15. `src/core/state/StateManager.ts` - State management
16. `src/core/state/index.ts` - Exports
17. `src/core/navigation/types.ts` - Navigation context
18. `src/core/navigation/Navigator.ts` - Navigation logic
19. `src/core/navigation/index.ts` - Exports

### Phase 4: Integration
20. `src/core/StorageEnabled.ts` - Persistence base class
21. `src/core/index.ts` - Core exports
22. `src/index.ts` - Main Sherpa class

### Phase 5: Tests
23. `tests/events/EventEmitter.test.ts`
24. `tests/steps/StepRegistry.test.ts`
25. `tests/tours/TourRegistry.test.ts`
26. `tests/state/StateManager.test.ts`
27. `tests/navigation/Navigator.test.ts`
28. `tests/sherpa.test.ts` - Integration tests

---

## File Size Guidelines

Each file should be focused and under 200 lines where possible:

| File | Estimated Lines |
|------|-----------------|
| EventEmitter.ts | ~80 |
| StepRegistry.ts | ~60 |
| TourRegistry.ts | ~80 |
| StateManager.ts | ~100 |
| Navigator.ts | ~80 |
| StorageEnabled.ts | ~70 |
| Sherpa (index.ts) | ~200 |

---

## Test Coverage Goals

- EventEmitter: on, once, off, emit, removeAllListeners
- StepRegistry: register, get, has, unregister, duplicates
- TourRegistry: register, get, validate step references
- StateManager: active tour, completions, persistence
- Navigator: next/prev resolution, conditional next, bounds
- Sherpa: full integration tests for all public methods

---

## Future Phases (Post-MVP)

1. **UI Adapters**
   - `packages/react/` - React components + hooks
   - `packages/vue/` - Vue components + composables
   - `packages/react-native/` - React Native components

2. **Advanced Features**
   - Step prerequisites (require other steps complete)
   - Timed auto-advance
   - Analytics hooks
   - A/B testing for tours
   - Localization support
