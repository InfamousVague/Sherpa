# AsyncStorage Adapter

React Native AsyncStorage adapter for mobile app persistence.

## Import

```typescript
import { createAsyncStorageAdapter } from 'sherpa';
```

## Usage

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Sherpa, createAsyncStorageAdapter } from 'sherpa';

const sherpa = new Sherpa({
  storage: createAsyncStorageAdapter(AsyncStorage),
});
```

## Requirements

Install the AsyncStorage package in your React Native project:

```bash
npm install @react-native-async-storage/async-storage
```

## Interface

The adapter accepts any object implementing `AsyncStorageLike`:

```typescript
interface AsyncStorageLike {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}
```

## Characteristics

| Property | Value |
|----------|-------|
| Persistence | Permanent |
| Async | Yes |
| Environment | React Native |

## Use Cases

- React Native mobile applications
- Cross-platform apps using React Native
- Mobile onboarding flows
