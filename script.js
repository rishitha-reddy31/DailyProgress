// Main App Data Storage with PIN Security
class SecureDailyProgressTracker {
    constructor() {
        this.pin = localStorage.getItem('dailyProgressPIN') || '';
        this.isPinSet = this.pin !== '';
        this.entries = JSON.parse(localStorage.getItem('dailyProgressEntries')) || {};
        this.dailyGoals = JSON.parse(localStorage.getItem('dailyProgressGoals')) || {
            water: 8,
            steps: 10000,
            exercise: 45,
            calories: 2000
        };
        this.habits = JSON.parse(localStorage.getItem('dailyProgressHabits')) || [
            {
                id: 1,
                name: "Drink Water",
                description: "Stay hydrated daily",
                icon: "fa-tint",
                color: "#0EA5E9",
                category: "health",
                streak: 0,
                bestStreak: 0,
                completedToday: false,
                target: 8
            },
            {
                id: 2,
                name: "Morning Exercise",
                description: "30 minutes of exercise",
                icon: "fa-running",
                color: "#10B981",
                category: "health",
                streak: 0,
                bestStreak: 0,
                completedToday: false,
                target: 1
            },
            {
                id: 3,
                name: "Read Daily",
                description: "Read for 30 minutes",
                icon: "fa-book",
                color: "#8B5CF6",
                category: "learning",
                streak: 0,
                bestStreak: 0,
                completedToday: false,
                target: 1
            }
        ];
        this.todoLists = JSON.parse(localStorage.getItem('dailyProgressTodos')) || {};
        this.settings = JSON.parse(localStorage.getItem('dailyProgressSettings')) || {
            username: "User",
            notifications: true,
            reminderFrequency: 2,
            darkMode: false,
            autoLock: "5",
            themeColor: "#2563EB"
        };
        this.currentDate = new Date();
        this.selectedDate = new Date();
        this.inactivityTimer = null;
    }

    // Security Methods
    setPin(pin) {
        this.pin = pin;
        this.isPinSet = true;
        localStorage.setItem('dailyProgressPIN', pin);
    }

    verifyPin(pin) {
        return this.pin === pin;
    }

    removePin() {
        this.pin = '';
        this.isPinSet = false;
        localStorage.removeItem('dailyProgressPIN');
    }

    // Save data to localStorage
    saveEntries() {
        localStorage.setItem('dailyProgressEntries', JSON.stringify(this.entries));
    }

    saveGoals() {
        localStorage.setItem('dailyProgressGoals', JSON.stringify(this.dailyGoals));
    }

    saveHabits() {
        localStorage.setItem('dailyProgressHabits', JSON.stringify(this.habits));
    }

    saveTodos() {
        localStorage.setItem('dailyProgressTodos', JSON.stringify(this.todoLists));
    }

    saveSettings() {
        localStorage.setItem('dailyProgressSettings', JSON.stringify(this.settings));
    }

    // Get date key (YYYY-MM-DD format)
    getDateKey(date = this.selectedDate) {
        return date.toISOString().split('T')[0];
    }

    // Get entries for a specific date
    getEntries(date = this.selectedDate) {
        const dateKey = this.getDateKey(date);
        return this.entries[dateKey] || [];
    }

    // Add a new entry
    addEntry(entry) {
        const dateKey = this.getDateKey();
        if (!this.entries[dateKey]) {
            this.entries[dateKey] = [];
        }
        
        entry.id = Date.now();
        entry.time = new Date().toTimeString().slice(0, 5);
        this.entries[dateKey].push(entry);
        this.saveEntries();
        
        // If it's a habit-related entry, update habits
        if (entry.type === 'exercise' || entry.type === 'water') {
            this.updateHabitsForEntry(entry);
        }
        
        return entry;
    }

    // Update habits based on entry
    updateHabitsForEntry(entry) {
        const today = new Date().toDateString();
        
        this.habits.forEach(habit => {
            if (habit.lastCompleted !== today) {
                if (entry.type === 'water' && habit.name.toLowerCase().includes('water')) {
                    habit.completedToday = true;
                    habit.streak++;
                    habit.lastCompleted = today;
                    if (habit.streak > habit.bestStreak) {
                        habit.bestStreak = habit.streak;
                    }
                } else if (entry.type === 'exercise' && habit.name.toLowerCase().includes('exercise')) {
                    habit.completedToday = true;
                    habit.streak++;
                    habit.lastCompleted = today;
                    if (habit.streak > habit.bestStreak) {
                        habit.bestStreak = habit.streak;
                    }
                }
            }
        });
        
        this.saveHabits();
    }

    // Delete an entry
    deleteEntry(entryId) {
        const dateKey = this.getDateKey();
        if (this.entries[dateKey]) {
            this.entries[dateKey] = this.entries[dateKey].filter(entry => entry.id !== entryId);
            this.saveEntries();
        }
    }

    // Update daily goals
    updateGoals(goals) {
        this.dailyGoals = { ...this.dailyGoals, ...goals };
        this.saveGoals();
    }

    // Get today's statistics
    getTodayStats() {
        const todayEntries = this.getEntries();
        const stats = {
            water: 0,
            steps: 0,
            exercise: 0,
            calories: 0
        };

        todayEntries.forEach(entry => {
            switch (entry.type) {
                case 'water':
                    stats.water += entry.amount || 1;
                    break;
                case 'exercise':
                    stats.exercise += entry.duration || 0;
                    break;
                case 'food':
                    stats.calories += entry.calories || 0;
                    break;
            }
        });

        return stats;
    }

    // Get entries count for a date
    getEntriesCount(date) {
        const dateKey = this.getDateKey(date);
        return this.entries[dateKey] ? this.entries[dateKey].length : 0;
    }

    // Get all dates with entries
    getDatesWithEntries() {
        return Object.keys(this.entries);
    }

    // Todo List Methods
    getTodoList(date = new Date()) {
        const dateKey = date.toDateString();
        if (!this.todoLists[dateKey]) {
            this.todoLists[dateKey] = this.getDefaultTodoList();
            this.saveTodos();
        }
        return this.todoLists[dateKey];
    }

    getDefaultTodoList() {
        return {
            goals: ["Finish my Projects", "Shopping", "Avoid Junk Food"],
            answers: ["Make Pull", "Exercise", "Query", "Breakfast"],
            attention: ["Check Phone Cells", "Lunch", "Prepare Map", "Match / Try"],
            experience: ["Cover", "Laundry & Cleaning", "Night Routine - Face, Teeth, Cream", "Sleep - You Deserve it!"],
            topo: ["Break My Tools", "Brushing Hair", "Eat Breakfast", "Get Dressed!", "Eat Lunch", "Evening Homework", "Go on a Closing", "Clean my room", "Eat Dinner!"],
            supering: ["Tanner Wagers", "Cosmetics", "Start Towers"],
            matter: ["BRIGHTEN", "Break Your Own Color / Use Options (Vehicle)"],
            leaves: ["Vegetable Crack - Spinach", "Vegetable Crack", "Coffee Place", "Spinach / Carrot / Cool"],
            harder: ["Vegetable Crack", "Cook Menu - Serve", "Roll Lunch Slope"],
            mixte: ["Cooking and packaging for the menu from Glossier", "Dressing Water in Paleo", "Break Throng"]
        };
    }

    updateTodoList(section, items, date = new Date()) {
        const dateKey = date.toDateString();
        if (!this.todoLists[dateKey]) {
            this.todoLists[dateKey] = this.getDefaultTodoList();
        }
        this.todoLists[dateKey][section] = items;
        this.saveTodos();
    }

    // Habit Methods
    addHabit(habit) {
        const newHabit = {
            id: Date.now(),
            ...habit,
            streak: 0,
            bestStreak: 0,
            completedToday: false,
            lastCompleted: null
        };
        this.habits.push(newHabit);
        this.saveHabits();
        return newHabit;
    }

    markHabitComplete(habitId) {
        const habit = this.habits.find(h => h.id === habitId);
        if (habit) {
            const today = new Date().toDateString();
            if (habit.lastCompleted !== today) {
                habit.completedToday = true;
                habit.streak++;
                habit.lastCompleted = today;
                if (habit.streak > habit.bestStreak) {
                    habit.bestStreak = habit.streak;
                }
                this.saveHabits();
                return true;
            }
        }
        return false;
    }

    deleteHabit(habitId) {
        this.habits = this.habits.filter(h => h.id !== habitId);
        this.saveHabits();
    }

    getHabitsStats() {
        const today = new Date().toDateString();
        const completedToday = this.habits.filter(h => h.lastCompleted === today).length;
        const totalHabits = this.habits.length;
        const currentStreak = Math.max(...this.habits.map(h => h.streak), 0);
        const bestStreak = Math.max(...this.habits.map(h => h.bestStreak), 0);
        
        return {
            completedToday,
            totalHabits,
            currentStreak,
            bestStreak
        };
    }

    // Settings Methods
    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        this.saveSettings();
        this.applyTheme();
    }

    applyTheme() {
        if (this.settings.darkMode) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
        
        if (this.settings.themeColor) {
            document.documentElement.style.setProperty('--primary', this.settings.themeColor);
        }
    }

    // Export/Import Data
    exportData() {
        const data = {
            entries: this.entries,
            habits: this.habits,
            todoLists: this.todoLists,
            settings: this.settings,
            dailyGoals: this.dailyGoals,
            exportDate: new Date().toISOString()
        };
        return JSON.stringify(data, null, 2);
    }

    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            if (data.entries) this.entries = data.entries;
            if (data.habits) this.habits = data.habits;
            if (data.todoLists) this.todoLists = data.todoLists;
            if (data.settings) this.settings = data.settings;
            if (data.dailyGoals) this.dailyGoals = data.dailyGoals;
            
            this.saveEntries();
            this.saveHabits();
            this.saveTodos();
            this.saveSettings();
            this.saveGoals();
            
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    // Clear all data
    clearAllData() {
        this.entries = {};
        this.habits = [];
        this.todoLists = {};
        this.dailyGoals = {
            water: 8,
            steps: 10000,
            exercise: 45,
            calories: 2000
        };
        this.saveEntries();
        this.saveHabits();
        this.saveTodos();
        this.saveGoals();
    }

    // Reset inactivity timer
    resetInactivityTimer() {
        if (this.inactivityTimer) {
            clearTimeout(this.inactivityTimer);
        }
        
        const autoLockTime = parseInt(this.settings.autoLock);
        if (autoLockTime > 0) {
            this.inactivityTimer = setTimeout(() => {
                this.lockApp();
            }, autoLockTime * 60000); // Convert minutes to milliseconds
        }
    }

    // Lock the app
    lockApp() {
        document.getElementById('main-app').style.display = 'none';
        document.getElementById('security-screen').classList.remove('hidden');
        document.getElementById('enter-pin-container').style.display = 'block';
        document.getElementById('setup-pin-container').style.display = 'none';
        document.getElementById('enter-pin-input').textContent = '';
        updatePinDots('enter-pin-input', '');
    }
}

// Initialize the tracker
const tracker = new SecureDailyProgressTracker();

// DOM Elements
const securityScreen = document.getElementById('security-screen');
const mainApp = document.getElementById('main-app');
const setupPinContainer = document.getElementById('setup-pin-container');
const enterPinContainer = document.getElementById('enter-pin-container');
const setupPinInput = document.getElementById('setup-pin-input');
const enterPinInput = document.getElementById('enter-pin-input');
const pinError = document.getElementById('pin-error');
const skipPinBtn = document.getElementById('skip-pin');
const resetPinBtn = document.getElementById('reset-pin');
const lockAppBtn = document.getElementById('lock-app');
const navLinks = document.querySelectorAll('.nav-links li');
const tabContents = document.querySelectorAll('.tab-content');
const quickAddBtn = document.getElementById('quick-add');
const addEntryModal = document.getElementById('add-entry-modal');
const voiceBtn = document.getElementById('voice-btn');
const voiceModal = document.getElementById('voice-modal');
const closeModalBtns = document.querySelectorAll('.close-modal, .modal');
const saveEntryBtn = document.getElementById('save-entry');
const entryForm = document.getElementById('entry-form');
const entryTypes = document.querySelectorAll('.entry-type');
const calendarDays = document.getElementById('calendar-days');
const currentMonthEl = document.getElementById('current-month');
const prevMonthBtn = document.querySelector('.prev-month');
const nextMonthBtn = document.querySelector('.next-month');
const todayBtn = document.getElementById('today-btn');
const selectedDayEl = document.getElementById('selected-day');
const selectedDateEl = document.getElementById('selected-date');
const dayEntriesEl = document.getElementById('day-entries');
const dayStatsEl = document.getElementById('day-stats');
const todayEntriesList = document.getElementById('today-entries-list');
const quickLogBtns = document.querySelectorAll('.quick-log-btn');
const addStatBtns = document.querySelectorAll('.add-stat');
const todayFullDate = document.getElementById('today-full-date');
const statsModal = document.getElementById('day-stats-modal');
const statsModalContent = document.getElementById('day-stats-modal-content');
const analyticsPeriod = document.getElementById('analytics-period');
const addHabitBtn = document.getElementById('add-habit-btn');
const addHabitModal = document.getElementById('add-habit-modal');
const saveHabitBtn = document.getElementById('save-habit');
const habitsGrid = document.getElementById('habits-grid');
const changePinBtn = document.getElementById('change-pin-btn');
const changePinModal = document.getElementById('change-pin-modal');
const confirmPinChangeBtn = document.getElementById('confirm-pin-change');
const pinChangeError = document.getElementById('pin-change-error');
const searchInput = document.getElementById('search-input');
const todoSections = ['goals', 'answers', 'attention', 'experience', 'topo', 'supering', 'matter', 'leaves', 'harder', 'mixte'];

// PIN Variables
let currentPin = '';
let isSettingUpPin = !tracker.isPinSet;

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    // Apply theme
    tracker.applyTheme();
    
    // Set up PIN screen
    if (isSettingUpPin) {
        setupPinContainer.style.display = 'block';
        enterPinContainer.style.display = 'none';
    } else {
        setupPinContainer.style.display = 'none';
        enterPinContainer.style.display = 'block';
    }
    
    // Set up PIN keypad
    setupPinKeypad();
    
    // Set current date and greeting
    updateDateTime();
    
    // Initialize app if PIN is skipped
    skipPinBtn.addEventListener('click', () => {
        tracker.isPinSet = false;
        tracker.pin = '';
        securityScreen.classList.add('hidden');
        mainApp.style.display = 'flex';
        initializeApp();
    });
    
    // Reset PIN button
    resetPinBtn.addEventListener('click', () => {
        if (confirm('This will reset all app data. Are you sure?')) {
            localStorage.clear();
            location.reload();
        }
    });
    
    // Lock app button
    lockAppBtn.addEventListener('click', () => {
        tracker.lockApp();
    });
    
    // Reset inactivity timer on user activity
    document.addEventListener('mousemove', () => tracker.resetInactivityTimer());
    document.addEventListener('keydown', () => tracker.resetInactivityTimer());
    document.addEventListener('click', () => tracker.resetInactivityTimer());
});

// Set up PIN keypad
function setupPinKeypad() {
    const pinKeys = document.querySelectorAll('.pin-key');
    
    pinKeys.forEach(key => {
        if (!key.classList.contains('clear') && !key.classList.contains('delete')) {
            key.addEventListener('click', () => {
                const pinContainer = isSettingUpPin ? 'setup' : 'enter';
                const pinInput = document.getElementById(`${pinContainer}-pin-input`);
                
                if (currentPin.length < 4) {
                    currentPin += key.textContent;
                    pinInput.textContent = '*'.repeat(currentPin.length);
                    updatePinDots(`${pinContainer}-pin-input`, currentPin);
                    
                    if (currentPin.length === 4) {
                        if (isSettingUpPin) {
                            tracker.setPin(currentPin);
                            securityScreen.classList.add('hidden');
                            mainApp.style.display = 'flex';
                            initializeApp();
                        } else {
                            if (tracker.verifyPin(currentPin)) {
                                securityScreen.classList.add('hidden');
                                mainApp.style.display = 'flex';
                                initializeApp();
                            } else {
                                pinError.textContent = 'Incorrect PIN. Please try again.';
                                currentPin = '';
                                pinInput.textContent = '';
                                updatePinDots(`${pinContainer}-pin-input`, '');
                                setTimeout(() => {
                                    pinError.textContent = '';
                                }, 2000);
                            }
                        }
                    }
                }
            });
        }
    });
    
    // Clear button
    document.querySelectorAll('.pin-key.clear').forEach(clearBtn => {
        clearBtn.addEventListener('click', () => {
            const pinContainer = isSettingUpPin ? 'setup' : 'enter';
            currentPin = '';
            document.getElementById(`${pinContainer}-pin-input`).textContent = '';
            updatePinDots(`${pinContainer}-pin-input`, '');
            pinError.textContent = '';
        });
    });
    
    // Delete button
    document.querySelectorAll('.pin-key.delete').forEach(deleteBtn => {
        deleteBtn.addEventListener('click', () => {
            const pinContainer = isSettingUpPin ? 'setup' : 'enter';
            if (currentPin.length > 0) {
                currentPin = currentPin.slice(0, -1);
                document.getElementById(`${pinContainer}-pin-input`).textContent = '*'.repeat(currentPin.length);
                updatePinDots(`${pinContainer}-pin-input`, currentPin);
            }
        });
    });
}

// Update PIN dots
function updatePinDots(containerId, pin) {
    const dots = document.querySelectorAll(`#${containerId} ~ .pin-display .pin-dot`);
    dots.forEach((dot, index) => {
        if (index < pin.length) {
            dot.classList.add('filled');
        } else {
            dot.classList.remove('filled');
        }
    });
}

// Initialize the main app
function initializeApp() {
    // Generate calendar
    generateCalendar();
    
    // Load today's data
    loadTodayData();
    
    // Load habits
    loadHabits();
    
    // Load To-Do list
    loadTodoList();
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize analytics
    initializeAnalytics();
    
    // Show today by default
    showDateDetails(new Date());
    
    // Update username
    document.getElementById('username').textContent = tracker.settings.username;
    document.getElementById('username-input').value = tracker.settings.username;
    
    // Update streak
    updateStreakDisplay();
    
    // Start inactivity timer
    tracker.resetInactivityTimer();
}

// Update date and time greeting
function updateDateTime() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateString = now.toLocaleDateString('en-US', options);
    
    document.getElementById('current-date').textContent = dateString;
    todayFullDate.textContent = dateString;
    document.getElementById('todo-date').textContent = dateString;
    
    // Set greeting based on time of day
    const hour = now.getHours();
    let greeting = "Good Evening!";
    if (hour < 12) greeting = "Good Morning!";
    else if (hour < 18) greeting = "Good Afternoon!";
    
    document.getElementById('greeting').textContent = greeting;
}

// Generate calendar for current month
function generateCalendar() {
    const year = tracker.currentDate.getFullYear();
    const month = tracker.currentDate.getMonth();
    
    // Update month display
    currentMonthEl.textContent = tracker.currentDate.toLocaleDateString('en-US', { 
        month: 'long', 
        year: 'numeric' 
    });
    
    // Clear calendar
    calendarDays.innerHTML = '';
    
    // Get first day of month
    const firstDay = new Date(year, month, 1);
    // Get last day of month
    const lastDay = new Date(year, month + 1, 0);
    // Get day of week for first day (0 = Sunday, 6 = Saturday)
    const firstDayIndex = firstDay.getDay();
    // Get total days in month
    const totalDays = lastDay.getDate();
    // Get total cells needed (6 weeks * 7 days)
    const totalCells = 42;
    
    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = firstDayIndex - 1; i >= 0; i--) {
        const day = prevMonthLastDay - i;
        const date = new Date(year, month - 1, day);
        createCalendarDay(date, 'empty');
    }
    
    // Current month days
    const today = new Date();
    const todayKey = tracker.getDateKey(today);
    
    for (let day = 1; day <= totalDays; day++) {
        const date = new Date(year, month, day);
        const dateKey = tracker.getDateKey(date);
        const isToday = dateKey === todayKey;
        const entriesCount = tracker.getEntriesCount(date);
        
        createCalendarDay(date, 'current', isToday, entriesCount);
    }
    
    // Next month days
    const nextMonthDays = totalCells - (firstDayIndex + totalDays);
    for (let day = 1; day <= nextMonthDays; day++) {
        const date = new Date(year, month + 1, day);
        createCalendarDay(date, 'empty');
    }
}

// Create a calendar day element
function createCalendarDay(date, type, isToday = false, entriesCount = 0) {
    const dayEl = document.createElement('div');
    dayEl.className = 'calendar-day';
    
    if (type === 'empty') {
        dayEl.classList.add('empty');
        dayEl.innerHTML = `<div class="day-number">${date.getDate()}</div>`;
        calendarDays.appendChild(dayEl);
        return;
    }
    
    if (isToday) {
        dayEl.classList.add('today');
    }
    
    if (entriesCount > 0) {
        dayEl.classList.add('has-entries');
    }
    
    dayEl.innerHTML = `
        <div class="day-number">${date.getDate()}</div>
        ${entriesCount > 0 ? `<div class="day-entries-count">${entriesCount} entry${entriesCount !== 1 ? 's' : ''}</div>` : ''}
    `;
    
    dayEl.addEventListener('click', () => {
        // Remove selected class from all days
        document.querySelectorAll('.calendar-day').forEach(day => {
            day.classList.remove('selected');
        });
        
        // Add selected class to clicked day
        dayEl.classList.add('selected');
        
        // Update selected date and show details
        tracker.selectedDate = date;
        showDateDetails(date);
    });
    
    calendarDays.appendChild(dayEl);
}

// Show details for selected date
function showDateDetails(date) {
    const dateKey = tracker.getDateKey(date);
    const entries = tracker.getEntries(date);
    
    // Update header
    selectedDayEl.textContent = date.toLocaleDateString('en-US', { weekday: 'long' });
    selectedDateEl.textContent = date.toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
    });
    
    // Update day stats
    updateDayStats(date, entries);
    
    // Update day entries
    updateDayEntries(date, entries);
}

// Update day statistics
function updateDayStats(date, entries) {
    const stats = {
        water: 0,
        steps: 0,
        exercise: 0,
        calories: 0,
        mood: null,
        todos: { completed: 0, total: 0 }
    };
    
    entries.forEach(entry => {
        switch (entry.type) {
            case 'water':
                stats.water += entry.amount || 1;
                break;
            case 'exercise':
                stats.exercise += entry.duration || 0;
                break;
            case 'food':
                stats.calories += entry.calories || 0;
                break;
            case 'mood':
                stats.mood = entry.mood;
                break;
            case 'todo':
                stats.todos.total++;
                if (entry.completed) stats.todos.completed++;
                break;
        }
    });
    
    const isToday = tracker.getDateKey(date) === tracker.getDateKey(new Date());
    const goals = tracker.dailyGoals;
    
    dayStatsEl.innerHTML = `
        <div class="stats-grid">
            <div class="stat-item">
                <div class="stat-label">
                    <i class="fas fa-tint"></i>
                    <span>Water</span>
                </div>
                <div class="stat-value">${stats.water} glass${stats.water !== 1 ? 'es' : ''}</div>
                ${isToday ? `<div class="stat-goal">Goal: ${goals.water}</div>` : ''}
            </div>
            <div class="stat-item">
                <div class="stat-label">
                    <i class="fas fa-running"></i>
                    <span>Exercise</span>
                </div>
                <div class="stat-value">${stats.exercise} min</div>
                ${isToday ? `<div class="stat-goal">Goal: ${goals.exercise}</div>` : ''}
            </div>
            <div class="stat-item">
                <div class="stat-label">
                    <i class="fas fa-apple-alt"></i>
                    <span>Calories</span>
                </div>
                <div class="stat-value">${stats.calories}</div>
                ${isToday ? `<div class="stat-goal">Goal: ${goals.calories}</div>` : ''}
            </div>
            <div class="stat-item">
                <div class="stat-label">
                    <i class="fas fa-tasks"></i>
                    <span>Todos</span>
                </div>
                <div class="stat-value">${stats.todos.completed}/${stats.todos.total}</div>
            </div>
            ${stats.mood ? `
                <div class="stat-item">
                    <div class="stat-label">
                        <i class="fas fa-smile"></i>
                        <span>Mood</span>
                    </div>
                    <div class="stat-value">${stats.mood}</div>
                </div>
            ` : ''}
        </div>
    `;
}

// Update day entries display
function updateDayEntries(date, entries) {
    if (entries.length === 0) {
        dayEntriesEl.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <h4>No Entries Yet</h4>
                <p>Add your first entry for this day using the "Add Entry" button</p>
            </div>
        `;
        return;
    }
    
    dayEntriesEl.innerHTML = `
        <div class="entries-header">
            <h4>${entries.length} Entr${entries.length !== 1 ? 'ies' : 'y'}</h4>
            <button class="btn-text" id="view-day-stats">View Details</button>
        </div>
        <div class="entries-list" id="selected-day-entries"></div>
    `;
    
    const entriesList = document.getElementById('selected-day-entries');
    
    // Filter entries if search is active
    const searchTerm = searchInput.value.toLowerCase();
    let filteredEntries = entries;
    if (searchTerm) {
        filteredEntries = entries.filter(entry => 
            JSON.stringify(entry).toLowerCase().includes(searchTerm)
        );
    }
    
    // Sort entries by time
    filteredEntries.sort((a, b) => {
        const timeA = a.time || '00:00';
        const timeB = b.time || '00:00';
        return timeA.localeCompare(timeB);
    });
    
    filteredEntries.forEach(entry => {
        const entryEl = document.createElement('div');
        entryEl.className = 'entry-item';
        entryEl.innerHTML = getEntryHTML(entry);
        entriesList.appendChild(entryEl);
        
        // Add delete button functionality
        const deleteBtn = entryEl.querySelector('.delete-entry');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm('Are you sure you want to delete this entry?')) {
                    tracker.deleteEntry(entry.id);
                    showDateDetails(tracker.selectedDate);
                    loadTodayData();
                    showNotification('Entry deleted successfully');
                }
            });
        }
    });
    
    // Add event listener for view stats button
    document.getElementById('view-day-stats').addEventListener('click', () => {
        showDayStatsModal(date, entries);
    });
}

// Get HTML for an entry
function getEntryHTML(entry) {
    const icons = {
        water: { icon: 'fa-tint', color: '#1D4ED8', bg: '#DBEAFE' },
        exercise: { icon: 'fa-running', color: '#166534', bg: '#DCFCE7' },
        food: { icon: 'fa-utensils', color: '#92400E', bg: '#FEF3C7' },
        todo: { icon: 'fa-tasks', color: '#3730A3', bg: '#E0E7FF' },
        mood: { icon: 'fa-smile', color: '#9D174D', bg: '#FCE7F3' },
        note: { icon: 'fa-sticky-note', color: '#4B5563', bg: '#F3F4F6' }
    };
    
    const typeInfo = icons[entry.type] || icons.note;
    
    let content = '';
    switch (entry.type) {
        case 'water':
            content = `Drank ${entry.amount || 1} glass${entry.amount !== 1 ? 'es' : ''} of water`;
            break;
        case 'exercise':
            content = `${entry.activity || 'Exercise'} for ${entry.duration} minutes`;
            if (entry.intensity) content += ` (${entry.intensity} intensity)`;
            break;
        case 'food':
            content = `${entry.meal || 'Meal'}: ${entry.description || ''}`;
            if (entry.calories) content += ` - ${entry.calories} calories`;
            break;
        case 'todo':
            content = entry.task || 'Task';
            if (entry.completed) content = `<s>${content}</s>`;
            break;
        case 'mood':
            content = `Mood: ${entry.mood || ''}`;
            if (entry.notes) content += ` - ${entry.notes}`;
            break;
        case 'note':
            content = entry.note || 'Note';
            break;
        default:
            content = entry.description || '';
    }
    
    return `
        <div class="entry-icon ${entry.type}" style="background: ${typeInfo.bg}; color: ${typeInfo.color};">
            <i class="fas ${typeInfo.icon}"></i>
        </div>
        <div class="entry-content">
            <div class="entry-title">${content}</div>
            ${entry.notes && entry.type !== 'mood' ? `<div class="entry-desc">${entry.notes}</div>` : ''}
        </div>
        <div class="entry-time">${entry.time || ''}</div>
        <button class="btn-icon delete-entry" style="margin-left: 8px;">
            <i class="fas fa-trash" style="color: var(--danger);"></i>
        </button>
    `;
}

// Show day stats modal
function showDayStatsModal(date, entries) {
    const stats = {
        water: 0,
        exercise: 0,
        calories: 0,
        moods: [],
        todos: { completed: 0, total: 0 }
    };
    
    entries.forEach(entry => {
        switch (entry.type) {
            case 'water':
                stats.water += entry.amount || 1;
                break;
            case 'exercise':
                stats.exercise += entry.duration || 0;
                break;
            case 'food':
                stats.calories += entry.calories || 0;
                break;
            case 'mood':
                stats.moods.push(entry.mood);
                break;
            case 'todo':
                stats.todos.total++;
                if (entry.completed) stats.todos.completed++;
                break;
        }
    });
    
    const moodSummary = stats.moods.length > 0 
        ? `Most common mood: ${getMostCommon(stats.moods)}`
        : 'No mood entries';
    
    statsModalContent.innerHTML = `
        <div class="day-stats-details">
            <div class="stats-summary">
                <h4>Summary for ${date.toLocaleDateString()}</h4>
                <p>Total entries: ${entries.length}</p>
            </div>
            
            <div class="stats-details">
                <div class="stat-detail">
                    <span>Water intake:</span>
                    <strong>${stats.water} glasses</strong>
                </div>
                <div class="stat-detail">
                    <span>Exercise time:</span>
                    <strong>${stats.exercise} minutes</strong>
                </div>
                <div class="stat-detail">
                    <span>Calories consumed:</span>
                    <strong>${stats.calories}</strong>
                </div>
                <div class="stat-detail">
                    <span>Todos completed:</span>
                    <strong>${stats.todos.completed}/${stats.todos.total}</strong>
                </div>
                <div class="stat-detail">
                    <span>Mood summary:</span>
                    <strong>${moodSummary}</strong>
                </div>
            </div>
            
            <div class="entries-by-type">
                <h5>Entries by Type</h5>
                <div class="type-distribution">
                    ${getEntriesByType(entries)}
                </div>
            </div>
        </div>
    `;
    
    statsModal.classList.add('active');
}

// Get most common value in array
function getMostCommon(arr) {
    return arr.sort((a,b) =>
        arr.filter(v => v === a).length - arr.filter(v => v === b).length
    ).pop();
}

// Get entries distribution by type
function getEntriesByType(entries) {
    const types = {};
    entries.forEach(entry => {
        types[entry.type] = (types[entry.type] || 0) + 1;
    });
    
    let html = '';
    for (const [type, count] of Object.entries(types)) {
        html += `
            <div class="type-item">
                <span class="type-name">${type}:</span>
                <span class="type-count">${count}</span>
            </div>
        `;
    }
    return html;
}

// Load today's data
function loadTodayData() {
    const today = new Date();
    const entries = tracker.getEntries(today);
    const stats = tracker.getTodayStats();
    const goals = tracker.dailyGoals;
    
    // Update progress bars
    updateProgressBar('water', stats.water, goals.water);
    updateProgressBar('steps', stats.steps, goals.steps);
    updateProgressBar('exercise', stats.exercise, goals.exercise);
    updateProgressBar('calories', stats.calories, goals.calories);
    
    // Update today's entries
    updateTodayEntries(entries);
    
    // Update streak display
    updateStreakDisplay();
}

// Update progress bar
function updateProgressBar(type, current, goal) {
    const progressEl = document.getElementById(`${type}-progress`);
    const valueEl = document.getElementById(`${type}-value`);
    
    if (!progressEl || !valueEl) return;
    
    const percentage = goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
    
    progressEl.style.width = `${percentage}%`;
    
    if (type === 'water') {
        valueEl.textContent = `${current}/${goal} glasses`;
    } else if (type === 'steps') {
        valueEl.textContent = `${current.toLocaleString()}/${goal.toLocaleString()} steps`;
    } else if (type === 'exercise') {
        valueEl.textContent = `${current}/${goal} minutes`;
    } else if (type === 'calories') {
        valueEl.textContent = `${current}/${goal} kcal`;
    }
}

// Update today's entries list
function updateTodayEntries(entries) {
    if (entries.length === 0) {
        todayEntriesList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-pencil-alt"></i>
                <h4>No Entries Today</h4>
                <p>Start tracking your day by adding your first entry</p>
            </div>
        `;
        return;
    }
    
    todayEntriesList.innerHTML = '';
    
    // Sort by time (newest first)
    entries.sort((a, b) => {
        const timeA = a.time || '00:00';
        const timeB = b.time || '00:00';
        return timeB.localeCompare(timeA);
    });
    
    // Show only last 5 entries
    const displayEntries = entries.slice(0, 5);
    
    displayEntries.forEach(entry => {
        const entryEl = document.createElement('div');
        entryEl.className = 'entry-item';
        entryEl.innerHTML = getEntryHTML(entry);
        todayEntriesList.appendChild(entryEl);
        
        // Add delete button functionality
        const deleteBtn = entryEl.querySelector('.delete-entry');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm('Are you sure you want to delete this entry?')) {
                    tracker.deleteEntry(entry.id);
                    loadTodayData();
                    showNotification('Entry deleted successfully');
                }
            });
        }
    });
    
    // Show "View All" button if there are more entries
    if (entries.length > 5) {
        const viewAllBtn = document.createElement('button');
        viewAllBtn.className = 'btn-text';
        viewAllBtn.textContent = `View all ${entries.length} entries`;
        viewAllBtn.style.marginTop = '16px';
        viewAllBtn.addEventListener('click', () => {
            // Switch to calendar tab and select today
            document.querySelector('[data-tab="calendar"]').click();
            const todayCell = document.querySelector('.calendar-day.today');
            if (todayCell) todayCell.click();
        });
        
        const container = document.createElement('div');
        container.style.textAlign = 'center';
        container.appendChild(viewAllBtn);
        todayEntriesList.appendChild(container);
    }
}

// Load To-Do List
function loadTodoList() {
    const todoList = tracker.getTodoList();
    
    todoSections.forEach(section => {
        const listElement = document.getElementById(`${section}-list`);
        if (listElement) {
            listElement.innerHTML = '';
            
            const items = todoList[section] || [];
            items.forEach((item, index) => {
                const todoItem = document.createElement('div');
                todoItem.className = 'todo-item';
                todoItem.innerHTML = `
                    <div class="todo-checkbox"></div>
                    <div class="todo-text">${item}</div>
                    <button class="btn-icon delete-todo" data-section="${section}" data-index="${index}">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                listElement.appendChild(todoItem);
                
                // Add checkbox functionality
                const checkbox = todoItem.querySelector('.todo-checkbox');
                const todoText = todoItem.querySelector('.todo-text');
                
                checkbox.addEventListener('click', function() {
                    this.classList.toggle('checked');
                    todoText.classList.toggle('completed');
                    
                    // Update in tracker
                    const currentItems = [...items];
                    tracker.updateTodoList(section, currentItems);
                });
                
                // Add delete functionality
                const deleteBtn = todoItem.querySelector('.delete-todo');
                deleteBtn.addEventListener('click', function() {
                    const section = this.dataset.section;
                    const index = parseInt(this.dataset.index);
                    const currentItems = [...todoList[section]];
                    currentItems.splice(index, 1);
                    tracker.updateTodoList(section, currentItems);
                    loadTodoList();
                    showNotification('Todo item deleted');
                });
            });
            
            // Add input for new items
            const addInput = document.createElement('input');
            addInput.type = 'text';
            addInput.className = 'add-todo-input';
            addInput.placeholder = `Add new ${section} item...`;
            addInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && addInput.value.trim()) {
                    const currentItems = [...items];
                    currentItems.push(addInput.value.trim());
                    tracker.updateTodoList(section, currentItems);
                    loadTodoList();
                    addInput.value = '';
                    showNotification('Todo item added');
                }
            });
            listElement.appendChild(addInput);
        }
    });
    
    // Add section item buttons
    document.querySelectorAll('.add-section-item').forEach(btn => {
        btn.addEventListener('click', function() {
            const section = this.dataset.section;
            const listElement = document.getElementById(`${section}-list`);
            const input = listElement.querySelector('.add-todo-input');
            input.focus();
        });
    });
}

// Load habits
function loadHabits() {
    habitsGrid.innerHTML = '';
    const habitsStats = tracker.getHabitsStats();
    
    // Update habit stats
    document.getElementById('habits-today').textContent = `${habitsStats.completedToday}/${habitsStats.totalHabits}`;
    document.getElementById('current-streak-count').textContent = `${habitsStats.currentStreak} days`;
    document.getElementById('best-streak-count').textContent = `${habitsStats.bestStreak} days`;
    
    if (tracker.habits.length === 0) {
        habitsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <h4>No Habits Yet</h4>
                <p>Create your first habit to start tracking daily</p>
            </div>
        `;
        return;
    }
    
    tracker.habits.forEach(habit => {
        const habitCard = document.createElement('div');
        habitCard.className = 'habit-card';
        habitCard.style.setProperty('--habit-color', habit.color);
        
        const progress = habit.completedToday ? 100 : 0;
        
        habitCard.innerHTML = `
            <div class="habit-header">
                <div class="habit-icon" style="background: ${habit.color};">
                    <i class="fas ${habit.icon}"></i>
                </div>
                <div class="habit-streak">
                    ${habit.streak} day${habit.streak !== 1 ? 's' : ''} 
                    ${habit.streak >= 7 ? '<span class="fire">🔥</span>' : ''}
                </div>
            </div>
            <div class="habit-title">${habit.name}</div>
            <div class="habit-desc">${habit.description}</div>
            
            <div class="habit-progress">
                <div class="habit-progress-info">
                    <span>Progress</span>
                    <span>${progress}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%; background: ${habit.color};"></div>
                </div>
            </div>
            
            <div class="habit-actions">
                <button class="habit-btn primary mark-habit" data-id="${habit.id}" ${habit.completedToday ? 'disabled' : ''}>
                    <i class="fas fa-check"></i>
                    ${habit.completedToday ? 'Completed Today' : 'Mark Complete'}
                </button>
                <button class="habit-btn secondary delete-habit" data-id="${habit.id}">
                    <i class="fas fa-trash"></i>
                    Delete
                </button>
            </div>
        `;
        
        habitsGrid.appendChild(habitCard);
    });
    
    // Add event listeners
    document.querySelectorAll('.mark-habit').forEach(btn => {
        btn.addEventListener('click', function() {
            const habitId = parseInt(this.dataset.id);
            if (tracker.markHabitComplete(habitId)) {
                loadHabits();
                showNotification('Habit marked as complete!');
            }
        });
    });
    
    document.querySelectorAll('.delete-habit').forEach(btn => {
        btn.addEventListener('click', function() {
            const habitId = parseInt(this.dataset.id);
            if (confirm('Are you sure you want to delete this habit?')) {
                tracker.deleteHabit(habitId);
                loadHabits();
                showNotification('Habit deleted');
            }
        });
    });
}

// Update streak display
function updateStreakDisplay() {
    const entries = tracker.getEntries(new Date());
    const hasEntriesToday = entries.length > 0;
    
    // Simple streak calculation based on consecutive days with entries
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 365; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        
        if (tracker.getEntries(date).length > 0) {
            streak++;
        } else {
            break;
        }
    }
    
    document.getElementById('user-streak').textContent = `Day ${streak} Streak${streak >= 7 ? ' 🔥' : ''}`;
}

// Initialize analytics
function initializeAnalytics() {
    // Create chart
    const ctx = document.getElementById('progress-chart').getContext('2d');
    
    // Get data for last 7 days
    const data = getAnalyticsData('week');
    
    if (window.progressChart) {
        window.progressChart.destroy();
    }
    
    window.progressChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Entries per Day',
                data: data.entries,
                borderColor: tracker.settings.themeColor || '#2563EB',
                backgroundColor: `${tracker.settings.themeColor || '#2563EB'}20`,
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
    
    // Update analytics stats
    updateAnalyticsStats(data);
}

// Get analytics data for period
function getAnalyticsData(period) {
    const today = new Date();
    const dates = [];
    const entries = [];
    
    let days = 7;
    if (period === 'month') days = 30;
    if (period === 'year') days = 365;
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        
        dates.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        entries.push(tracker.getEntriesCount(date));
    }
    
    return { labels: dates, entries };
}

// Update analytics stats
function updateAnalyticsStats(data) {
    // Calculate stats
    const totalEntries = data.entries.reduce((a, b) => a + b, 0);
    const activeDays = data.entries.filter(count => count > 0).length;
    const consistency = Math.round((activeDays / data.entries.length) * 100);
    
    // Calculate current streak
    let currentStreak = 0;
    const today = new Date();
    
    for (let i = 0; i >= -365; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        
        if (tracker.getEntriesCount(date) > 0) {
            currentStreak++;
        } else {
            break;
        }
    }
    
    // Update DOM
    document.getElementById('active-days').textContent = activeDays;
    document.getElementById('current-streak').textContent = `${currentStreak} days`;
    document.getElementById('best-streak').textContent = `${currentStreak} days`;
    document.getElementById('consistency').textContent = `${consistency}%`;
}

// Show entry form based on type
function showEntryForm(type) {
    const forms = {
        water: `
            <div class="entry-form-content">
                <h4>Log Water Intake</h4>
                <div class="form-group">
                    <label>Amount (glasses)</label>
                    <input type="number" id="water-amount" min="1" max="20" value="1" step="0.5">
                </div>
                <div class="form-group">
                    <label>Time</label>
                    <input type="time" id="water-time" value="${new Date().toTimeString().slice(0,5)}">
                </div>
                <div class="form-group">
                    <label>Notes (optional)</label>
                    <textarea id="water-notes" placeholder="Add any notes..."></textarea>
                </div>
            </div>
        `,
        exercise: `
            <div class="entry-form-content">
                <h4>Log Exercise</h4>
                <div class="form-group">
                    <label>Activity Type</label>
                    <select id="exercise-type">
                        <option>Running</option>
                        <option>Walking</option>
                        <option>Cycling</option>
                        <option>Gym Workout</option>
                        <option>Yoga</option>
                        <option>Swimming</option>
                        <option>Other</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Duration (minutes)</label>
                    <input type="number" id="exercise-duration" min="1" max="300" value="30">
                </div>
                <div class="form-group">
                    <label>Intensity</label>
                    <select id="exercise-intensity">
                        <option value="low">Low</option>
                        <option value="medium" selected>Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Notes (optional)</label>
                    <textarea id="exercise-notes" placeholder="Add any notes..."></textarea>
                </div>
            </div>
        `,
        food: `
            <div class="entry-form-content">
                <h4>Log Food</h4>
                <div class="form-group">
                    <label>Meal Type</label>
                    <div class="meal-type">
                        <button class="meal-btn ${type === 'food' ? 'active' : ''}" data-meal="breakfast">Breakfast</button>
                        <button class="meal-btn" data-meal="lunch">Lunch</button>
                        <button class="meal-btn" data-meal="dinner">Dinner</button>
                        <button class="meal-btn" data-meal="snack">Snack</button>
                    </div>
                    <input type="hidden" id="food-meal" value="breakfast">
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <input type="text" id="food-description" placeholder="e.g., Chicken salad, apple">
                </div>
                <div class="form-group">
                    <label>Calories (approx.)</label>
                    <input type="number" id="food-calories" min="1" value="300">
                </div>
                <div class="form-group">
                    <label>Notes (optional)</label>
                    <textarea id="food-notes" placeholder="Add any notes..."></textarea>
                </div>
            </div>
        `,
        todo: `
            <div class="entry-form-content">
                <h4>Add Todo</h4>
                <div class="form-group">
                    <label>Task Description</label>
                    <input type="text" id="todo-task" placeholder="What needs to be done?">
                </div>
                <div class="form-group">
                    <label>Priority</label>
                    <select id="todo-priority">
                        <option value="low">Low</option>
                        <option value="medium" selected>Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Completed</label>
                    <label class="switch">
                        <input type="checkbox" id="todo-completed">
                        <span class="slider"></span>
                    </label>
                </div>
            </div>
        `,
        mood: `
            <div class="entry-form-content">
                <h4>Log Mood</h4>
                <div class="form-group">
                    <label>How are you feeling?</label>
                    <div class="mood-selector">
                        <div class="mood-option" data-mood="😊 Happy">
                            <span>😊</span>
                            <span>Happy</span>
                        </div>
                        <div class="mood-option" data-mood="😐 Neutral">
                            <span>😐</span>
                            <span>Neutral</span>
                        </div>
                        <div class="mood-option" data-mood="😔 Sad">
                            <span>😔</span>
                            <span>Sad</span>
                        </div>
                        <div class="mood-option" data-mood="😴 Tired">
                            <span>😴</span>
                            <span>Tired</span>
                        </div>
                        <div class="mood-option" data-mood="😤 Stressed">
                            <span>😤</span>
                            <span>Stressed</span>
                        </div>
                        <div class="mood-option" data-mood="😌 Relaxed">
                            <span>😌</span>
                            <span>Relaxed</span>
                        </div>
                    </div>
                    <input type="hidden" id="mood-value" value="😊 Happy">
                </div>
                <div class="form-group">
                    <label>Notes (optional)</label>
                    <textarea id="mood-notes" placeholder="What's making you feel this way?"></textarea>
                </div>
            </div>
        `,
        note: `
            <div class="entry-form-content">
                <h4>Add Note</h4>
                <div class="form-group">
                    <label>Note</label>
                    <textarea id="note-content" placeholder="Write your note here..." rows="4"></textarea>
                </div>
            </div>
        `
    };
    
    entryForm.innerHTML = forms[type] || '';
    document.getElementById('modal-title').textContent = `Add ${type.charAt(0).toUpperCase() + type.slice(1)} Entry`;
    
    // Initialize meal type buttons if needed
    if (type === 'food') {
        document.querySelectorAll('.meal-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.meal-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                document.getElementById('food-meal').value = this.dataset.meal;
            });
        });
        
        // Select breakfast by default
        document.querySelector('.meal-btn[data-meal="breakfast"]').click();
    }
    
    // Initialize mood selector if needed
    if (type === 'mood') {
        document.querySelectorAll('.mood-option').forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.mood-option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                this.classList.add('selected');
                document.getElementById('mood-value').value = this.dataset.mood;
            });
        });
        
        // Select first mood by default
        document.querySelector('.mood-option').click();
    }
}

// Save entry
function saveEntry() {
    const activeType = document.querySelector('.entry-type.active').dataset.type;
    let entry = { type: activeType };
    
    switch (activeType) {
        case 'water':
            entry.amount = parseFloat(document.getElementById('water-amount').value) || 1;
            entry.time = document.getElementById('water-time').value;
            entry.notes = document.getElementById('water-notes').value.trim();
            break;
        case 'exercise':
            entry.activity = document.getElementById('exercise-type').value;
            entry.duration = parseInt(document.getElementById('exercise-duration').value) || 30;
            entry.intensity = document.getElementById('exercise-intensity').value;
            entry.notes = document.getElementById('exercise-notes').value.trim();
            break;
        case 'food':
            entry.meal = document.getElementById('food-meal').value;
            entry.description = document.getElementById('food-description').value.trim();
            entry.calories = parseInt(document.getElementById('food-calories').value) || 0;
            entry.notes = document.getElementById('food-notes').value.trim();
            break;
        case 'todo':
            entry.task = document.getElementById('todo-task').value.trim();
            entry.priority = document.getElementById('todo-priority').value;
            entry.completed = document.getElementById('todo-completed').checked;
            break;
        case 'mood':
            entry.mood = document.getElementById('mood-value').value;
            entry.notes = document.getElementById('mood-notes').value.trim();
            break;
        case 'note':
            entry.note = document.getElementById('note-content').value.trim();
            break;
    }
    
    // Validate required fields
    if ((activeType === 'todo' && !entry.task) || 
        (activeType === 'note' && !entry.note) ||
        (activeType === 'food' && !entry.description)) {
        alert('Please fill in all required fields');
        return;
    }
    
    // Add entry to tracker
    tracker.addEntry(entry);
    
    // Close modal
    addEntryModal.classList.remove('active');
    
    // Refresh displays
    showDateDetails(tracker.selectedDate);
    loadTodayData();
    
    // Show notification
    showNotification(`${activeType.charAt(0).toUpperCase() + activeType.slice(1)} entry added successfully!`);
    
    // Re-generate calendar to update entry counts
    generateCalendar();
}

// Set up event listeners
function setupEventListeners() {
    // Navigation tabs
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const tabId = link.dataset.tab;
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Show corresponding tab content
            tabContents.forEach(content => content.classList.remove('active'));
            document.getElementById(tabId).classList.add('active');
            
            // If switching to analytics, update chart
            if (tabId === 'analytics') {
                initializeAnalytics();
            }
        });
    });
    
    // Calendar navigation
    prevMonthBtn.addEventListener('click', () => {
        tracker.currentDate.setMonth(tracker.currentDate.getMonth() - 1);
        generateCalendar();
    });
    
    nextMonthBtn.addEventListener('click', () => {
        tracker.currentDate.setMonth(tracker.currentDate.getMonth() + 1);
        generateCalendar();
    });
    
    todayBtn.addEventListener('click', () => {
        tracker.currentDate = new Date();
        generateCalendar();
        
        // Select today
        const todayCell = document.querySelector('.calendar-day.today');
        if (todayCell) todayCell.click();
    });
    
    // Add entry modal
    quickAddBtn.addEventListener('click', () => {
        addEntryModal.classList.add('active');
        showEntryForm('water');
    });
    
    // Quick log buttons
    quickLogBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.type;
            addEntryModal.classList.add('active');
            showEntryForm(type);
        });
    });
    
    // Add stat buttons
    addStatBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.type;
            addEntryModal.classList.add('active');
            showEntryForm(type);
        });
    });
    
    // Entry type selection
    entryTypes.forEach(type => {
        type.addEventListener('click', () => {
            entryTypes.forEach(t => t.classList.remove('active'));
            type.classList.add('active');
            showEntryForm(type.dataset.type);
        });
    });
    
    // Save entry
    saveEntryBtn.addEventListener('click', saveEntry);
    
    // Close modals
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (e.target === btn || e.target.classList.contains('close-modal')) {
                addEntryModal.classList.remove('active');
                voiceModal.classList.remove('active');
                statsModal.classList.remove('active');
                addHabitModal.classList.remove('active');
                changePinModal.classList.remove('active');
            }
        });
    });
    
    // Add habit modal
    addHabitBtn.addEventListener('click', () => {
        addHabitModal.classList.add('active');
        
        // Set up icon selector
        document.querySelectorAll('.icon-option').forEach(icon => {
            icon.addEventListener('click', function() {
                document.querySelectorAll('.icon-option').forEach(i => i.classList.remove('selected'));
                this.classList.add('selected');
                document.getElementById('habit-icon').value = this.dataset.icon;
            });
        });
        
        // Set up color selector
        document.querySelectorAll('.color-selector .color-option').forEach(color => {
            color.addEventListener('click', function() {
                document.querySelectorAll('.color-selector .color-option').forEach(c => c.classList.remove('selected'));
                this.classList.add('selected');
                document.getElementById('habit-color').value = this.dataset.color;
            });
        });
        
        // Select first options by default
        document.querySelector('.icon-option').click();
        document.querySelector('.color-selector .color-option').click();
    });
    
    // Save habit
    saveHabitBtn.addEventListener('click', () => {
        const habit = {
            name: document.getElementById('habit-name').value.trim(),
            description: document.getElementById('habit-desc').value.trim(),
            category: document.getElementById('habit-category').value,
            icon: document.getElementById('habit-icon').value,
            color: document.getElementById('habit-color').value,
            target: parseInt(document.getElementById('habit-target').value) || 1
        };
        
        if (!habit.name) {
            alert('Please enter a habit name');
            return;
        }
        
        tracker.addHabit(habit);
        addHabitModal.classList.remove('active');
        loadHabits();
        showNotification('Habit added successfully!');
        
        // Clear form
        document.getElementById('habit-name').value = '';
        document.getElementById('habit-desc').value = '';
    });
    
    // Change PIN
    changePinBtn.addEventListener('click', () => {
        changePinModal.classList.add('active');
    });
    
    confirmPinChangeBtn.addEventListener('click', () => {
        const currentPin = document.getElementById('current-pin').value;
        const newPin = document.getElementById('new-pin').value;
        const confirmNewPin = document.getElementById('confirm-new-pin').value;
        
        if (!currentPin || !newPin || !confirmNewPin) {
            pinChangeError.textContent = 'Please fill in all fields';
            return;
        }
        
        if (newPin.length !== 4 || !/^\d+$/.test(newPin)) {
            pinChangeError.textContent = 'PIN must be 4 digits';
            return;
        }
        
        if (newPin !== confirmNewPin) {
            pinChangeError.textContent = 'PINs do not match';
            return;
        }
        
        if (!tracker.verifyPin(currentPin)) {
            pinChangeError.textContent = 'Current PIN is incorrect';
            return;
        }
        
        tracker.setPin(newPin);
        changePinModal.classList.remove('active');
        showNotification('PIN changed successfully!');
        
        // Clear form
        document.getElementById('current-pin').value = '';
        document.getElementById('new-pin').value = '';
        document.getElementById('confirm-new-pin').value = '';
        pinChangeError.textContent = '';
    });
    
    // Search functionality
    searchInput.addEventListener('input', () => {
        if (document.getElementById('calendar').classList.contains('active')) {
            showDateDetails(tracker.selectedDate);
        }
    });
    
    // Settings
    document.getElementById('username-input').addEventListener('change', function() {
        tracker.updateSettings({ username: this.value });
        document.getElementById('username').textContent = this.value;
        showNotification('Username updated');
    });
    
    document.getElementById('auto-lock').value = tracker.settings.autoLock || '5';
    document.getElementById('auto-lock').addEventListener('change', function() {
        tracker.updateSettings({ autoLock: this.value });
        tracker.resetInactivityTimer();
        showNotification('Auto-lock setting updated');
    });
    
    document.getElementById('water-goal').value = tracker.dailyGoals.water;
    document.getElementById('steps-goal').value = tracker.dailyGoals.steps;
    document.getElementById('exercise-goal').value = tracker.dailyGoals.exercise;
    document.getElementById('calories-goal').value = tracker.dailyGoals.calories;
    
    document.getElementById('save-goals').addEventListener('click', () => {
        const goals = {
            water: parseInt(document.getElementById('water-goal').value) || 8,
            steps: parseInt(document.getElementById('steps-goal').value) || 10000,
            exercise: parseInt(document.getElementById('exercise-goal').value) || 45,
            calories: parseInt(document.getElementById('calories-goal').value) || 2000
        };
        
        tracker.updateGoals(goals);
        loadTodayData();
        showNotification('Daily goals updated');
    });
    
    document.getElementById('notifications-toggle').checked = tracker.settings.notifications;
    document.getElementById('notifications-toggle').addEventListener('change', function() {
        tracker.updateSettings({ notifications: this.checked });
        showNotification(`Notifications ${this.checked ? 'enabled' : 'disabled'}`);
    });
    
    document.getElementById('reminder-frequency').value = tracker.settings.reminderFrequency || '2';
    document.getElementById('reminder-frequency').addEventListener('change', function() {
        tracker.updateSettings({ reminderFrequency: this.value });
        showNotification('Reminder frequency updated');
    });
    
    document.getElementById('dark-mode-toggle').checked = tracker.settings.darkMode;
    document.getElementById('dark-mode-toggle').addEventListener('change', function() {
        tracker.updateSettings({ darkMode: this.checked });
        tracker.applyTheme();
        showNotification(`Dark mode ${this.checked ? 'enabled' : 'disabled'}`);
    });
    
    // Theme color picker
    document.querySelectorAll('.color-picker .color-option').forEach(color => {
        if (color.dataset.color === tracker.settings.themeColor) {
            color.classList.add('selected');
        }
        
        color.addEventListener('click', function() {
            const colorValue = this.dataset.color;
            tracker.updateSettings({ themeColor: colorValue });
            tracker.applyTheme();
            document.querySelectorAll('.color-picker .color-option').forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
            showNotification('Theme color updated');
        });
    });
    
    // Export data
    document.getElementById('export-data').addEventListener('click', () => {
        const data = tracker.exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dailyprogress-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showNotification('Data exported successfully');
    });
    
    // Import data
    document.getElementById('import-data').addEventListener('click', () => {
        document.getElementById('import-file').click();
    });
    
    document.getElementById('import-file').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            if (tracker.importData(e.target.result)) {
                showNotification('Data imported successfully');
                location.reload();
            } else {
                alert('Error importing data. Please check the file format.');
            }
        };
        reader.readAsText(file);
        this.value = '';
    });
    
    // Clear all data
    document.getElementById('clear-data').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all data? This cannot be undone!')) {
            tracker.clearAllData();
            showNotification('All data cleared');
            setTimeout(() => location.reload(), 1000);
        }
    });
    
    // To-Do List actions
    document.getElementById('save-todo-template').addEventListener('click', () => {
        const todoList = tracker.getTodoList();
        localStorage.setItem('dailyProgressTodoTemplate', JSON.stringify(todoList));
        showNotification('To-Do template saved');
    });
    
    document.getElementById('load-template').addEventListener('click', () => {
        const template = localStorage.getItem('dailyProgressTodoTemplate');
        if (template) {
            const todoList = JSON.parse(template);
            Object.keys(todoList).forEach(section => {
                tracker.updateTodoList(section, todoList[section]);
            });
            loadTodoList();
            showNotification('To-Do template loaded');
        } else {
            alert('No saved template found');
        }
    });
    
    document.getElementById('clear-todo').addEventListener('click', () => {
        if (confirm('Clear all items in the To-Do list?')) {
            const emptyList = {
                goals: [], answers: [], attention: [], experience: [], topo: [],
                supering: [], matter: [], leaves: [], harder: [], mixte: []
            };
            Object.keys(emptyList).forEach(section => {
                tracker.updateTodoList(section, emptyList[section]);
            });
            loadTodoList();
            showNotification('To-Do list cleared');
        }
    });
    
    // Analytics period change
    analyticsPeriod.addEventListener('change', () => {
        const period = analyticsPeriod.value;
        const data = getAnalyticsData(period);
        
        window.progressChart.data.labels = data.labels;
        window.progressChart.data.datasets[0].data = data.entries;
        window.progressChart.update();
        
        updateAnalyticsStats(data);
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + N to add new entry
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            quickAddBtn.click();
        }
        
        // Escape to close modals
        if (e.key === 'Escape') {
            addEntryModal.classList.remove('active');
            voiceModal.classList.remove('active');
            statsModal.classList.remove('active');
            addHabitModal.classList.remove('active');
            changePinModal.classList.remove('active');
        }
    });
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    // Add styles for notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10B981;
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    // Add animation keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add some extra CSS for dark mode
const darkModeCSS = `
    .dark-mode {
        --bg-light: #1F2937;
        --bg-white: #111827;
        --text-dark: #F9FAFB;
        --text-light: #D1D5DB;
        --border: #374151;
        --shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.3), 0 1px 2px 0 rgba(0, 0, 0, 0.2);
        --shadow-lg: 0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2);
    }
    
    .dark-mode .security-container {
        background: rgba(31, 41, 55, 0.95);
        color: white;
    }
    
    .dark-mode .security-header p {
        color: #D1D5DB;
    }
    
    .dark-mode .pin-container p {
        color: #D1D5DB;
    }
    
    .dark-mode .pin-key {
        background: #374151;
        color: white;
        border-color: #4B5563;
    }
    
    .dark-mode .todo-section {
        background: rgba(55, 65, 81, 0.3);
    }
    
    .dark-mode .add-todo-input {
        background: transparent;
        color: white;
    }
`;

// Add dark mode CSS to document
const darkModeStyle = document.createElement('style');
darkModeStyle.textContent = darkModeCSS;
document.head.appendChild(darkModeStyle);