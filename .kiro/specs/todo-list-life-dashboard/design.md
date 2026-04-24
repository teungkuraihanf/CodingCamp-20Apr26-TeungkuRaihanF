# Design Document: Personal Dashboard

## Overview

The Personal Dashboard to-do list is a single-page web application built with vanilla HTML, CSS, and JavaScript that provides productivity tools in a clean, customizable interface. The application architecture follows a modular component-based approach where each feature (greeting display, timers, to-do list, quick links, theme switcher) is encapsulated in its own module with clear responsibilities.

The application runs entirely client-side with no backend dependencies, using the browser's Local Storage API for data persistence. All state management and UI updates are handled through vanilla JavaScript DOM manipulation, ensuring lightweight performance and broad browser compatibility.

### Key Design Principles

1. **Separation of Concerns**: Each feature module handles its own state, UI rendering, and Local Storage operations
2. **Event-Driven Architecture**: User interactions trigger events that update state and re-render affected UI components
3. **Persistence Layer**: A consistent pattern for saving/loading data from Local Storage across all features
4. **Progressive Enhancement**: Core functionality works without JavaScript, with enhanced features layered on top

## Architecture

### Application Structure

```
personal-dashboard/
├── index.html          # Main HTML structure
├── css/
│   └── styles.css      # Single stylesheet for all styling
└── js/
    └── app.js          # Single JavaScript file containing all modules
```

### Module Organization

The `app.js` file is organized into the following modules:

1. **GreetingModule**: Manages time/date display and time-based greetings
2. **TimerModule**: Provides timer functionality (shared by focus and break timers)
3. **TodoModule**: Handles to-do list CRUD operations
4. **QuickLinksModule**: Manages quick link creation and navigation
5. **ThemeModule**: Controls theme switching and persistence
6. **StorageModule**: Provides abstraction layer for Local Storage operations
7. **AppController**: Initializes all modules and coordinates inter-module communication

### Data Flow

```mermaid
graph TD
    A[User Interaction] --> B[Event Handler]
    B --> C[Module State Update]
    C --> D[UI Re-render]
    C --> E[Storage Module]
    E --> F[Local Storage]
    G[Page Load] --> H[Storage Module]
    H --> I[Module Initialization]
    I --> J[Initial UI Render]
```

## Components and Interfaces

### 1. GreetingModule

**Responsibilities:**
- Display current time in 12-hour format with AM/PM
- Display current date with day of week
- Show time-appropriate greeting message
- Update display every second

**Interface:**
```javascript
GreetingModule {
  init(): void
  updateDisplay(): void
  getGreeting(hour: number): string
  formatTime(date: Date): string
  formatDate(date: Date): string
}
```

**Key Functions:**
- `getGreeting(hour)`: Pure function that returns greeting based on hour (5-11: Morning, 12-16: Afternoon, 17-20: Evening, 21-4: Night)
- `formatTime(date)`: Converts Date to "HH:MM:SS AM/PM" format
- `formatDate(date)`: Converts Date to "Day, Month Date" format

### 2. TimerModule

**Responsibilities:**
- Manage countdown timer state (running, paused, stopped)
- Update display every second while running
- Handle start, stop, reset controls
- Show completion notification when timer reaches zero

**Interface:**
```javascript
TimerModule {
  constructor(containerId: string, duration: number)
  start(): void
  stop(): void
  reset(): void
  tick(): void
  formatTime(seconds: number): string
  showNotification(): void
}
```

**State:**
- `duration`: Initial timer duration in seconds
- `remaining`: Current remaining time in seconds
- `isRunning`: Boolean indicating if timer is active
- `intervalId`: Reference to setInterval for cleanup

**Key Functions:**
- `formatTime(seconds)`: Converts seconds to "MM:SS" format
- `tick()`: Decrements remaining time and updates display

### 3. TodoModule

**Responsibilities:**
- Add new tasks to the list
- Prevent duplicate tasks
- Edit existing task text
- Mark tasks as complete/incomplete
- Delete tasks
- Persist tasks to Local Storage
- Restore tasks on page load

**Interface:**
```javascript
TodoModule {
  init(): void
  addTask(text: string): boolean
  editTask(id: string, newText: string): void
  toggleComplete(id: string): void
  deleteTask(id: string): void
  renderTasks(): void
  saveTasks(): void
  loadTasks(): void
  isDuplicate(text: string): boolean
}
```

**Data Model:**
```javascript
Task {
  id: string          // Unique identifier (timestamp-based)
  text: string        // Task description
  completed: boolean  // Completion status
  createdAt: number   // Timestamp for ordering
}
```

**Key Functions:**
- `isDuplicate(text)`: Checks if task text exactly matches existing task
- `addTask(text)`: Returns false if duplicate, true if added successfully

### 4. QuickLinksModule

**Responsibilities:**
- Add new quick links with name and URL
- Open links in new tabs
- Delete existing links
- Persist links to Local Storage
- Restore links on page load

**Interface:**
```javascript
QuickLinksModule {
  init(): void
  addLink(name: string, url: string): void
  deleteLink(id: string): void
  openLink(url: string): void
  renderLinks(): void
  saveLinks(): void
  loadLinks(): void
}
```

**Data Model:**
```javascript
QuickLink {
  id: string      // Unique identifier
  name: string    // Display name
  url: string     // Target URL
  createdAt: number  // Timestamp for ordering
}
```

### 5. ThemeModule

**Responsibilities:**
- Toggle between light and dark themes
- Apply theme-specific CSS classes
- Persist theme preference
- Restore theme on page load

**Interface:**
```javascript
ThemeModule {
  init(): void
  toggle(): void
  apply(theme: string): void
  saveTheme(): void
  loadTheme(): string
}
```

**State:**
- `currentTheme`: "light" | "dark"

### 6. StorageModule

**Responsibilities:**
- Provide consistent interface for Local Storage operations
- Handle serialization/deserialization
- Manage storage keys
- Handle storage errors gracefully

**Interface:**
```javascript
StorageModule {
  save(key: string, data: any): boolean
  load(key: string): any | null
  remove(key: string): void
  clear(): void
}
```

**Storage Keys:**
- `dashboard_tasks`: Array of Task objects
- `dashboard_links`: Array of QuickLink objects
- `dashboard_theme`: String ("light" or "dark")

## Data Models

### Task Object
```javascript
{
  id: string,           // UUID or timestamp-based ID
  text: string,         // Task description (non-empty)
  completed: boolean,   // Completion status
  createdAt: number     // Unix timestamp for ordering
}
```

### QuickLink Object
```javascript
{
  id: string,           // UUID or timestamp-based ID
  name: string,         // Display name for the link
  url: string,          // Full URL including protocol
  createdAt: number     // Unix timestamp for ordering
}
```

### Theme State
```javascript
{
  current: "light" | "dark"
}
```

### Timer State
```javascript
{
  duration: number,     // Initial duration in seconds
  remaining: number,    // Current remaining time in seconds
  isRunning: boolean,   // Whether timer is active
  intervalId: number | null  // setInterval reference
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Time Format Validity

*For any* Date object, the formatted time string SHALL match the 12-hour format pattern "HH:MM:SS AM/PM" where HH is 01-12, MM and SS are 00-59, and the period is either AM or PM.

**Validates: Requirements 1.1**

### Property 2: Date Format Completeness

*For any* Date object, the formatted date string SHALL contain the day of week name, month name, and numeric day of month.

**Validates: Requirements 1.2**

### Property 3: Greeting Time Range Correctness

*For any* hour value (0-23), the greeting function SHALL return:
- "Good Morning" for hours 5-11
- "Good Afternoon" for hours 12-16
- "Good Evening" for hours 17-20
- "Good Night" for hours 21-23 and 0-4

**Validates: Requirements 1.4, 1.5, 1.6, 1.7**

### Property 4: Timer Display Format Validity

*For any* non-negative integer representing seconds, the timer format function SHALL return a string matching the pattern "MM:SS" where MM is 00-99 and SS is 00-59.

**Validates: Requirements 2.6, 3.6**

### Property 5: Duplicate Task Detection

*For any* task list and any task text, the duplicate detection function SHALL return true if and only if the task text exactly matches (case-sensitive) the text of an existing task in the list.

**Validates: Requirements 4.2**

### Property 6: Task Serialization Round-Trip

*For any* valid array of Task objects, serializing to JSON and then deserializing SHALL produce an equivalent array with the same tasks in the same order with identical properties.

**Validates: Requirements 4.6**

### Property 7: Task Ordering Preservation

*For any* sequence of task additions, the rendered task list SHALL display tasks in chronological order based on their createdAt timestamps, with earlier tasks appearing before later tasks.

**Validates: Requirements 4.8**

### Property 8: Quick Links Serialization Round-Trip

*For any* valid array of QuickLink objects, serializing to JSON and then deserializing SHALL produce an equivalent array with the same links in the same order with identical properties.

**Validates: Requirements 5.3**

### Property 9: Quick Links Ordering Preservation

*For any* sequence of quick link additions, the rendered link buttons SHALL appear in chronological order based on their createdAt timestamps, with earlier links appearing before later links.

**Validates: Requirements 5.6**

### Property 10: Theme Toggle Idempotence

*For any* theme state (light or dark), toggling the theme twice SHALL return to the original theme state.

**Validates: Requirements 6.2**


## Error Handling

### Local Storage Errors

**Scenario**: Local Storage is unavailable or quota exceeded

**Handling Strategy**:
- Wrap all Local Storage operations in try-catch blocks
- Gracefully degrade to in-memory storage if Local Storage fails
- Display user-friendly warning message when persistence is unavailable
- Continue application functionality without persistence

**Implementation**:
```javascript
StorageModule.save(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (e) {
    console.warn('Local Storage unavailable:', e);
    this.showStorageWarning();
    return false;
  }
}
```

### Invalid User Input

**Scenario**: User submits empty or invalid data

**Handling Strategy**:
- Validate input before processing
- Provide immediate visual feedback for invalid input
- Prevent submission of invalid data
- Display clear error messages

**Examples**:
- Empty task text: Show "Task cannot be empty" message
- Duplicate task: Show "Task already exists" message
- Invalid URL format: Show "Please enter a valid URL" message
- Empty quick link name: Show "Link name is required" message

### Timer Edge Cases

**Scenario**: Timer reaches zero or negative values

**Handling Strategy**:
- Clamp timer values to minimum of 0
- Stop timer automatically when reaching zero
- Clear interval to prevent memory leaks
- Display completion notification

**Implementation**:
```javascript
tick() {
  this.remaining = Math.max(0, this.remaining - 1);
  if (this.remaining === 0) {
    this.stop();
    this.showNotification();
  }
  this.updateDisplay();
}
```

### Data Corruption

**Scenario**: Corrupted data in Local Storage

**Handling Strategy**:
- Validate data structure when loading from storage
- Use default values if data is invalid
- Clear corrupted data and start fresh
- Log errors for debugging

**Implementation**:
```javascript
loadTasks() {
  try {
    const data = StorageModule.load('dashboard_tasks');
    if (Array.isArray(data) && this.validateTaskStructure(data)) {
      return data;
    }
    return [];
  } catch (e) {
    console.error('Failed to load tasks:', e);
    return [];
  }
}
```

### Browser Compatibility Issues

**Scenario**: Feature not supported in user's browser

**Handling Strategy**:
- Feature detection before using browser APIs
- Provide fallbacks for unsupported features
- Display compatibility warnings when necessary

**Examples**:
- Check for Local Storage support: `if (typeof Storage !== 'undefined')`
- Check for Notification API: `if ('Notification' in window)`

## Testing Strategy

### Overview

The testing strategy employs a dual approach combining property-based testing for pure logic functions with example-based unit tests for UI interactions and integration tests for browser APIs and persistence.

### Property-Based Testing

**Library**: [fast-check](https://github.com/dubzzz/fast-check) for JavaScript

**Configuration**:
- Minimum 100 iterations per property test
- Each test tagged with comment referencing design property
- Tag format: `// Feature: personal-dashboard, Property {number}: {property_text}`

**Properties to Test**:

1. **Time Formatting** (Property 1)
   - Generate: Random Date objects
   - Verify: Output matches /^\d{2}:\d{2}:\d{2} (AM|PM)$/ and hour is 01-12

2. **Date Formatting** (Property 2)
   - Generate: Random Date objects
   - Verify: Output contains day name, month name, and day number

3. **Greeting Logic** (Property 3)
   - Generate: Random hours (0-23)
   - Verify: Correct greeting for each time range

4. **Timer Formatting** (Property 4)
   - Generate: Random non-negative integers (0-10000)
   - Verify: Output matches /^\d{2,}:\d{2}$/ and seconds are 00-59

5. **Duplicate Detection** (Property 5)
   - Generate: Random task lists and task text
   - Verify: Returns true only for exact matches

6. **Task Serialization** (Property 6)
   - Generate: Random task arrays
   - Verify: JSON.parse(JSON.stringify(tasks)) equals original

7. **Task Ordering** (Property 7)
   - Generate: Random sequences of task additions
   - Verify: Rendered order matches createdAt order

8. **Link Serialization** (Property 8)
   - Generate: Random link arrays
   - Verify: JSON.parse(JSON.stringify(links)) equals original

9. **Link Ordering** (Property 9)
   - Generate: Random sequences of link additions
   - Verify: Rendered order matches createdAt order

10. **Theme Toggle** (Property 10)
    - Generate: Random starting themes
    - Verify: toggle(toggle(theme)) === theme

### Unit Testing

**Framework**: Jest or Mocha with Chai

**Focus Areas**:
- UI component rendering
- Event handler behavior
- State management
- Module initialization

**Example Tests**:
- Adding a task updates the UI
- Clicking delete removes a task
- Start button begins timer countdown
- Reset button restores initial duration
- Theme toggle updates CSS classes

### Integration Testing

**Focus Areas**:
- Local Storage persistence
- Timer interval behavior
- Browser API interactions

**Example Tests**:
- Tasks persist across page reloads
- Timer updates every second
- Quick links open in new tabs
- Theme preference persists

### Manual Testing

**Focus Areas**:
- Visual design compliance
- Browser compatibility
- Performance standards
- Accessibility

**Test Cases**:
- Verify appearance in Chrome, Firefox, Safari, Edge
- Measure load time and interaction responsiveness
- Check color contrast ratios
- Test keyboard navigation

### Test Coverage Goals

- **Pure Functions**: 100% coverage with property-based tests
- **UI Components**: 80%+ coverage with unit tests
- **Integration Points**: Key scenarios covered with integration tests
- **Overall**: 85%+ code coverage

### Testing Workflow

1. **Development**: Write property tests first for pure functions
2. **Implementation**: Implement functions to pass property tests
3. **UI Testing**: Add unit tests for UI components
4. **Integration**: Add integration tests for persistence and APIs
5. **Manual**: Perform browser compatibility and visual testing
6. **Regression**: Run full test suite before each commit

