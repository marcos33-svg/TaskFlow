# TaskFlow - Task Management Application

## Concept & Vision

TaskFlow is a sleek, productivity-focused task management app that combines project-based task organization with calendar-based scheduling. It feels like a premium digital planner — clean, purposeful, and satisfying to use. The interface emphasizes clarity and momentum, with smooth interactions that make completing tasks feel rewarding.

## Design Language

### Aesthetic Direction
Inspired by modern productivity tools like Linear and Notion — minimal chrome, generous whitespace, subtle depth through shadows, and purposeful color accents.

### Color Palette
- **Primary**: #3B82F6 (Vibrant Blue)
- **Secondary**: #1E293B (Slate Dark)
- **Accent**: #10B981 (Emerald Green for completions)
- **Background**: #F8FAFC (Soft Gray)
- **Surface**: #FFFFFF (White cards)
- **Text Primary**: #0F172A (Near Black)
- **Text Secondary**: #64748B (Muted Gray)
- **Completed/Dark Blue**: #1E40AF (Deep Blue for completed days)
- **Pending**: #FFFFFF (White for pending days)

### Typography
- **Primary Font**: Inter (Google Fonts) — clean, modern, excellent readability
- **Fallback**: -apple-system, BlinkMacSystemFont, sans-serif
- **Headings**: 600-700 weight
- **Body**: 400-500 weight

### Spatial System
- Base unit: 4px
- Card padding: 24px
- Section gaps: 32px
- Border radius: 12px (cards), 8px (buttons/inputs), 6px (small elements)

### Motion Philosophy
- Micro-interactions: 150ms ease-out for hovers
- Panel transitions: 200ms ease-in-out
- Task completion: satisfying scale + color transition (300ms)
- Calendar month transitions: 250ms slide

## Layout & Structure

### Page Structure
1. **Header Bar** (fixed top): App title, navigation tabs (Tasks / Calendar)
2. **Main Content Area**:
   - **Tasks View**: Left sidebar with fields list + Right panel with field tasks
   - **Calendar View**: Full-screen monthly grid with day task overlays

### Responsive Strategy
- Desktop: Full sidebar + main panel layout
- Tablet: Collapsible sidebar
- Mobile: Bottom sheet for field selection, full-width task view

## Features & Interactions

### Field Management
- **Add Field**: Input field + button, creates new field with unique ID
- **Select Field**: Click to highlight and show tasks in main panel
- **Delete Field**: Trash icon with confirmation, removes all contained tasks

### Task Management (within fields)
- **Add Task**: Input at top of field panel, press Enter or click Add
- **Complete Task**: Click checkbox to toggle completion
- **Delete Task**: Hover reveals delete button, click to remove
- **Pending Counter**: Shows count of incomplete tasks per field

### Calendar View
- **Month Navigation**: Previous/Next buttons to navigate months
- **Day Cells**: Grid of days showing date number
- **Add Task to Day**: Click day to open task popup
- **Task Popup**: Shows tasks for that day, add new tasks
- **Completion Styling**: 
  - Days with all tasks complete: Dark blue background (#1E40AF)
  - Days with pending tasks: White background with pending count badge
  - Days with no tasks: White/light gray

### Data Persistence
- All data stored in localStorage
- Auto-save on every change

## Component Inventory

### Field Card
- **Default**: White background, subtle shadow, field name, pending count badge
- **Hover**: Elevated shadow, slight scale (1.02)
- **Selected**: Blue left border, light blue background tint
- **Delete**: Red trash icon on hover

### Task Item
- **Default**: Checkbox, task text, delete button (hidden)
- **Hover**: Delete button visible
- **Completed**: Strikethrough text, green checkmark, muted colors
- **Pending**: Normal text, empty checkbox

### Calendar Day Cell
- **Default (no tasks)**: White/light gray, date number
- **Pending**: White, colored dot or badge with pending count
- **Complete**: Dark blue background, white text, checkmark

### Input Fields
- **Default**: Light border, white background
- **Focus**: Blue border, subtle glow
- **Error**: Red border (for empty submissions)

### Buttons
- **Primary**: Blue background, white text
- **Secondary**: White background, gray border
- **Danger**: Red background for delete confirmations
- **Hover**: Darker shade, slight lift

## Technical Approach

### Framework
- Next.js 14+ with App Router
- TypeScript for type safety
- Tailwind CSS for styling
- React hooks for state management
- localStorage for data persistence

### Data Model
```typescript
interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

interface Field {
  id: string;
  name: string;
  tasks: Task[];
  createdAt: string;
}

interface CalendarTask {
  id: string;
  text: string;
  completed: boolean;
  date: string; // YYYY-MM-DD format
}
```

### State Management
- useState for UI state
- useEffect for localStorage sync
- Custom hooks for data operations
