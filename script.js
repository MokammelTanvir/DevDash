// Theme Management with Settings Dropdown
const themeToggle = document.getElementById('theme-toggle');
const settingsBtn = document.getElementById('settings-btn');
const themeDropdown = document.getElementById('theme-dropdown');
const html = document.documentElement;
const themeButtons = themeDropdown ? themeDropdown.querySelectorAll('button[data-theme]') : [];

function setTheme(mode) {
    if (mode === 'device') {
        localStorage.setItem('theme', 'device');
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            html.classList.add('dark');
        } else {
            html.classList.remove('dark');
        }
    } else if (mode === 'dark') {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    } else {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    }
}

// Load saved theme or default to light
let savedTheme = localStorage.getItem('theme') || 'light';
setTheme(savedTheme);

// Listen for system theme changes if device mode
if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (localStorage.getItem('theme') === 'device') {
            setTheme('device');
        }
    });
}

// Theme toggle button: just toggles dark/light
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const isDark = html.classList.contains('dark');
        if (isDark) {
            setTheme('light');
        } else {
            setTheme('dark');
        }
    });
}

// Settings gear shows theme dropdown
if (settingsBtn && themeDropdown) {
    settingsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        themeDropdown.classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
        if (!themeDropdown.contains(e.target) && e.target !== settingsBtn) {
            themeDropdown.classList.add('hidden');
        }
    });
    themeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const mode = btn.getAttribute('data-theme');
            setTheme(mode);
            themeDropdown.classList.add('hidden');
        });
    });
}

// Editable Name in Greeting
const editableName = document.getElementById('editable-name');
const nameInput = document.getElementById('name-input');
const greetingPrefix = document.getElementById('greeting-prefix');
const greetingEmoji = document.getElementById('greeting-emoji');

function getGreetingParts() {
    const now = new Date();
    const hour = now.getHours();
    if (hour < 12) return ["Good Morning, ", "🌅"];
    else if (hour < 17) return ["Good Afternoon, ", "☀️"];
    else if (hour < 21) return ["Good Evening, ", "🌆"];
    else return ["Good Night, ", "🌙"];
}

function updateGreeting() {
    const [prefix, emoji] = getGreetingParts();
    greetingPrefix.textContent = prefix;
    greetingEmoji.textContent = emoji;
    // Set name from localStorage or default
    const savedName = localStorage.getItem('dashboardName') || 'Developer';
    editableName.textContent = savedName;
    nameInput.value = savedName;
}

// Inline edit logic
editableName.addEventListener('click', () => {
    editableName.classList.add('hidden');
    nameInput.classList.remove('hidden');
    nameInput.focus();
    nameInput.select();
});
editableName.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        editableName.click();
    }
});
nameInput.addEventListener('blur', () => {
    saveName();
});
nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        saveName();
    } else if (e.key === 'Escape') {
        nameInput.classList.add('hidden');
        editableName.classList.remove('hidden');
    }
});
function saveName() {
    let newName = nameInput.value.trim() || 'Developer';
    editableName.textContent = newName;
    localStorage.setItem('dashboardName', newName);
    nameInput.value = newName;
    nameInput.classList.add('hidden');
    editableName.classList.remove('hidden');
}

// Update Date and Time
function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    document.getElementById('datetime').textContent = now.toLocaleDateString('en-US', options);
}

// Motivational Quotes
const quotes = [
    '"Code is like humor. When you have to explain it, it\'s bad." - Cory House',
    '"First, solve the problem. Then, write the code." - John Johnson',
    '"Experience is the name everyone gives to their mistakes." - Oscar Wilde',
    '"In order to be irreplaceable, one must always be different." - Coco Chanel',
    '"Java is to JavaScript what car is to Carpet." - Chris Heilmann',
    '"Talk is cheap. Show me the code." - Linus Torvalds',
    '"The best error message is the one that never shows up." - Thomas Fuchs',
    '"Debugging is twice as hard as writing the code in the first place." - Brian Kernighan'
];

function updateQuote() {
    const quoteElement = document.getElementById('quote');
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    quoteElement.textContent = randomQuote;
}

// Dev Tips
const devTips = [
    "Use meaningful variable names. Your future self will thank you!",
    "Comment your code as if the person maintaining it is a violent psychopath who knows where you live.",
    "Always backup your work. Git is your friend!",
    "Test early, test often. Bugs are easier to fix when caught early.",
    "Don't repeat yourself (DRY). Write reusable functions!",
    "Keep your functions small and focused on a single task.",
    "Use version control for everything, even small projects."
];

function updateDevTip() {
    const tipElement = document.getElementById('dev-tip');
    const randomTip = devTips[Math.floor(Math.random() * devTips.length)];
    tipElement.textContent = randomTip;
}

// Search Functionality
const searchBar = document.getElementById('search-bar');

searchBar.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const query = searchBar.value.trim();
        if (query) {
            // Open Google search in new tab
            window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
            searchBar.value = '';
        }
    }
});

// TODO List Functionality
const todoInput = document.getElementById('todo-input');
const addTodoBtn = document.getElementById('add-todo');
const todoList = document.getElementById('todo-list');
const clearCompletedBtn = document.getElementById('clear-completed');
let todos = JSON.parse(localStorage.getItem('todos')) || [];

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function createTodoElement(todo, index) {
    const todoDiv = document.createElement('div');
    todoDiv.className = `todo-item flex items-center p-2 rounded-lg ${todo.completed ? 'completed' : ''}`;
    
    // Create elements separately to avoid XSS issues
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.className = 'mr-2 rounded text-primary focus:ring-primary';
    checkbox.onchange = () => toggleTodo(index);
    
    const textSpan = document.createElement('span');
    textSpan.className = `flex-1 text-sm ${todo.completed ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-white'}`;
    textSpan.textContent = todo.text;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'text-red-500 hover:text-red-700 ml-2';
    deleteBtn.onclick = () => deleteTodo(index);
    deleteBtn.innerHTML = '<i class="fas fa-trash text-xs"></i>';
    
    todoDiv.appendChild(checkbox);
    todoDiv.appendChild(textSpan);
    todoDiv.appendChild(deleteBtn);
    
    return todoDiv;
}

function renderTodos() {
    todoList.innerHTML = '';
    todos.forEach((todo, index) => {
        todoList.appendChild(createTodoElement(todo, index));
    });
}

function addTodo() {
    const text = todoInput.value.trim();
    if (text) {
        todos.push({ text, completed: false });
        todoInput.value = '';
        saveTodos();
        renderTodos();
    }
}

function toggleTodo(index) {
    todos[index].completed = !todos[index].completed;
    saveTodos();
    renderTodos();
}

function deleteTodo(index) {
    todos.splice(index, 1);
    saveTodos();
    renderTodos();
}

function clearCompleted() {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    renderTodos();
}

// Add event listeners with error checking
if (addTodoBtn) addTodoBtn.addEventListener('click', addTodo);
if (todoInput) {
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });
}
if (clearCompletedBtn) clearCompletedBtn.addEventListener('click', clearCompleted);

// Enhanced Pomodoro Timer with Sound and Break Notifications
let timerInterval;
let timeLeft = 25 * 60; // 25 minutes in seconds
let isRunning = false;
let isBreakTime = false;
let currentMode = 'focus'; // 'focus' or 'break'

const timerDisplay = document.getElementById('timer-display');
const timerModeLabel = document.getElementById('timer-mode-label');
const timerStatus = document.getElementById('timer-status');
const timerPhase = document.getElementById('timer-phase');
const startBtn = document.getElementById('timer-start');
const pauseBtn = document.getElementById('timer-pause');
const resetBtn = document.getElementById('timer-reset');

// Simple beep sound function as fallback
function playBeep() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
        console.log('Audio not available');
    }
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Update colors based on mode - better visibility in dark mode
    if (currentMode === 'focus') {
        timerDisplay.className = 'text-3xl font-mono font-bold mb-2 text-green-600 dark:text-green-300';
    } else {
        timerDisplay.className = 'text-3xl font-mono font-bold mb-2 text-blue-600 dark:text-blue-300';
    }
}

function updateTimerUI() {
    if (currentMode === 'focus') {
        timerModeLabel.textContent = 'Focus Timer';
        timerPhase.textContent = isRunning ? 'Stay focused! 🎯' : 'Click Start to begin focus session';
        timerStatus.textContent = isRunning ? 'Running' : 'Ready';
        timerStatus.className = `text-xs px-2 py-1 rounded ${isRunning ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-200' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`;
    } else {
        timerModeLabel.textContent = 'Break Timer';
        timerPhase.textContent = isRunning ? 'Take a break! ☕' : 'Break time - relax and recharge';
        timerStatus.textContent = isRunning ? 'Break Active' : 'Ready';
        timerStatus.className = `text-xs px-2 py-1 rounded ${isRunning ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-200' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`;
    }
}

function showNotification(title, message) {
    // Try to show browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body: message,
            icon: '/favicon.ico'
        });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                new Notification(title, {
                    body: message,
                    icon: '/favicon.ico'
                });
            }
        });
    }
    
    // Also show alert as fallback
    alert(`${title}\n${message}`);
}

function startTimer() {
    if (!isRunning && timerDisplay && startBtn) {
        isRunning = true;
        updateTimerUI();
        
        timerInterval = setInterval(() => {
            timeLeft--;
            updateTimerDisplay();
            
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                isRunning = false;
                
                // Play sound notification
                playBeep();
                
                if (currentMode === 'focus') {
                    // Focus session completed
                    showNotification('🎉 Focus Session Complete!', 'Great work! Time for a 5-minute break.');
                    
                    // Switch to break mode
                    currentMode = 'break';
                    timeLeft = 5 * 60; // 5 minutes break
                    
                } else {
                    // Break completed
                    showNotification('⏰ Break Over!', 'Break time is over. Ready for another focus session?');
                    
                    // Switch back to focus mode
                    currentMode = 'focus';
                    timeLeft = 25 * 60; // 25 minutes focus
                }
                
                updateTimerDisplay();
                updateTimerUI();
            }
        }, 1000);
    }
}

function pauseTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    isRunning = false;
    updateTimerUI();
}

function resetTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    isRunning = false;
    
    if (currentMode === 'focus') {
        timeLeft = 25 * 60;
    } else {
        timeLeft = 5 * 60;
    }
    
    updateTimerDisplay();
    updateTimerUI();
}

// Add event listeners with error checking
if (startBtn) startBtn.addEventListener('click', startTimer);
if (pauseBtn) pauseBtn.addEventListener('click', pauseTimer);
if (resetBtn) resetBtn.addEventListener('click', resetTimer);

// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl+K for search focus
    if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        searchBar.focus();
    }
    
    // Ctrl+Shift+T for theme toggle
    if (e.ctrlKey && e.shiftKey && e.key === 'T') {
        e.preventDefault();
        themeToggle.click();
    }
    
    // Space for timer toggle (when not in input fields)
    if (e.key === ' ' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault();
        if (isRunning) {
            pauseTimer();
        } else {
            startTimer();
        }
    }
});

// Background Particles
function initParticles() {
    if (typeof tsParticles !== 'undefined') {
        tsParticles.load("tsparticles", {
            background: {
                color: {
                    value: "transparent",
                },
            },
            fpsLimit: 120,
            interactivity: {
                events: {
                    onClick: {
                        enable: true,
                        mode: "push",
                    },
                    onHover: {
                        enable: true,
                        mode: "repulse",
                    },
                    resize: true,
                },
                modes: {
                    push: {
                        quantity: 4,
                    },
                    repulse: {
                        distance: 100,
                        duration: 0.4,
                    },
                },
            },
            particles: {
                color: {
                    value: "#4F46E5",
                },
                links: {
                    color: "#4F46E5",
                    distance: 150,
                    enable: true,
                    opacity: 0.2,
                    width: 1,
                },
                collisions: {
                    enable: true,
                },
                move: {
                    direction: "none",
                    enable: true,
                    outModes: {
                        default: "bounce",
                    },
                    random: false,
                    speed: 1,
                    straight: false,
                },
                number: {
                    density: {
                        enable: true,
                        area: 800,
                    },
                    value: 40,
                },
                opacity: {
                    value: 0.3,
                },
                shape: {
                    type: "circle",
                },
                size: {
                    value: { min: 1, max: 3 },
                },
            },
            detectRetina: true,
        });
    }
}

// Add fade-in animation to elements
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('Dashboard initializing...');
    
    updateGreeting();
    updateDateTime();
    updateQuote();
    updateDevTip();
    
    // Initialize timer
    if (timerDisplay) {
        updateTimerDisplay();
        updateTimerUI();
        console.log('Timer initialized');
    }
    
    // Initialize todos
    if (todoList) {
        renderTodos();
        console.log('TODO list initialized');
    }
    
    // Initialize particles
    initParticles();
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
    
    // Update greeting on time change
    setInterval(updateGreeting, 60000);
    // Update time every minute
    setInterval(updateDateTime, 60000);
    // Update quote every hour
    setInterval(updateQuote, 3600000);
    // Update dev tip every 30 minutes
    setInterval(updateDevTip, 1800000);
    
    // Add fade-in animations
    document.querySelectorAll('.fade-in').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});
