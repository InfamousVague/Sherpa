# Display Types

Sherpa provides 9 display types for different UI treatments. The core library defines these types; UI adapters (React, Vue, React Native) render the actual components.

## DisplayType Enum

```typescript
import { DisplayType } from 'sherpa';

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

## Display Types

### Spotlight

Dims everything except the target element, with a tooltip alongside.

```typescript
{
  display: {
    type: DisplayType.Spotlight,
    position: Position.Bottom,
    backdrop: true,
  }
}
```

**Best for:** Drawing strong attention to a specific element.

---

### Tooltip

Simple tooltip pointing to the target element.

```typescript
{
  display: {
    type: DisplayType.Tooltip,
    position: Position.Right,
  }
}
```

**Best for:** Quick hints and simple explanations.

---

### Modal

Centered modal overlay, optionally with target highlight behind.

```typescript
{
  display: {
    type: DisplayType.Modal,
    backdrop: true,
    dismissible: true,
  }
}
```

**Best for:** Important information that requires acknowledgment.

---

### Beacon

Pulsing dot/ring on the target that reveals content when clicked.

```typescript
{
  display: {
    type: DisplayType.Beacon,
    pulse: true,
  }
}
```

**Best for:** Non-intrusive hints users can explore at their own pace.

---

### Coachmark

Full-screen overlay with a cutout around the target element.

```typescript
{
  display: {
    type: DisplayType.Coachmark,
    backdrop: true,
    interactive: false,
  }
}
```

**Best for:** Focused attention during onboarding flows.

---

### Popover

Larger tooltip with richer content (images, lists, etc.).

```typescript
{
  display: {
    type: DisplayType.Popover,
    position: Position.Bottom,
  }
}
```

**Best for:** Feature explanations with detailed content.

---

### Hotspot

Persistent clickable indicator on an element.

```typescript
{
  display: {
    type: DisplayType.Hotspot,
    pulse: true,
  }
}
```

**Best for:** Always-visible hints for discoverable features.

---

### Banner

Top or bottom banner, optionally with target highlight.

```typescript
{
  display: {
    type: DisplayType.Banner,
    position: Position.Top,
  }
}
```

**Best for:** Announcements and non-blocking notifications.

---

### Nudge

Subtle dot or badge indicator on the target.

```typescript
{
  display: {
    type: DisplayType.Nudge,
  }
}
```

**Best for:** Minimal attention-drawing for new features.

---

## Display Options

All display types share common configuration options:

```typescript
interface DisplayConfig {
  type: DisplayType;        // Required
  position?: Position;      // Positioning hint
  backdrop?: boolean;       // Dim/blur background
  interactive?: boolean;    // Allow clicking target
  dismissible?: boolean;    // Click outside to dismiss
  pulse?: boolean;          // Animate for attention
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

### Options Reference

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `type` | `DisplayType` | - | Required. The display type to use |
| `position` | `Position` | `Auto` | Position hint for tooltips/popovers |
| `backdrop` | `boolean` | `false` | Whether to dim/blur the background |
| `interactive` | `boolean` | `true` | Whether user can interact with target |
| `dismissible` | `boolean` | `true` | Whether clicking outside dismisses |
| `pulse` | `boolean` | `false` | Whether to animate for attention |

## Choosing a Display Type

| If you want to... | Use |
|-------------------|-----|
| Focus attention strongly | Spotlight, Coachmark |
| Provide quick hints | Tooltip, Nudge |
| Show detailed content | Popover, Modal |
| Be non-intrusive | Beacon, Nudge |
| Make announcements | Banner |
| Indicate new features | Hotspot, Nudge, Beacon |

## Examples

### Onboarding Flow

```typescript
// Step 1: Strong focus
sherpa.step('welcome', {
  target: 'logo',
  title: 'Welcome!',
  display: {
    type: DisplayType.Spotlight,
    backdrop: true,
  },
});

// Step 2: Feature explanation
sherpa.step('search', {
  target: 'search-box',
  title: 'Search',
  content: 'Find anything in seconds.',
  display: {
    type: DisplayType.Tooltip,
    position: Position.Bottom,
  },
});

// Step 3: Important action
sherpa.step('create', {
  target: 'create-button',
  title: 'Create Your First Item',
  display: {
    type: DisplayType.Coachmark,
    interactive: true,
  },
});
```

### Feature Discovery

```typescript
// Non-intrusive hint
sherpa.step('new-feature', {
  target: 'analytics-tab',
  title: 'New: Analytics',
  content: 'Track your performance with our new analytics dashboard.',
  display: {
    type: DisplayType.Beacon,
    pulse: true,
  },
});
```

### Announcements

```typescript
sherpa.step('announcement', {
  target: 'header',
  title: 'New Version Available',
  content: 'Check out the new features in v2.0!',
  display: {
    type: DisplayType.Banner,
    position: Position.Top,
    dismissible: true,
  },
});
```
