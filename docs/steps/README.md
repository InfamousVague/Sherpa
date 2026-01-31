# Steps

Steps are the building blocks of Sherpa tours. Each step represents a single guide point that draws attention to a specific element in your UI.

## Step Interface

```typescript
interface Step {
  id: string;                    // Unique identifier
  target: string;                // Abstract target identifier
  title: string;                 // Step title
  content?: string;              // Step description
  display: DisplayConfig;        // UI treatment configuration
  next?: string | null | NextStepResolver;  // Next step logic
  metadata?: Record<string, unknown>;       // Custom data
}
```

## Properties

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `id` | `string` | Yes | Unique identifier for the step |
| `target` | `string` | Yes | Abstract identifier for the target element |
| `title` | `string` | Yes | Display title for the step |
| `content` | `string` | No | Descriptive text for the step |
| `display` | `DisplayConfig` | Yes | UI treatment configuration |
| `next` | `string \| null \| function` | No | Next step ID, null for end, or resolver function |
| `metadata` | `Record<string, unknown>` | No | Custom data for your application |

## Abstract Targets

The `target` property is an **abstract identifier**, not a CSS selector. This keeps Sherpa framework-agnostic.

Your UI layer maps these identifiers to actual elements:

```tsx
// React (web)
<Header data-sherpa="header" />

// React Native
const headerRef = useSherpaTarget('header');
<View ref={headerRef}>...</View>

// Vue
<Header v-sherpa="'header'" />
```

## Registering Steps

### Single Step

```typescript
sherpa.step('welcome', {
  target: 'header',
  title: 'Welcome!',
  content: 'Let us show you around.',
  display: { type: DisplayType.Spotlight },
});
```

### Multiple Steps

```typescript
sherpa.steps([
  {
    id: 'welcome',
    target: 'header',
    title: 'Welcome!',
    display: { type: DisplayType.Spotlight },
  },
  {
    id: 'search',
    target: 'search-box',
    title: 'Search',
    display: { type: DisplayType.Tooltip },
  },
]);
```

## Display Configuration

Each step specifies its UI treatment via the `display` property. See [Display Types](display-types.md) for details.

```typescript
interface DisplayConfig {
  type: DisplayType;        // Required: UI treatment type
  position?: Position;      // Tooltip position hint
  backdrop?: boolean;       // Dim/blur background
  interactive?: boolean;    // Allow clicking target
  dismissible?: boolean;    // Click outside to dismiss
  pulse?: boolean;          // Animate attention
}
```

## Conditional Next Steps

Steps can define conditional navigation using a resolver function:

```typescript
sherpa.step('feature-choice', {
  target: 'feature-panel',
  title: 'Choose Your Path',
  content: 'Select a feature to explore.',
  display: { type: DisplayType.Modal },
  next: (ctx) => {
    if (ctx.isAdmin) return 'admin-features';
    if (ctx.isPremium) return 'premium-features';
    return 'basic-features';
  },
});
```

The resolver receives a `StepContext`:

```typescript
interface StepContext {
  tourId: string | null;      // Current tour ID
  stepId: string;             // Current step ID
  index: number;              // Step index in tour
  total: number;              // Total steps in tour
  completedSteps: string[];   // Completed step IDs
  [key: string]: unknown;     // Custom context data
}
```

Set custom context with `setContext()`:

```typescript
sherpa.setContext({ isAdmin: true, isPremium: false });
```

## Retrieving Steps

```typescript
// Get a single step
const step = sherpa.getStep('welcome');

// Get current step
const current = sherpa.getCurrentStep();
```

## Display Types

Sherpa supports 9 display types:

| Type | Description |
|------|-------------|
| `Spotlight` | Dims everything except target |
| `Tooltip` | Simple tooltip pointing to target |
| `Modal` | Centered modal overlay |
| `Beacon` | Pulsing indicator until clicked |
| `Coachmark` | Full-screen with cutout |
| `Popover` | Rich content popover |
| `Hotspot` | Persistent clickable indicator |
| `Banner` | Top/bottom banner |
| `Nudge` | Subtle dot/badge |

See [Display Types](display-types.md) for detailed documentation on each type.
