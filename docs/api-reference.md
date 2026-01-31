# API Reference

Complete API documentation for Sherpa.

## Sherpa Class

### Constructor

```typescript
import { Sherpa, createMemoryAdapter } from 'sherpa';

const sherpa = new Sherpa({
  storage: StorageAdapter,
});
```

#### Options

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `storage` | `StorageAdapter` | Yes | Storage adapter for persistence |

### Properties

#### ready

```typescript
ready: Promise<void>
```

Promise that resolves when state is loaded. Always await before using.

```typescript
await sherpa.ready;
```

---

## Registration Methods

### step(id, input)

Registers a single step.

```typescript
sherpa.step(id: string, input: StepInput): void
```

**Parameters:**
- `id` - Unique step identifier
- `input` - Step configuration (without id)

```typescript
sherpa.step('welcome', {
  target: 'header',
  title: 'Welcome!',
  content: 'Let us show you around.',
  display: { type: DisplayType.Spotlight },
});
```

### steps(steps)

Registers multiple steps.

```typescript
sherpa.steps(steps: Step[]): void
```

```typescript
sherpa.steps([
  { id: 'step1', target: 'btn1', title: 'First', display: { type: DisplayType.Tooltip } },
  { id: 'step2', target: 'btn2', title: 'Second', display: { type: DisplayType.Tooltip } },
]);
```

### tour(id, input)

Registers a single tour.

```typescript
sherpa.tour(id: string, input: TourInput): void
```

```typescript
sherpa.tour('onboarding', {
  start: 'welcome',
  steps: ['welcome', 'search', 'profile'],
});
```

### tours(tours)

Registers multiple tours.

```typescript
sherpa.tours(tours: Tour[]): void
```

---

## Query Methods

### getStep(id)

Gets a step by ID.

```typescript
sherpa.getStep(id: string): Step | undefined
```

### getTour(id)

Gets a tour by ID.

```typescript
sherpa.getTour(id: string): Tour | undefined
```

### getCurrentStep()

Gets the currently active step.

```typescript
sherpa.getCurrentStep(): Step | null
```

### getCurrentTour()

Gets the currently active tour.

```typescript
sherpa.getCurrentTour(): Tour | null
```

### isActive()

Checks if a tour is currently active.

```typescript
sherpa.isActive(): boolean
```

### hasCompleted(tourId)

Checks if a tour has been completed.

```typescript
sherpa.hasCompleted(tourId: string): boolean
```

### getProgress()

Gets current progress in the active tour.

```typescript
sherpa.getProgress(): { index: number; total: number } | null
```

---

## Navigation Methods

### start(tourId)

Starts a registered tour.

```typescript
sherpa.start(tourId: string): Promise<void>
```

**Emits:** `tourStart`, `stepChange`

### show(stepId)

Shows a single step without a tour.

```typescript
sherpa.show(stepId: string): Promise<void>
```

**Emits:** `stepChange`

### next()

Advances to the next step.

```typescript
sherpa.next(): Promise<void>
```

**Emits:** `stepChange` or `tourComplete`

### prev()

Goes back to the previous step.

```typescript
sherpa.prev(): Promise<void>
```

**Emits:** `stepChange`

### goTo(stepId)

Jumps to a specific step within the current tour.

```typescript
sherpa.goTo(stepId: string): Promise<void>
```

**Emits:** `stepChange`
**Throws:** If step not in current tour

### skip()

Skips the current tour.

```typescript
sherpa.skip(): Promise<void>
```

**Emits:** `tourSkip`

### dismiss()

Dismisses the current step/tour.

```typescript
sherpa.dismiss(): Promise<void>
```

**Emits:** `dismiss`

### complete()

Completes the current tour.

```typescript
sherpa.complete(): Promise<void>
```

**Emits:** `tourComplete`

---

## Context Methods

### setContext(data)

Sets custom context data for step resolvers.

```typescript
sherpa.setContext(data: Record<string, unknown>): void
```

```typescript
sherpa.setContext({ isAdmin: true, subscription: 'premium' });
```

### clearContext()

Clears all custom context data.

```typescript
sherpa.clearContext(): void
```

---

## Event Methods

### on(event, listener)

Subscribes to an event.

```typescript
sherpa.on<K extends SherpaEventName>(
  event: K,
  listener: EventListener<SherpaEventMap[K]>
): Unsubscribe
```

```typescript
const unsubscribe = sherpa.on('stepChange', (payload) => {
  console.log(payload.step.title);
});
```

### once(event, listener)

Subscribes to an event once.

```typescript
sherpa.once<K extends SherpaEventName>(
  event: K,
  listener: EventListener<SherpaEventMap[K]>
): Unsubscribe
```

### off(event, listener)

Removes an event listener.

```typescript
sherpa.off<K extends SherpaEventName>(
  event: K,
  listener: EventListener<SherpaEventMap[K]>
): boolean
```

---

## State Methods

### reset()

Resets all persisted state.

```typescript
sherpa.reset(): Promise<void>
```

### validate()

Validates all registered tours.

```typescript
sherpa.validate(): { valid: boolean; errors: string[] }
```

---

## Types

### Step

```typescript
interface Step {
  id: string;
  target: string;
  title: string;
  content?: string;
  display: DisplayConfig;
  next?: string | null | NextStepResolver;
  metadata?: Record<string, unknown>;
}
```

### StepInput

```typescript
type StepInput = Omit<Step, 'id'>;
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

### TourInput

```typescript
type TourInput = Omit<Tour, 'id'>;
```

### DisplayConfig

```typescript
interface DisplayConfig {
  type: DisplayType;
  position?: Position;
  backdrop?: boolean;
  interactive?: boolean;
  dismissible?: boolean;
  pulse?: boolean;
}
```

### DisplayType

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
```

### Position

```typescript
enum Position {
  Top = 'top',
  Bottom = 'bottom',
  Left = 'left',
  Right = 'right',
  Auto = 'auto',
}
```

### StepContext

```typescript
interface StepContext {
  tourId: string | null;
  stepId: string;
  index: number;
  total: number;
  completedSteps: string[];
  [key: string]: unknown;
}
```

### NextStepResolver

```typescript
type NextStepResolver = (ctx: StepContext) => string | null;
```

### StorageAdapter

```typescript
interface StorageAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}
```

---

## Events

### SherpaEventMap

```typescript
interface SherpaEventMap {
  tourStart: TourStartPayload;
  stepChange: StepChangePayload;
  tourComplete: TourCompletePayload;
  tourSkip: TourSkipPayload;
  dismiss: DismissPayload;
}
```

### TourStartPayload

```typescript
interface TourStartPayload {
  tour: Tour;
  step: Step;
}
```

### StepChangePayload

```typescript
interface StepChangePayload {
  tour: Tour | null;
  step: Step;
  index: number;
  total: number;
  direction: NavigationDirection;
}
```

### TourCompletePayload

```typescript
interface TourCompletePayload {
  tour: Tour;
  totalSteps: number;
}
```

### TourSkipPayload

```typescript
interface TourSkipPayload {
  tour: Tour;
  step: Step;
  stepsRemaining: number;
}
```

### DismissPayload

```typescript
interface DismissPayload {
  tour: Tour | null;
  step: Step;
}
```

### NavigationDirection

```typescript
type NavigationDirection = 'next' | 'prev' | 'jump';
```

---

## Adapters

### createMemoryAdapter

```typescript
function createMemoryAdapter(
  initialData?: Record<string, string>
): StorageAdapter
```

### createLocalStorageAdapter

```typescript
function createLocalStorageAdapter(): StorageAdapter
```

### localStorageAdapter

```typescript
const localStorageAdapter: StorageAdapter
```

Pre-created singleton, SSR-safe.

### createIndexedDBAdapter

```typescript
function createIndexedDBAdapter(options?: IndexedDBAdapterOptions): StorageAdapter

interface IndexedDBAdapterOptions {
  dbName?: string;    // default: 'sherpa'
  storeName?: string; // default: 'state'
  version?: number;   // default: 1
}
```

### createAsyncStorageAdapter

```typescript
function createAsyncStorageAdapter(asyncStorage: AsyncStorageLike): StorageAdapter

interface AsyncStorageLike {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}
```

### createRedisAdapter

```typescript
function createRedisAdapter(options: RedisAdapterOptions): StorageAdapter

interface RedisAdapterOptions {
  client: RedisLike;
  prefix?: string;  // default: 'sherpa:'
  ttl?: number;     // optional TTL in seconds
}

interface RedisLike {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<unknown>;
  del(key: string): Promise<unknown>;
}
```

### createNamespacedAdapter

```typescript
function createNamespacedAdapter(options: NamespacedAdapterOptions): StorageAdapter

interface NamespacedAdapterOptions {
  adapter: StorageAdapter;
  namespace: string;
  separator?: string; // default: ':'
}
```

### createCachedAdapter

```typescript
function createCachedAdapter(options: CachedAdapterOptions): StorageAdapter

interface CachedAdapterOptions {
  adapter: StorageAdapter;
  ttl?: number;     // cache TTL in milliseconds
  maxSize?: number; // max cache entries (default: Infinity)
}
```

### createManagedCachedAdapter

```typescript
function createManagedCachedAdapter(options: CachedAdapterOptions): CachedStorageAdapter

interface CachedStorageAdapter extends StorageAdapter {
  clearCache(): void;
  cacheSize(): number;
  invalidate(key: string): void;
}
```

### createEncryptedAdapter

```typescript
function createEncryptedAdapter(options: EncryptedAdapterOptions): StorageAdapter

interface EncryptedAdapterOptions {
  adapter: StorageAdapter;
  encryption: EncryptionProvider;
  encryptKeys?: boolean; // default: false
}

interface EncryptionProvider {
  encrypt(plaintext: string): Promise<string> | string;
  decrypt(ciphertext: string): Promise<string> | string;
}
```

### createBase64Provider

```typescript
function createBase64Provider(): EncryptionProvider
```

Base64 encoding provider for testing (NOT secure encryption).
