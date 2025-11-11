# Toast and Dialog System

This document explains the custom toast notification and dialog confirmation system implemented in the React Flow Playground.

## Components

### Toast Component (`src/components/ui/Toast.tsx`)

A notification system that displays temporary messages in the top-right corner of the screen.

**Features:**
- 4 types: `success`, `error`, `info`, `warning`
- Auto-dismisses after 3 seconds
- Slide-in animation
- Manual dismiss option
- Color-coded with icons

**Usage:**
```typescript
import { useToast } from '../components/ui/Toast';

const MyComponent = () => {
  const { showToast } = useToast();
  
  const handleAction = () => {
    showToast('Action completed!', 'success');
  };
};
```

**Toast Types:**
- `success` - Green background, checkmark icon
- `error` - Red background, alert circle icon
- `warning` - Yellow background, warning triangle icon
- `info` - Blue background, info icon (default)

### Dialog Component (`src/components/ui/Dialog.tsx`)

A modal confirmation dialog that replaces browser's `window.confirm()`.

**Features:**
- Backdrop overlay
- Customizable title and message
- Confirm/cancel buttons
- Danger or primary variants
- Keyboard-friendly (ESC to close)

**Usage:**
```typescript
import { Dialog } from '../components/ui/Dialog';

const [showDialog, setShowDialog] = useState(false);

<Dialog
  isOpen={showDialog}
  onClose={() => setShowDialog(false)}
  onConfirm={handleConfirm}
  title="Delete Node"
  message="Are you sure you want to delete this node?"
  confirmText="Delete"
  cancelText="Cancel"
  variant="danger"
/>
```

## Implementation Locations

### Where System Alerts Were Replaced

1. **Sidebar.tsx** - Clear Flow confirmation
   - Before: `window.confirm('Are you sure...')`
   - After: Custom `Dialog` component

2. **NodeInspector.tsx** - Delete Node confirmation
   - Before: `window.confirm('Are you sure...')`
   - After: Custom `Dialog` component

### Toast Notifications Added

1. **Sidebar.tsx**
   - Node added successfully
   - Flow cleared successfully
   - View mode switched

2. **NodeInspector.tsx**
   - Node deleted successfully

3. **FlowCanvas.tsx**
   - Nodes connected successfully
   - Node added via right-click

## Setup

The `ToastProvider` is wrapped around the entire app in `App.tsx`:

```typescript
function App() {
  return (
    <ToastProvider>
      <FlowProvider>
        <AppContent />
      </FlowProvider>
    </ToastProvider>
  );
}
```

## Styling

Toast animations are defined in `src/index.css`:
- Slide-in animation from right
- 300ms duration with ease-out timing

## Benefits Over System Alerts

1. **Better UX**: Consistent styling with the app
2. **Non-blocking**: Toasts don't interrupt user flow
3. **Customizable**: Full control over appearance and behavior
4. **Accessible**: Proper color contrast and icons
5. **Modern**: Smooth animations and transitions
6. **Brand consistency**: Matches the app's design system

