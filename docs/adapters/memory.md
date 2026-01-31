# Memory Adapter

In-memory storage adapter for testing or when persistence isn't needed.

## Import

```typescript
import { createMemoryAdapter } from 'sherpa';
```

## Usage

```typescript
import { Sherpa, createMemoryAdapter } from 'sherpa';

const sherpa = new Sherpa({
  storage: createMemoryAdapter(),
});
```

## With Initial Data

Pre-populate state for testing:

```typescript
const adapter = createMemoryAdapter({
  'sherpa-state': JSON.stringify({
    activeTour: null,
    completedTours: ['onboarding'],
    completedSteps: ['welcome', 'search'],
  }),
});

const sherpa = new Sherpa({ storage: adapter });
await sherpa.ready;

// Tour is already completed
console.log(sherpa.hasCompleted('onboarding')); // true
```

## Characteristics

| Property | Value |
|----------|-------|
| Persistence | None (session only) |
| Async | Yes (Promise-based) |
| Environment | Any |

## Implementation

```typescript
function createMemoryAdapter(
  initialData?: Record<string, string>
): StorageAdapter {
  const store = new Map<string, string>(
    initialData ? Object.entries(initialData) : undefined
  );

  return {
    async get(key: string): Promise<string | null> {
      return store.get(key) ?? null;
    },
    async set(key: string, value: string): Promise<void> {
      store.set(key, value);
    },
    async remove(key: string): Promise<void> {
      store.delete(key);
    },
  };
}
```

## Use Cases

- **Testing**: Isolated state per test
- **Demos**: Fresh state each page load
- **Development**: No localStorage pollution
- **Server-side rendering**: Works without browser APIs
