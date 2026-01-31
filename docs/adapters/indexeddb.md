# IndexedDB Adapter

Browser IndexedDB adapter for persistent tour state with no practical storage limits.

## Import

```typescript
import { createIndexedDBAdapter } from 'sherpa';
```

## Usage

```typescript
import { Sherpa, createIndexedDBAdapter } from 'sherpa';

const sherpa = new Sherpa({
  storage: createIndexedDBAdapter({
    dbName: 'my-app',
    storeName: 'tours',
  }),
});
```

## Options

```typescript
interface IndexedDBAdapterOptions {
  dbName?: string;    // Database name (default: 'sherpa')
  storeName?: string; // Object store name (default: 'state')
  version?: number;   // Schema version (default: 1)
}
```

## Characteristics

| Property | Value |
|----------|-------|
| Persistence | Permanent |
| Async | Yes |
| Environment | Browser only |
| Storage limit | No practical limit |

## Advantages Over localStorage

- No practical storage limit (localStorage is ~5-10MB)
- Better performance for large datasets
- Asynchronous by design
- Supports structured data natively

## Use Cases

- Web applications with large tour state
- Applications storing extensive tour history
- When localStorage limits are a concern
