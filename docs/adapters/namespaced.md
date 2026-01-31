# Namespaced Adapter

Wrapper adapter that prefixes all keys with a namespace for isolation.

## Import

```typescript
import { createNamespacedAdapter } from 'sherpa';
```

## Usage

```typescript
import { Sherpa, localStorageAdapter, createNamespacedAdapter } from 'sherpa';

const userId = 'user-123';

const sherpa = new Sherpa({
  storage: createNamespacedAdapter({
    adapter: localStorageAdapter,
    namespace: userId,
  }),
});

// Keys stored as 'user-123:sherpa-state'
```

## Options

```typescript
interface NamespacedAdapterOptions {
  adapter: StorageAdapter;  // Base adapter to wrap
  namespace: string;        // Prefix for all keys
  separator?: string;       // Separator (default: ':')
}
```

## Multiple Profiles

```typescript
function createProfileStorage(profileName: string) {
  return createNamespacedAdapter({
    adapter: localStorageAdapter,
    namespace: `profile:${profileName}`,
    separator: '/',
  });
}

const profile1 = new Sherpa({ storage: createProfileStorage('slot1') });
const profile2 = new Sherpa({ storage: createProfileStorage('slot2') });
```

## Use Cases

- Multi-user applications (namespace by user ID)
- Multi-tenant systems (namespace by tenant)
- Multiple save slots or profiles
- Isolating test data from production
- Feature flags by environment
