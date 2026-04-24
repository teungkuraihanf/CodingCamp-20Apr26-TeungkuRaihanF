// Personal Dashboard Application

// ============================================================================
// StorageModule - Local Storage abstraction with error handling
// ============================================================================

const StorageModule = (function() {
  // Storage keys
  const STORAGE_KEYS = {
    TASKS: 'dashboard_tasks',
    LINKS: 'dashboard_links',
    THEME: 'dashboard_theme'
  };

  // In-memory fallback storage when Local Storage is unavailable
  let memoryStorage = {};
  let storageAvailable = true;
  let warningShown = false;

  /**
   * Check if Local Storage is available
   * @returns {boolean} True if Local Storage is available
   */
  function checkStorageAvailability() {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Display warning message when Local Storage is unavailable
   */
  function showStorageWarning() {
    if (warningShown) return;
    
    console.warn('Local Storage is unavailable. Data will not persist across sessions.');
    
    // Create and display a user-friendly warning banner
    const warningBanner = document.createElement('div');
    warningBanner.className = 'storage-warning';
    warningBanner.textContent = '⚠️ Storage unavailable - changes will not be saved';
    
    document.body.insertBefore(warningBanner, document.body.firstChild);
    warningShown = true;
  }

  /**
   * Save data to Local Storage or memory fallback
   * Uses requestIdleCallback for non-blocking operations when available
   * @param {string} key - Storage key
   * @param {any} data - Data to save (will be JSON serialized)
   * @returns {boolean} True if save was successful, false otherwise
   */
  function save(key, data) {
    const performSave = () => {
      try {
        const serialized = JSON.stringify(data);
        
        if (storageAvailable) {
          localStorage.setItem(key, serialized);
        } else {
          memoryStorage[key] = serialized;
        }
        
        return true;
      } catch (e) {
        console.error('Failed to save data:', e);
        
        // If Local Storage failed, try memory fallback
        if (storageAvailable) {
          storageAvailable = false;
          showStorageWarning();
          
          try {
            memoryStorage[key] = JSON.stringify(data);
            return true;
          } catch (fallbackError) {
            console.error('Memory fallback also failed:', fallbackError);
            return false;
          }
        }
        
        return false;
      }
    };

    // Use requestIdleCallback for non-blocking saves when available
    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(performSave, { timeout: 100 });
      return true; // Optimistically return true
    } else {
      return performSave();
    }
  }

  /**
   * Load data from Local Storage or memory fallback
   * @param {string} key - Storage key
   * @returns {any|null} Deserialized data or null if not found/error
   */
  function load(key) {
    try {
      let serialized;
      
      if (storageAvailable) {
        serialized = localStorage.getItem(key);
      } else {
        serialized = memoryStorage[key];
      }
      
      if (serialized === null || serialized === undefined) {
        return null;
      }
      
      return JSON.parse(serialized);
    } catch (e) {
      console.error('Failed to load data:', e);
      
      // If Local Storage failed, try memory fallback
      if (storageAvailable) {
        storageAvailable = false;
        showStorageWarning();
        
        try {
          const fallbackData = memoryStorage[key];
          return fallbackData ? JSON.parse(fallbackData) : null;
        } catch (fallbackError) {
          console.error('Memory fallback also failed:', fallbackError);
          return null;
        }
      }
      
      return null;
    }
  }

  /**
   * Remove data from Local Storage or memory fallback
   * @param {string} key - Storage key to remove
   */
  function remove(key) {
    try {
      if (storageAvailable) {
        localStorage.removeItem(key);
      } else {
        delete memoryStorage[key];
      }
    } catch (e) {
      console.error('Failed to remove data:', e);
      
      // Try memory fallback
      if (storageAvailable) {
        storageAvailable = false;
        showStorageWarning();
        delete memoryStorage[key];
      }
    }
  }

  /**
   * Clear all dashboard data from Local Storage or memory fallback
   */
  function clear() {
    try {
      if (storageAvailable) {
        // Only clear dashboard-specific keys
        Object.values(STORAGE_KEYS).forEach(key => {
          localStorage.removeItem(key);
        });
      } else {
        memoryStorage = {};
      }
    } catch (e) {
      console.error('Failed to clear data:', e);
      
      // Try memory fallback
      if (storageAvailable) {
        storageAvailable = false;
        showStorageWarning();
        memoryStorage = {};
      }
    }
  }

  // Initialize storage availability check
  storageAvailable = checkStorageAvailability();
  if (!storageAvailable) {
    showStorageWarning();
  }

  // Public API
  return {
    save,
    load,
    remove,
    clear,
    KEYS: STORAGE_KEYS
  };
})();

// ============================================================================
// GreetingModule - Time, date, and greeting display
// ============================================================================

const GreetingModule = (function() {
  let intervalId = null;

  /**
   * Get time-appropriate greeting based on hour
   * @param {number} hour - Hour in 24-hour format (0-23)
   * @returns {string} Greeting message
   */
  function getGreeting(hour) {
    if (hour >= 5 && hour <= 11) {
      return 'Good Morning Revoneers';
    } else if (hour >= 12 && hour <= 16) {
      return 'Good Afternoon Revoneers';
    } else if (hour >= 17 && hour <= 20) {
      return 'Good Evening Revoneers';
    } else {
      // 21-23 and 0-4
      return 'Good Night Revoneers';
    }
  }

  /**
   * Format time to 12-hour format with AM/PM
   * @param {Date} date - Date object to format
   * @returns {string} Formatted time string (HH:MM:SS AM/PM)
   */
  function formatTime(date) {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    
    // Determine AM/PM
    const period = hours >= 12 ? 'PM' : 'AM';
    
    // Convert to 12-hour format
    hours = hours % 12;
    hours = hours === 0 ? 12 : hours; // 0 should be 12
    
    // Pad with zeros
    const hoursStr = String(hours).padStart(2, '0');
    const minutesStr = String(minutes).padStart(2, '0');
    const secondsStr = String(seconds).padStart(2, '0');
    
    return `${hoursStr}:${minutesStr}:${secondsStr} ${period}`;
  }

  /**
   * Format date to show day of week, month, and day
   * @param {Date} date - Date object to format
   * @returns {string} Formatted date string (e.g., "Monday, January 1")
   */
  function formatDate(date) {
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    const dayOfWeek = daysOfWeek[date.getDay()];
    const month = months[date.getMonth()];
    const day = date.getDate();
    
    return `${dayOfWeek}, ${month} ${day}`;
  }

  /**
   * Update the greeting, time, and date display
   * Uses requestAnimationFrame for smooth rendering
   */
  function updateDisplay() {
    const now = new Date();
    const hour = now.getHours();
    
    // Use requestAnimationFrame for smooth updates
    requestAnimationFrame(() => {
      // Update greeting message
      const greetingElement = document.getElementById('greeting-message');
      if (greetingElement) {
        greetingElement.textContent = getGreeting(hour);
      }
      
      // Update time display
      const timeElement = document.getElementById('time-display');
      if (timeElement) {
        timeElement.textContent = formatTime(now);
      }
      
      // Update date display
      const dateElement = document.getElementById('date-display');
      if (dateElement) {
        dateElement.textContent = formatDate(now);
      }
    });
  }

  /**
   * Initialize the greeting module
   */
  function init() {
    // Update display immediately
    updateDisplay();
    
    // Set up interval to update every second
    intervalId = setInterval(updateDisplay, 1000);
  }

  // Public API
  return {
    init,
    updateDisplay,
    getGreeting,
    formatTime,
    formatDate
  };
})();

// ============================================================================
// TimerModule - Countdown timer functionality
// ============================================================================

const TimerModule = function(containerId, duration) {
  // State
  this.containerId = containerId;
  this.duration = duration;
  this.remaining = duration;
  this.isRunning = false;
  this.intervalId = null;

  // Get DOM elements
  this.container = document.getElementById(containerId);
  
  // Find display and buttons within the container
  if (this.container) {
    this.displayElement = this.container.querySelector('.timer-display');
    
    // Find buttons by class within the container
    const buttons = this.container.querySelectorAll('.btn');
    buttons.forEach(button => {
      if (button.classList.contains('btn-start')) {
        this.startButton = button;
      } else if (button.classList.contains('btn-stop')) {
        this.stopButton = button;
      } else if (button.classList.contains('btn-reset')) {
        this.resetButton = button;
      }
    });
  }

  // Bind event handlers
  if (this.startButton) {
    this.startButton.addEventListener('click', () => this.start());
  }
  if (this.stopButton) {
    this.stopButton.addEventListener('click', () => this.stop());
  }
  if (this.resetButton) {
    this.resetButton.addEventListener('click', () => this.reset());
  }

  // Initialize display
  this.updateDisplay();
};

/**
 * Format seconds to MM:SS format
 * @param {number} seconds - Number of seconds to format
 * @returns {string} Formatted time string (MM:SS)
 */
TimerModule.prototype.formatTime = function(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  
  const minutesStr = String(minutes).padStart(2, '0');
  const secondsStr = String(secs).padStart(2, '0');
  
  return `${minutesStr}:${secondsStr}`;
};

/**
 * Update the timer display
 * Uses requestAnimationFrame for smooth rendering
 */
TimerModule.prototype.updateDisplay = function() {
  if (this.displayElement) {
    // Use requestAnimationFrame for smooth updates
    requestAnimationFrame(() => {
      this.displayElement.textContent = this.formatTime(this.remaining);
    });
  }
};

/**
 * Start the timer countdown
 */
TimerModule.prototype.start = function() {
  if (this.isRunning) return;
  
  this.isRunning = true;
  this.intervalId = setInterval(() => this.tick(), 1000);
};

/**
 * Stop (pause) the timer countdown
 */
TimerModule.prototype.stop = function() {
  if (!this.isRunning) return;
  
  this.isRunning = false;
  
  // Clear interval to prevent memory leaks
  if (this.intervalId !== null) {
    clearInterval(this.intervalId);
    this.intervalId = null;
  }
};

/**
 * Reset the timer to initial duration
 */
TimerModule.prototype.reset = function() {
  this.stop();
  this.remaining = this.duration;
  this.updateDisplay();
};

/**
 * Tick function - decrements time and updates display
 */
TimerModule.prototype.tick = function() {
  if (this.remaining > 0) {
    this.remaining--;
    this.updateDisplay();
    
    // Check if timer reached zero
    if (this.remaining === 0) {
      this.stop();
      this.showNotification();
    }
  }
};

/**
 * Show completion notification when timer reaches zero
 */
TimerModule.prototype.showNotification = function() {
  // Create a visual notification banner
  const notification = document.createElement('div');
  notification.className = 'timer-notification';
  notification.textContent = '⏰ Timer Complete!';
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background-color: #4a90e2;
    color: white;
    padding: 16px 32px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    font-size: 18px;
    font-weight: 600;
    z-index: 10000;
    animation: slideDown 0.3s ease-out;
  `;
  
  // Add animation keyframes if not already present
  if (!document.getElementById('timer-notification-styles')) {
    const style = document.createElement('style');
    style.id = 'timer-notification-styles';
    style.textContent = `
      @keyframes slideDown {
        from {
          opacity: 0;
          transform: translateX(-50%) translateY(-20px);
        }
        to {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
      }
    `;
    document.head.appendChild(style);
  }
  
  // Add notification to the page
  document.body.appendChild(notification);
  
  // Remove notification after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideDown 0.3s ease-out reverse';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
  
  // Try to use browser Notification API if available and permission granted
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Timer Complete!', {
      body: 'Your timer has finished.',
      icon: '⏰'
    });
  }
};

// ============================================================================
// TodoModule - To-do list management
// ============================================================================

const TodoModule = (function() {
  // State
  let tasks = [];

  /**
   * Task data model
   * @typedef {Object} Task
   * @property {string} id - Unique identifier (timestamp-based)
   * @property {string} text - Task description
   * @property {boolean} completed - Completion status
   * @property {number} createdAt - Timestamp for ordering
   */

  /**
   * Check if a task with the same text already exists (case-sensitive)
   * @param {string} text - Task text to check
   * @returns {boolean} True if duplicate exists, false otherwise
   */
  function isDuplicate(text) {
    return tasks.some(task => task.text === text);
  }

  /**
   * Add a new task to the list
   * @param {string} text - Task description
   * @returns {boolean} True if task was added, false if duplicate
   */
  function addTask(text) {
    // Check for duplicate
    if (isDuplicate(text)) {
      return false;
    }

    // Create new task
    const task = {
      id: Date.now().toString(),
      text: text,
      completed: false,
      createdAt: Date.now()
    };

    tasks.push(task);
    saveTasks();
    renderTasks();
    return true;
  }

  /**
   * Edit an existing task's text
   * @param {string} id - Task ID to edit
   * @param {string} newText - New task text
   */
  function editTask(id, newText) {
    const task = tasks.find(t => t.id === id);
    if (task) {
      task.text = newText;
      saveTasks();
      renderTasks();
    }
  }

  /**
   * Toggle task completion status
   * @param {string} id - Task ID to toggle
   */
  function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    }
  }

  /**
   * Delete a task from the list
   * @param {string} id - Task ID to delete
   */
  function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
  }

  /**
   * Render tasks to the DOM in chronological order (by createdAt)
   * Optimized with DocumentFragment for better performance
   */
  function renderTasks() {
    const todoList = document.getElementById('todo-list');
    if (!todoList) return;

    // Use DocumentFragment to minimize reflows
    const fragment = document.createDocumentFragment();

    // Sort tasks by createdAt (chronological order)
    const sortedTasks = [...tasks].sort((a, b) => a.createdAt - b.createdAt);

    // Render each task
    sortedTasks.forEach(task => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (task.completed ? ' completed' : '');
      li.dataset.id = task.id;

      // Task text
      const textSpan = document.createElement('span');
      textSpan.className = 'todo-text';
      textSpan.textContent = task.text;

      // Button container
      const buttonContainer = document.createElement('div');
      buttonContainer.className = 'todo-buttons';

      // Edit button
      const editBtn = document.createElement('button');
      editBtn.className = 'btn btn-edit';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => handleEdit(task.id));

      // Done button
      const doneBtn = document.createElement('button');
      doneBtn.className = 'btn btn-done';
      doneBtn.textContent = task.completed ? 'Undo' : 'Done';
      doneBtn.addEventListener('click', () => toggleComplete(task.id));

      // Delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn-delete';
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', () => deleteTask(task.id));

      buttonContainer.appendChild(editBtn);
      buttonContainer.appendChild(doneBtn);
      buttonContainer.appendChild(deleteBtn);

      li.appendChild(textSpan);
      li.appendChild(buttonContainer);
      fragment.appendChild(li);
    });

    // Clear and update in one operation
    todoList.innerHTML = '';
    todoList.appendChild(fragment);
  }

  /**
   * Handle edit button click - prompt user for new text
   * @param {string} id - Task ID to edit
   */
  function handleEdit(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newText = prompt('Edit task:', task.text);
    if (newText !== null && newText.trim() !== '') {
      editTask(id, newText.trim());
    }
  }

  /**
   * Save tasks to Local Storage
   */
  function saveTasks() {
    StorageModule.save(StorageModule.KEYS.TASKS, tasks);
  }

  /**
   * Load tasks from Local Storage
   */
  function loadTasks() {
    const savedTasks = StorageModule.load(StorageModule.KEYS.TASKS);
    if (savedTasks && Array.isArray(savedTasks)) {
      tasks = savedTasks;
    }
  }

  /**
   * Initialize the TodoModule
   */
  function init() {
    loadTasks();
    renderTasks();

    // Set up event listeners
    const addBtn = document.getElementById('todo-add-btn');
    const input = document.getElementById('todo-input');
    const errorMessage = document.getElementById('todo-error-message');

    if (addBtn && input) {
      addBtn.addEventListener('click', () => {
        const text = input.value.trim();
        
        if (text === '') {
          if (errorMessage) {
            errorMessage.textContent = 'Task cannot be empty';
            setTimeout(() => {
              errorMessage.textContent = '';
            }, 3000);
          }
          return;
        }

        const success = addTask(text);
        
        if (success) {
          input.value = '';
          if (errorMessage) {
            errorMessage.textContent = '';
          }
        } else {
          if (errorMessage) {
            errorMessage.textContent = 'Task already exists';
            setTimeout(() => {
              errorMessage.textContent = '';
            }, 3000);
          }
        }
      });

      // Allow Enter key to add task
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          addBtn.click();
        }
      });
    }
  }

  // Public API
  return {
    init,
    addTask,
    editTask,
    toggleComplete,
    deleteTask,
    renderTasks,
    saveTasks,
    loadTasks,
    isDuplicate
  };
})();

// ============================================================================
// QuickLinksModule - Quick links management
// ============================================================================

const QuickLinksModule = (function() {
  // State
  let links = [];

  /**
   * QuickLink data model
   * @typedef {Object} QuickLink
   * @property {string} id - Unique identifier (timestamp-based)
   * @property {string} name - Display name for the link
   * @property {string} url - Target URL
   * @property {number} createdAt - Timestamp for ordering
   */

  /**
   * Add a new quick link
   * @param {string} name - Display name for the link
   * @param {string} url - Target URL
   */
  function addLink(name, url) {
    // Create new link
    const link = {
      id: Date.now().toString(),
      name: name,
      url: url,
      createdAt: Date.now()
    };

    links.push(link);
    saveLinks();
    renderLinks();
  }

  /**
   * Delete a quick link
   * @param {string} id - Link ID to delete
   */
  function deleteLink(id) {
    links = links.filter(link => link.id !== id);
    saveLinks();
    renderLinks();
  }

  /**
   * Open a URL in a new browser tab
   * @param {string} url - URL to open
   */
  function openLink(url) {
    window.open(url, '_blank');
  }

  /**
   * Render quick links to the DOM in chronological order (by createdAt)
   * Optimized with DocumentFragment for better performance
   */
  function renderLinks() {
    const container = document.getElementById('quick-links-container');
    if (!container) return;

    // Use DocumentFragment to minimize reflows
    const fragment = document.createDocumentFragment();

    // Sort links by createdAt (chronological order)
    const sortedLinks = [...links].sort((a, b) => a.createdAt - b.createdAt);

    // Render each link
    sortedLinks.forEach(link => {
      const linkButton = document.createElement('div');
      linkButton.className = 'quick-link-item';

      // Link button
      const btn = document.createElement('button');
      btn.className = 'btn btn-link';
      btn.textContent = link.name;
      btn.addEventListener('click', () => openLink(link.url));

      // Delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn-delete-link';
      deleteBtn.textContent = '×';
      deleteBtn.setAttribute('aria-label', `Delete ${link.name}`);
      deleteBtn.addEventListener('click', () => deleteLink(link.id));

      linkButton.appendChild(btn);
      linkButton.appendChild(deleteBtn);
      fragment.appendChild(linkButton);
    });

    // Clear and update in one operation
    container.innerHTML = '';
    container.appendChild(fragment);
  }

  /**
   * Save links to Local Storage
   */
  function saveLinks() {
    StorageModule.save(StorageModule.KEYS.LINKS, links);
  }

  /**
   * Load links from Local Storage
   */
  function loadLinks() {
    const savedLinks = StorageModule.load(StorageModule.KEYS.LINKS);
    if (savedLinks && Array.isArray(savedLinks)) {
      links = savedLinks;
    }
  }

  /**
   * Initialize the QuickLinksModule
   */
  function init() {
    loadLinks();
    renderLinks();

    // Set up event listeners
    const addBtn = document.getElementById('link-add-btn');
    const nameInput = document.getElementById('link-name-input');
    const urlInput = document.getElementById('link-url-input');
    const errorMessage = document.getElementById('link-error-message');

    if (addBtn && nameInput && urlInput) {
      addBtn.addEventListener('click', () => {
        const name = nameInput.value.trim();
        const url = urlInput.value.trim();

        // Validate inputs
        if (name === '') {
          if (errorMessage) {
            errorMessage.textContent = 'Link name is required';
            setTimeout(() => {
              errorMessage.textContent = '';
            }, 3000);
          }
          return;
        }

        if (url === '') {
          if (errorMessage) {
            errorMessage.textContent = 'URL is required';
            setTimeout(() => {
              errorMessage.textContent = '';
            }, 3000);
          }
          return;
        }

        // Basic URL validation
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
          if (errorMessage) {
            errorMessage.textContent = 'Please enter a valid URL (must start with http:// or https://)';
            setTimeout(() => {
              errorMessage.textContent = '';
            }, 3000);
          }
          return;
        }

        // Add the link
        addLink(name, url);

        // Clear inputs
        nameInput.value = '';
        urlInput.value = '';
        if (errorMessage) {
          errorMessage.textContent = '';
        }
      });

      // Allow Enter key to add link from URL input
      urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          addBtn.click();
        }
      });
    }
  }

  // Public API
  return {
    init,
    addLink,
    deleteLink,
    openLink,
    renderLinks,
    saveLinks,
    loadLinks
  };
})();

// ============================================================================
// ThemeModule - Theme switching and persistence
// ============================================================================

const ThemeModule = (function() {
  // State
  let currentTheme = 'light';

  /**
   * Update the theme toggle button text
   */
  function updateButtonText() {
    const buttonText = document.getElementById('theme-toggle-text');
    if (buttonText) {
      buttonText.textContent = currentTheme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode';
    }
  }

  /**
   * Apply theme by adding/removing CSS classes on document body
   * Uses requestAnimationFrame for smooth transitions
   * @param {string} theme - Theme to apply ('light' or 'dark')
   */
  function apply(theme) {
    requestAnimationFrame(() => {
      if (theme === 'dark') {
        document.body.classList.add('dark-theme');
      } else {
        document.body.classList.remove('dark-theme');
      }
      currentTheme = theme;
      updateButtonText();
    });
  }

  /**
   * Toggle between light and dark themes
   */
  function toggle() {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    apply(newTheme);
    saveTheme();
  }

  /**
   * Save current theme to Local Storage
   */
  function saveTheme() {
    StorageModule.save(StorageModule.KEYS.THEME, currentTheme);
  }

  /**
   * Load theme from Local Storage
   * @returns {string} Loaded theme or default 'light'
   */
  function loadTheme() {
    const savedTheme = StorageModule.load(StorageModule.KEYS.THEME);
    
    // Default to light if no saved preference exists
    if (savedTheme === null || savedTheme === undefined) {
      return 'light';
    }
    
    // Validate theme value
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
    
    // Default to light for invalid values
    return 'light';
  }

  /**
   * Initialize the ThemeModule
   */
  function init() {
    // Load saved theme preference
    const theme = loadTheme();
    apply(theme);

    // Set up event listener for theme toggle button
    const toggleButton = document.getElementById('theme-toggle-btn');
    if (toggleButton) {
      toggleButton.addEventListener('click', toggle);
    }
  }

  // Public API
  return {
    init,
    toggle,
    apply,
    saveTheme,
    loadTheme
  };
})();

// ============================================================================
// AppController - Application initialization and coordination
// ============================================================================

const AppController = (function() {
  // Module instances
  let focusTimer = null;
  let breakTimer = null;

  /**
   * Initialize the application and all modules
   * Uses lazy initialization for better performance
   */
  function init() {
    // Initialize StorageModule (already initialized as IIFE, but included for clarity)
    // StorageModule is ready to use

    // Initialize ThemeModule first to apply saved theme before rendering
    ThemeModule.init();

    // Initialize GreetingModule
    GreetingModule.init();

    // Defer timer initialization to avoid blocking initial render
    requestAnimationFrame(() => {
      // Initialize Focus Timer (25 minutes = 1500 seconds)
      focusTimer = new TimerModule('focus-timer-container', 1500);

      // Initialize Break Timer (5 minutes = 300 seconds)
      breakTimer = new TimerModule('break-timer-container', 300);
    });

    // Initialize TodoModule
    TodoModule.init();

    // Initialize QuickLinksModule
    QuickLinksModule.init();
  }

  // Public API
  return {
    init
  };
})();

// ============================================================================
// Application Initialization
// ============================================================================

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  AppController.init();
});
