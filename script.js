// Theme Management with Settings Dropdown
const themeToggle = document.getElementById('theme-toggle');
const settingsBtn = document.getElementById('settings-btn');
const themeDropdown = document.getElementById('theme-dropdown');
const html = document.documentElement;
const themeButtons = themeDropdown ? themeDropdown.querySelectorAll('button[data-theme]') : [];

// Safe localStorage access with error handling
function safeLocalStorage() {
    try {
        return localStorage;
    } catch (e) {
        console.log('LocalStorage not available:', e);
        // Return a mock localStorage object
        return {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
            clear: () => {}
        };
    }
}

const storage = safeLocalStorage();

// Global error handling
window.addEventListener('error', (e) => {
    console.error('Global error caught:', e.error);
    showErrorNotification('An error occurred', 'Please refresh the page if issues persist');
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    showErrorNotification('Network Error', 'Some features may not work properly');
});

function showErrorNotification(title, message) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg z-50 max-w-sm';
    notification.innerHTML = `
        <div class="font-semibold">${title}</div>
        <div class="text-sm opacity-90">${message}</div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

function setTheme(mode) {
    if (mode === 'device') {
        try {
            storage.setItem('theme', 'device');
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                html.classList.add('dark');
            } else {
                html.classList.remove('dark');
            }
        } catch (e) {
            console.log('Error setting device theme:', e);
        }
    } else if (mode === 'dark') {
        html.classList.add('dark');
        try {
            storage.setItem('theme', 'dark');
        } catch (e) {
            console.log('Error setting dark theme:', e);
        }
    } else {
        html.classList.remove('dark');
        try {
            storage.setItem('theme', 'light');
        } catch (e) {
            console.log('Error setting light theme:', e);
        }
    }
}

// Load saved theme or default to light
let savedTheme = 'light';
try {
    savedTheme = storage.getItem('theme') || 'light';
} catch (e) {
    console.log('Error loading theme:', e);
}
setTheme(savedTheme);

// Listen for system theme changes if device mode
if (window.matchMedia) {
    try {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
            try {
                if (storage.getItem('theme') === 'device') {
                    setTheme('device');
                }
            } catch (err) {
                console.log('Error checking saved theme:', err);
            }
        });
    } catch (e) {
        console.log('Error setting up media query listener:', e);
    }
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
    try {
        const [prefix, emoji] = getGreetingParts();
        if (greetingPrefix) greetingPrefix.textContent = prefix;
        if (greetingEmoji) greetingEmoji.textContent = emoji;
        
        // Set name from localStorage or default
        const savedName = storage.getItem('dashboardName') || 'Developer';
        if (editableName) editableName.textContent = savedName;
        if (nameInput) nameInput.value = savedName;
    } catch (e) {
        console.log('Error updating greeting:', e);
    }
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
    try {
        let newName = nameInput.value.trim() || 'Developer';
        if (editableName) editableName.textContent = newName;
        storage.setItem('dashboardName', newName);
        if (nameInput) nameInput.value = newName;
        if (nameInput) nameInput.classList.add('hidden');
        if (editableName) editableName.classList.remove('hidden');
    } catch (e) {
        console.log('Error saving name:', e);
    }
}

// Update Date and Time
function updateDateTime() {
    try {
        const datetimeElement = document.getElementById('datetime');
        if (datetimeElement) {
            const now = new Date();
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            };
            datetimeElement.textContent = now.toLocaleDateString('en-US', options);
        }
    } catch (e) {
        console.log('Error updating date/time:', e);
    }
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
    try {
        const quoteElement = document.getElementById('quote');
        if (quoteElement) {
            const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
            quoteElement.textContent = randomQuote;
        }
    } catch (e) {
        console.log('Error updating quote:', e);
    }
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
    try {
        const tipElement = document.getElementById('dev-tip');
        if (tipElement) {
            const randomTip = devTips[Math.floor(Math.random() * devTips.length)];
            tipElement.textContent = randomTip;
        }
    } catch (e) {
        console.log('Error updating dev tip:', e);
    }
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
let todos = [];

// Load todos safely
try {
    todos = JSON.parse(storage.getItem('todos')) || [];
} catch (e) {
    console.log('Error loading todos:', e);
    todos = [];
}

function saveTodos() {
    try {
        storage.setItem('todos', JSON.stringify(todos));
    } catch (e) {
        console.log('Error saving todos:', e);
    }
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
        // Check if AudioContext is available
        if (typeof window.AudioContext === 'undefined' && typeof window.webkitAudioContext === 'undefined') {
            console.log('AudioContext not available');
            return;
        }
        
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Check if audioContext is in suspended state and resume it
        if (audioContext.state === 'suspended') {
            audioContext.resume().then(() => {
                createBeepSound(audioContext);
            }).catch(e => {
                console.log('Could not resume audio context:', e);
            });
        } else {
            createBeepSound(audioContext);
        }
    } catch (e) {
        console.log('Audio not available:', e);
    }
}

function createBeepSound(audioContext) {
    try {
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
        console.log('Error creating beep sound:', e);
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
    // Try to show browser notification with better error handling
    try {
        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                new Notification(title, {
                    body: message,
                    icon: 'icon48.png',
                    silent: false
                });
            } else if (Notification.permission === 'default') {
                Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                        new Notification(title, {
                            body: message,
                            icon: 'icon48.png',
                            silent: false
                        });
                    } else {
                        console.log('Notification permission denied');
                        showFallbackNotification(title, message);
                    }
                }).catch(e => {
                    console.log('Error requesting notification permission:', e);
                    showFallbackNotification(title, message);
                });
            } else {
                console.log('Notification permission denied');
                showFallbackNotification(title, message);
            }
        } else {
            console.log('Notifications not supported');
            showFallbackNotification(title, message);
        }
    } catch (e) {
        console.log('Error showing notification:', e);
        showFallbackNotification(title, message);
    }
}

function showFallbackNotification(title, message) {
    // Show a visual notification in the UI instead of alert
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-primary text-white px-4 py-3 rounded-lg shadow-lg z-50 max-w-sm';
    notification.innerHTML = `
        <div class="font-semibold">${title}</div>
        <div class="text-sm opacity-90">${message}</div>
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 4 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 4000);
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
    
    // Space for timer toggle (when not interacting with a focusable UI element)
    const interactiveTags = ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'];
    if (e.key === ' ' && !interactiveTags.includes(e.target.tagName) && !e.target.isContentEditable) {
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
    try {
        if (typeof tsParticles !== 'undefined' && tsParticles.load) {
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
            }).catch(e => {
                console.log('Error initializing particles:', e);
            });
        } else {
            console.log('tsParticles library not loaded');
        }
    } catch (e) {
        console.log('Error in initParticles:', e);
    }
}

// Lottie Animation Error Handling
function initLottieAnimation() {
    try {
        const lottiePlayer = document.querySelector('lottie-player');
        if (lottiePlayer) {
            lottiePlayer.addEventListener('error', (e) => {
                console.log('Lottie animation failed to load:', e);
                // Hide the mascot if animation fails
                const mascot = document.getElementById('floating-mascot');
                if (mascot) {
                    mascot.style.display = 'none';
                }
            });
            
            lottiePlayer.addEventListener('ready', () => {
                console.log('Lottie animation loaded successfully');
            });
        }
    } catch (e) {
        console.log('Error initializing Lottie animation:', e);
    }
}

// Add fade-in animation to elements
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

let observer;
try {
    observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
} catch (e) {
    console.log('IntersectionObserver not supported:', e);
    // Fallback: show all elements immediately
    observer = {
        observe: function() {},
        disconnect: function() {}
    };
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('Dashboard initializing...');
    
    try {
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
        
        // Initialize particles with delay to ensure libraries are loaded
        setTimeout(() => {
            initParticles();
        }, 100);
        
        // Initialize Lottie animation with error handling
        setTimeout(() => {
            initLottieAnimation();
        }, 200);
        
        // Request notification permission (only if in secure context)
        if ('Notification' in window && Notification.permission === 'default' && window.isSecureContext) {
            Notification.requestPermission().catch(e => {
                console.log('Could not request notification permission:', e);
            });
        }
        
        // Update greeting on time change
        setInterval(updateGreeting, 60000);
        // Update time every minute
        setInterval(updateDateTime, 60000);
        // Update quote every hour
        setInterval(updateQuote, 3600000);
        // Update dev tip every 30 minutes
        setInterval(updateDevTip, 1800000);
        
        // Add fade-in animations with error handling
        const fadeElements = document.querySelectorAll('.fade-in');
        if (fadeElements.length > 0) {
            fadeElements.forEach(el => {
                if (el && el.style) {
                    el.style.opacity = '0';
                    el.style.transform = 'translateY(20px)';
                    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                    if (observer && observer.observe) {
                        observer.observe(el);
                    } else {
                        // Fallback: show immediately
                        el.style.opacity = '1';
                        el.style.transform = 'translateY(0)';
                    }
                }
            });
        }
        
        console.log('Dashboard initialization complete');
    } catch (e) {
        console.error('Error during dashboard initialization:', e);
    }
});
