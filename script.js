// Theme Management with Settings Dropdown
const themeToggle = document.getElementById('theme-toggle');
const settingsBtn = document.getElementById('settings-btn');
const themeDropdown = document.getElementById('theme-dropdown');
const html = document.documentElement;
const themeButtons = themeDropdown ? themeDropdown.querySelectorAll('button[data-theme]') : [];

// ---- Storage abstraction ----
// localStorage = instant local cache (avoids theme flash on load).
// chrome.storage.sync = eventually-consistent cross-device source of truth,
// used when running as an installed extension (unavailable in a plain tab).
const hasChromeSync = typeof chrome !== 'undefined' && !!(chrome.storage && chrome.storage.sync);
const hasChromeLocalStorageArea = typeof chrome !== 'undefined' && !!(chrome.storage && chrome.storage.local);

function localGet(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        if (raw === null) return fallback;
        try {
            return JSON.parse(raw);
        } catch (e) {
            // Backward-compat: pre-1.1 versions stored theme/name as plain
            // strings instead of JSON. Treat the raw value as-is; it will
            // be re-saved in JSON form on the next write.
            return raw;
        }
    } catch (e) {
        console.log('Error reading localStorage:', e);
        return fallback;
    }
}

function localSet(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.log('Error writing localStorage:', e);
    }
}

async function syncGet(key, fallback) {
    if (!hasChromeSync) return fallback;
    try {
        const result = await chrome.storage.sync.get(key);
        return Object.prototype.hasOwnProperty.call(result, key) ? result[key] : fallback;
    } catch (e) {
        console.log('Error reading chrome.storage.sync:', e);
        return fallback;
    }
}

function syncSet(key, value) {
    if (!hasChromeSync) return;
    chrome.storage.sync.set({ [key]: value }).catch(e => {
        console.log('Error writing chrome.storage.sync:', e);
    });
}

// Write-through: instant local cache + best-effort cross-device sync
function saveValue(key, value) {
    localSet(key, value);
    syncSet(key, value);
}

// One-shot reconciliation on load: if the synced value differs from the
// local cache (e.g. changed on another device), apply and re-cache it.
async function reconcileFromSync(key, applyFn) {
    const synced = await syncGet(key, undefined);
    if (synced === undefined) return;
    const local = localGet(key, undefined);
    if (JSON.stringify(synced) !== JSON.stringify(local)) {
        localSet(key, synced);
        applyFn(synced);
    }
}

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

function setTheme(mode, persist = true) {
    if (mode === 'device') {
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            html.classList.add('dark');
        } else {
            html.classList.remove('dark');
        }
        if (persist) saveValue('theme', 'device');
    } else if (mode === 'dark') {
        html.classList.add('dark');
        if (persist) saveValue('theme', 'dark');
    } else {
        html.classList.remove('dark');
        if (persist) saveValue('theme', 'light');
    }
}

// Load saved theme instantly from the local cache, then reconcile from sync
let savedTheme = localGet('theme', 'device');
setTheme(savedTheme, false);
reconcileFromSync('theme', (val) => setTheme(val, false));

// Listen for system theme changes if device mode
if (window.matchMedia) {
    try {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
            if (localGet('theme', 'device') === 'device') {
                setTheme('device', false);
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
        btn.addEventListener('click', () => {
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

        const savedName = localGet('dashboardName', 'Developer');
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
        saveValue('dashboardName', newName);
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

// ---- Command Palette (search bar) ----
// Fuzzy-searches every link on the page (built-in + custom + hub), supports
// prefix commands (gh, npm, mdn, …, gpt, claude, gem, pplx, :PORT) and
// "Ask AI" actions. Results are built with textContent only (no innerHTML).
const searchBar = document.getElementById('search-bar');
const paletteResults = document.getElementById('palette-results');
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-4 py-2 rounded-lg shadow-lg z-50';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}

function openUrl(url) {
    window.open(url, '_blank', 'noopener');
}

function webSearch(query) {
    // Respect the user's default search engine when running as an extension.
    if (typeof chrome !== 'undefined' && chrome.search && chrome.search.query) {
        chrome.search.query({ text: query, disposition: 'NEW_TAB' }).catch(() => {
            openUrl(`https://www.google.com/search?q=${encodeURIComponent(query)}`);
        });
    } else {
        openUrl(`https://www.google.com/search?q=${encodeURIComponent(query)}`);
    }
}

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (e) {
        console.log('Clipboard write failed:', e);
        return false;
    }
}

// AI providers. `url` builds a prefilled-prompt link; providers without a
// working prefill URL copy the prompt and open the app instead.
const aiProviders = [
    { key: 'gpt', name: 'ChatGPT', icon: 'fas fa-comments', url: q => `https://chatgpt.com/?q=${encodeURIComponent(q)}` },
    { key: 'claude', name: 'Claude', icon: 'fas fa-brain', url: q => `https://claude.ai/new?q=${encodeURIComponent(q)}` },
    { key: 'gem', name: 'Gemini', icon: 'fas fa-gem', copyOpen: 'https://gemini.google.com/app' },
    { key: 'pplx', name: 'Perplexity', icon: 'fas fa-magnifying-glass', url: q => `https://www.perplexity.ai/search?q=${encodeURIComponent(q)}` }
];

async function askAI(provider, prompt) {
    if (provider.url) {
        openUrl(provider.url(prompt));
        return;
    }
    const copied = await copyText(prompt);
    openUrl(provider.copyOpen);
    showToast(copied
        ? `Prompt copied — paste it into ${provider.name} with ${isMac ? '⌘' : 'Ctrl'}+V`
        : `Opened ${provider.name} (couldn't copy the prompt)`);
}

const searchPrefixes = [
    { key: 'gh', name: 'GitHub', icon: 'fab fa-github', url: q => `https://github.com/search?q=${encodeURIComponent(q)}&type=repositories` },
    { key: 'npm', name: 'npm', icon: 'fab fa-npm', url: q => `https://www.npmjs.com/search?q=${encodeURIComponent(q)}` },
    { key: 'mdn', name: 'MDN', icon: 'fab fa-firefox', url: q => `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(q)}` },
    { key: 'so', name: 'Stack Overflow', icon: 'fab fa-stack-overflow', url: q => `https://stackoverflow.com/search?q=${encodeURIComponent(q)}` },
    { key: 'yt', name: 'YouTube', icon: 'fab fa-youtube', url: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` },
    { key: 'py', name: 'PyPI', icon: 'fab fa-python', url: q => `https://pypi.org/search/?q=${encodeURIComponent(q)}` },
    { key: 'can', name: 'Can I use', icon: 'fas fa-check-double', url: q => `https://caniuse.com/?search=${encodeURIComponent(q)}` },
    { key: 'g', name: 'the web', icon: 'fas fa-globe', run: q => webSearch(q) }
];

function collectLinks() {
    const seen = new Set();
    const links = [];
    const add = (title, url, group) => {
        if (!title || !url || seen.has(url + '|' + title)) return;
        seen.add(url + '|' + title);
        links.push({ title, url, group });
    };
    // Built-in cards and hub chips
    document.querySelectorAll('main a[href^="http"]').forEach(a => {
        const section = a.closest('section');
        const heading = section ? section.querySelector('h2') : null; // section name, e.g. "AI Tools"
        const group = a.dataset.group || (heading ? heading.textContent.trim() : '');
        const titleEl = a.querySelector('.link-title');
        const title = titleEl ? titleEl.textContent.trim() : (a.getAttribute('title') || a.textContent.replace(/\s+/g, ' ').trim());
        add(title || a.getAttribute('title') || a.href, a.href, group);
    });
    // Custom links (rendered as divs, so read from data)
    Object.keys(customLinks).forEach(key => {
        (customLinks[key] || []).forEach(l => add(l.title, l.url, 'Custom'));
    });
    return links;
}

// Simple fuzzy score: prefix > word-start > substring > subsequence.
function fuzzyScore(text, query) {
    const t = text.toLowerCase();
    const q = query.toLowerCase();
    if (!q) return 0;
    if (t.startsWith(q)) return 100 - t.length / 100;
    if (t.split(/[\s./:()-]+/).some(w => w.startsWith(q))) return 80;
    if (t.includes(q)) return 60;
    let i = 0;
    for (const ch of t) {
        if (ch === q[i]) i++;
        if (i === q.length) return 30;
    }
    return -1;
}

function buildPaletteItems(raw) {
    const query = raw.trim();
    const items = [];

    if (!query) {
        searchPrefixes.concat(aiProviders).forEach(p => {
            items.push({
                icon: p.icon,
                title: `${p.key} <query>`,
                subtitle: aiProviders.includes(p) ? `Ask ${p.name}` : `Search ${p.name}`,
                hint: true,
                run: () => { searchBar.value = p.key + ' '; renderPalette(); }
            });
        });
        items.push({ icon: 'fas fa-server', title: ':<port>', subtitle: 'Open http://localhost:<port>', hint: true,
            run: () => { searchBar.value = ':'; renderPalette(); } });
        return items;
    }

    // :PORT or localhost:PORT
    const portMatch = query.match(/^(?:localhost)?:(\d{2,5})(\/.*)?$/i);
    if (portMatch) {
        const url = `http://localhost:${portMatch[1]}${portMatch[2] || ''}`;
        items.push({ icon: 'fas fa-server', title: `Open ${url}`, subtitle: 'Localhost', run: () => openUrl(url) });
    }

    // Prefix commands: "<key> <rest>"
    const m = query.match(/^(\S+)\s+(.+)$/);
    if (m) {
        const key = m[1].toLowerCase();
        const rest = m[2].trim();
        const sp = searchPrefixes.find(p => p.key === key);
        const ai = aiProviders.find(p => p.key === key);
        if (sp) {
            items.push({ icon: sp.icon, title: `Search ${sp.name}: ${rest}`, subtitle: `${key} prefix`,
                run: () => (sp.run ? sp.run(rest) : openUrl(sp.url(rest))) });
        } else if (ai) {
            items.push({ icon: ai.icon, title: `Ask ${ai.name}: ${rest}`, subtitle: ai.url ? `${key} prefix` : `${key} prefix · copies the prompt`,
                run: () => askAI(ai, rest) });
        }
    }

    // Link matches
    const matches = collectLinks()
        .map(l => ({ l, score: Math.max(fuzzyScore(l.title, query), fuzzyScore(l.url.replace(/^https?:\/\/(www\.)?/, ''), query) - 10) }))
        .filter(x => x.score >= 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6);
    const strong = matches.filter(x => x.score >= 80);
    const weak = matches.filter(x => x.score < 80);
    const linkItem = x => ({
        icon: 'fas fa-arrow-up-right-from-square',
        title: x.l.title,
        subtitle: `${x.l.group ? x.l.group + ' · ' : ''}${x.l.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}`,
        run: () => openUrl(x.l.url)
    });

    strong.forEach(x => items.push(linkItem(x)));
    items.push({ icon: 'fas fa-globe', title: `Search the web: ${query}`, subtitle: 'Default search engine', run: () => webSearch(query) });
    aiProviders.forEach(p => items.push({
        icon: p.icon,
        title: `Ask ${p.name}: ${query}`,
        subtitle: p.url ? 'Opens a new chat with this prompt' : 'Copies the prompt and opens Gemini',
        run: () => askAI(p, query)
    }));
    weak.forEach(x => items.push(linkItem(x)));
    return items;
}

let paletteItems = [];
let paletteIndex = 0;

function closePalette() {
    paletteResults.classList.add('hidden');
    searchBar.setAttribute('aria-expanded', 'false');
}

function renderPalette() {
    paletteItems = buildPaletteItems(searchBar.value);
    paletteIndex = 0;
    paletteResults.textContent = '';
    if (paletteItems.length === 0) {
        closePalette();
        return;
    }
    if (!searchBar.value.trim()) {
        const header = document.createElement('div');
        header.className = 'px-3 pt-2 pb-1 text-xs uppercase tracking-wide text-gray-400';
        header.textContent = 'Type to search links · prefixes:';
        paletteResults.appendChild(header);
    }
    paletteItems.forEach((item, i) => {
        const row = document.createElement('div');
        row.className = 'palette-item flex items-center px-3 py-2 cursor-pointer text-sm';
        row.setAttribute('role', 'option');
        row.dataset.index = String(i);

        const icon = document.createElement('i');
        icon.className = `${item.icon} w-5 text-center mr-3 text-gray-400`;

        const text = document.createElement('div');
        text.className = 'flex-1 min-w-0';
        const title = document.createElement('div');
        title.className = `truncate text-gray-900 dark:text-white ${item.hint ? 'font-mono' : ''}`;
        title.textContent = item.title;
        const sub = document.createElement('div');
        sub.className = 'truncate text-xs text-gray-500 dark:text-gray-400';
        sub.textContent = item.subtitle || '';
        text.appendChild(title);
        text.appendChild(sub);

        row.appendChild(icon);
        row.appendChild(text);
        row.addEventListener('mousemove', () => setPaletteIndex(i));
        row.addEventListener('mousedown', (e) => {
            e.preventDefault(); // keep focus in the input
            runPaletteItem(i);
        });
        paletteResults.appendChild(row);
    });
    setPaletteIndex(0);
    paletteResults.classList.remove('hidden');
    searchBar.setAttribute('aria-expanded', 'true');
}

function setPaletteIndex(i) {
    paletteIndex = i;
    paletteResults.querySelectorAll('.palette-item').forEach(row => {
        const active = Number(row.dataset.index) === i;
        row.classList.toggle('palette-active', active);
        row.setAttribute('aria-selected', active ? 'true' : 'false');
        if (active) row.scrollIntoView({ block: 'nearest' });
    });
}

function runPaletteItem(i) {
    const item = paletteItems[i];
    if (!item) return;
    item.run();
    if (!item.hint) {
        searchBar.value = '';
        closePalette();
        searchBar.blur();
    } else {
        searchBar.focus();
    }
}

if (searchBar && paletteResults) {
    searchBar.addEventListener('input', renderPalette);
    searchBar.addEventListener('focus', renderPalette);
    searchBar.addEventListener('blur', () => setTimeout(closePalette, 100));
    searchBar.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (paletteItems.length) setPaletteIndex((paletteIndex + 1) % paletteItems.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (paletteItems.length) setPaletteIndex((paletteIndex - 1 + paletteItems.length) % paletteItems.length);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (e.isComposing) return;
            if (paletteResults.classList.contains('hidden')) renderPalette();
            runPaletteItem(paletteIndex);
        } else if (e.key === 'Escape') {
            if (searchBar.value) {
                searchBar.value = '';
                renderPalette();
            } else {
                closePalette();
                searchBar.blur();
            }
        }
    });
    const kbd = document.getElementById('palette-kbd');
    if (kbd) kbd.textContent = isMac ? '⌘K' : 'Ctrl K';
}

// ---- Localhost live status ----
// A no-cors fetch resolves (opaque) if something is listening on the port
// and rejects quickly on "connection refused". Allowed by connect-src in
// the manifest CSP; needs no host permission.
const portStatusCache = new Map();

async function probeUrl(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    try {
        await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: controller.signal });
        return true;
    } catch (e) {
        return false;
    } finally {
        clearTimeout(timer);
    }
}

function isLocalUrl(url) {
    try {
        const u = new URL(url);
        return u.protocol === 'http:' && ['localhost', '127.0.0.1', '0.0.0.0'].includes(u.hostname);
    } catch (e) {
        return false;
    }
}

function ensureStatusDot(el) {
    let dot = el.querySelector(':scope > .port-dot');
    if (!dot) {
        dot = document.createElement('span');
        dot.className = 'port-dot';
        dot.setAttribute('aria-hidden', 'true');
        el.classList.add('has-port-dot');
        el.appendChild(dot);
    }
    return dot;
}

async function refreshPortStatus() {
    const section = document.getElementById('localhost-section');
    if (!section) return;
    const targets = [];
    section.querySelectorAll('a[href]').forEach(a => {
        if (isLocalUrl(a.href)) targets.push({ el: a, url: a.href });
    });
    const customContainer = document.getElementById('custom-links-localhost');
    if (customContainer) {
        Array.from(customContainer.children).forEach((card, i) => {
            const link = (customLinks.localhost || [])[i];
            if (link && isLocalUrl(link.url)) targets.push({ el: card, url: link.url });
        });
    }
    const origins = [...new Set(targets.map(t => new URL(t.url).origin))];
    const results = await Promise.all(origins.map(async o => [o, await probeUrl(o + '/')]));
    results.forEach(([o, up]) => portStatusCache.set(o, up));
    targets.forEach(({ el, url }) => {
        const up = portStatusCache.get(new URL(url).origin);
        const dot = ensureStatusDot(el);
        dot.classList.toggle('port-up', up === true);
        dot.classList.toggle('port-down', up === false);
        dot.title = up ? 'Running' : 'Not running';
        el.setAttribute('aria-label', `${el.getAttribute('title') || el.textContent.replace(/\s+/g, ' ').trim()} — ${up ? 'running' : 'not running'}`);
    });
}

let portStatusTimer = null;
function startPortStatusPolling() {
    refreshPortStatus();
    if (portStatusTimer) clearInterval(portStatusTimer);
    portStatusTimer = setInterval(() => {
        if (document.visibilityState === 'visible') refreshPortStatus();
    }, 10000);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') refreshPortStatus();
    });
}

// TODO List Functionality
const todoInput = document.getElementById('todo-input');
const addTodoBtn = document.getElementById('add-todo');
const todoList = document.getElementById('todo-list');
const clearCompletedBtn = document.getElementById('clear-completed');
let todos = localGet('todos', []);

function saveTodos() {
    saveValue('todos', todos);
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

// ---- Custom Links (user-added quick links per section) ----
const linkSections = ['localhost', 'ai-tools', 'productivity', 'learning', 'entertainment'];
let customLinks = localGet('customLinks', {});

function normalizeCustomLinks() {
    linkSections.forEach(key => {
        if (!Array.isArray(customLinks[key])) customLinks[key] = [];
    });
}
normalizeCustomLinks();

function saveCustomLinks() {
    saveValue('customLinks', customLinks);
}

function isValidHttpUrl(value) {
    try {
        const u = new URL(value);
        return u.protocol === 'http:' || u.protocol === 'https:';
    } catch (e) {
        return false;
    }
}

function deleteCustomLink(sectionKey, index) {
    if (!customLinks[sectionKey]) return;
    customLinks[sectionKey].splice(index, 1);
    saveCustomLinks();
    renderCustomLinks(sectionKey);
}

function createCustomLinkElement(sectionKey, link, index) {
    const card = document.createElement('div');
    card.className = 'link-card group';
    card.setAttribute('role', 'link');
    card.tabIndex = 0;
    card.title = link.title;
    card.addEventListener('click', () => window.open(link.url, '_blank'));
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') window.open(link.url, '_blank');
    });

    const iconWrap = document.createElement('span');
    iconWrap.className = 'brand-box';
    iconWrap.innerHTML = '<i class="fas fa-link text-xs"></i>';

    const textWrap = document.createElement('span');
    textWrap.className = 'min-w-0 flex-1';

    const titleEl = document.createElement('span');
    titleEl.className = 'link-title';
    titleEl.textContent = link.title;

    const urlEl = document.createElement('span');
    urlEl.className = 'link-sub';
    try {
        const u = new URL(link.url);
        urlEl.textContent = isLocalUrl(link.url) && u.port ? `:${u.port}` : u.hostname;
    } catch (e) {
        urlEl.textContent = link.url;
    }

    textWrap.appendChild(titleEl);
    textWrap.appendChild(urlEl);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 ml-1 transition-opacity shrink-0';
    deleteBtn.title = 'Remove link';
    deleteBtn.setAttribute('aria-label', `Remove ${link.title}`);
    deleteBtn.innerHTML = '<i class="fas fa-times text-xs"></i>';
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteCustomLink(sectionKey, index);
    });

    card.appendChild(iconWrap);
    card.appendChild(textWrap);
    card.appendChild(deleteBtn);
    return card;
}

function renderCustomLinks(sectionKey) {
    const container = document.getElementById(`custom-links-${sectionKey}`);
    if (!container) return;
    container.innerHTML = '';
    (customLinks[sectionKey] || []).forEach((link, index) => {
        container.appendChild(createCustomLinkElement(sectionKey, link, index));
    });    if (sectionKey === 'localhost' && typeof refreshPortStatus === 'function') refreshPortStatus();
}

function renderAllCustomLinks() {
    linkSections.forEach(renderCustomLinks);
}

function initAddLinkForms() {
    linkSections.forEach(sectionKey => {
        const trigger = document.getElementById(`add-link-trigger-${sectionKey}`);
        const form = document.getElementById(`add-link-form-${sectionKey}`);
        if (!trigger || !form) return;

        const titleInput = form.querySelector('.add-link-title');
        const urlInput = form.querySelector('.add-link-url');
        const saveBtn = form.querySelector('.add-link-save');
        const cancelBtn = form.querySelector('.add-link-cancel');
        if (!titleInput || !urlInput || !saveBtn || !cancelBtn) return;

        trigger.addEventListener('click', () => {
            form.classList.remove('hidden');
            trigger.classList.add('hidden');
            titleInput.focus();
        });

        function closeForm() {
            form.classList.add('hidden');
            trigger.classList.remove('hidden');
            titleInput.value = '';
            urlInput.value = '';
        }

        cancelBtn.addEventListener('click', closeForm);

        function submitLink() {
            const title = titleInput.value.trim();
            let url = urlInput.value.trim();
            if (!title || !url) return;
            if (!/^https?:\/\//i.test(url)) {
                const isLocalHost = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?(\/|$)/i.test(url);
                url = `${isLocalHost ? 'http' : 'https'}://${url}`;
            }
            if (!isValidHttpUrl(url)) {
                showErrorNotification('Invalid Link', 'Please enter a valid URL');
                return;
            }
            customLinks[sectionKey].push({ title, url });
            saveCustomLinks();
            renderCustomLinks(sectionKey);
            closeForm();
        }

        saveBtn.addEventListener('click', submitLink);
        urlInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') submitLink();
        });
        titleInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                urlInput.focus();
            }
        });
    });
}

// ---- Enhanced Pomodoro Timer (background-capable via chrome.alarms) ----
const TIMER_ALARM_NAME = 'devdash-pomodoro';
const TIMER_STATE_KEY = 'devdashTimerState';
const TIMER_SETTINGS_KEY = 'devdashTimerSettings';
const DEFAULT_TIMER_SETTINGS = { focus: 25, break: 5, longBreak: 15, cycle: 4 };
const hasChromeAlarms = typeof chrome !== 'undefined' && !!chrome.alarms;

function clampInt(val, min, max, fallback) {
    const n = parseInt(val, 10);
    if (Number.isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, n));
}

function clampSettings(s) {
    return {
        focus: clampInt(s.focus, 1, 180, DEFAULT_TIMER_SETTINGS.focus),
        break: clampInt(s.break, 1, 60, DEFAULT_TIMER_SETTINGS.break),
        longBreak: clampInt(s.longBreak, 1, 120, DEFAULT_TIMER_SETTINGS.longBreak),
        cycle: clampInt(s.cycle, 1, 12, DEFAULT_TIMER_SETTINGS.cycle)
    };
}

let timerSettings = clampSettings(Object.assign({}, DEFAULT_TIMER_SETTINGS, localGet(TIMER_SETTINGS_KEY, {})));

let timerInterval;
let currentMode = 'focus'; // 'focus' | 'break' | 'longBreak'
let cycleCount = 0; // completed focus sessions in the current cycle
let timeLeft = timerSettings.focus * 60;
let isRunning = false;

const timerDisplay = document.getElementById('timer-display');
const timerModeLabel = document.getElementById('timer-mode-label');
const timerStatus = document.getElementById('timer-status');
const timerPhase = document.getElementById('timer-phase');
const timerCycleInfo = document.getElementById('timer-cycle-info');
const timerDurationSummary = document.getElementById('timer-duration-summary');
const startBtn = document.getElementById('timer-start');
const pauseBtn = document.getElementById('timer-pause');
const resetBtn = document.getElementById('timer-reset');
const timerSettingsBtn = document.getElementById('timer-settings-btn');
const timerSettingsPanel = document.getElementById('timer-settings-panel');
const settingFocusInput = document.getElementById('setting-focus-min');
const settingBreakInput = document.getElementById('setting-break-min');
const settingLongBreakInput = document.getElementById('setting-longbreak-min');
const settingCycleInput = document.getElementById('setting-cycle-count');
const timerSettingsSaveBtn = document.getElementById('timer-settings-save');
const timerSettingsCancelBtn = document.getElementById('timer-settings-cancel');

function durationFor(mode) {
    if (mode === 'focus') return timerSettings.focus * 60;
    if (mode === 'longBreak') return timerSettings.longBreak * 60;
    return timerSettings.break * 60; // 'break'
}

// Pure phase-transition logic, mirrored in background.js since a service
// worker can't import from the page script.
function advancePhase(finishedMode, count, settings) {
    if (finishedMode === 'focus') {
        const nextCount = count + 1;
        if (nextCount >= settings.cycle) {
            return { nextMode: 'longBreak', nextCycleCount: nextCount };
        }
        return { nextMode: 'break', nextCycleCount: nextCount };
    }
    if (finishedMode === 'longBreak') {
        return { nextMode: 'focus', nextCycleCount: 0 };
    }
    return { nextMode: 'focus', nextCycleCount: count }; // finished a short break
}

function fillSettingsForm() {
    if (settingFocusInput) settingFocusInput.value = timerSettings.focus;
    if (settingBreakInput) settingBreakInput.value = timerSettings.break;
    if (settingLongBreakInput) settingLongBreakInput.value = timerSettings.longBreak;
    if (settingCycleInput) settingCycleInput.value = timerSettings.cycle;
}

if (timerSettingsBtn && timerSettingsPanel) {
    timerSettingsBtn.addEventListener('click', () => {
        fillSettingsForm();
        timerSettingsPanel.classList.toggle('hidden');
    });
}
if (timerSettingsCancelBtn && timerSettingsPanel) {
    timerSettingsCancelBtn.addEventListener('click', () => {
        timerSettingsPanel.classList.add('hidden');
    });
}
if (timerSettingsSaveBtn && timerSettingsPanel) {
    timerSettingsSaveBtn.addEventListener('click', () => {
        timerSettings = clampSettings({
            focus: settingFocusInput.value,
            break: settingBreakInput.value,
            longBreak: settingLongBreakInput.value,
            cycle: settingCycleInput.value
        });
        saveValue(TIMER_SETTINGS_KEY, timerSettings);
        timerSettingsPanel.classList.add('hidden');

        if (!isRunning) {
            timeLeft = durationFor(currentMode);
            updateTimerDisplay();
        }
        updateTimerUI();
    });
}

async function persistTimerState(state) {
    if (hasChromeLocalStorageArea) {
        try {
            await chrome.storage.local.set({ [TIMER_STATE_KEY]: state });
        } catch (e) {
            console.log('Error saving timer state:', e);
        }
    } else {
        localSet(TIMER_STATE_KEY, state);
    }
}

async function loadTimerState() {
    if (hasChromeLocalStorageArea) {
        try {
            const result = await chrome.storage.local.get(TIMER_STATE_KEY);
            return result[TIMER_STATE_KEY] || null;
        } catch (e) {
            console.log('Error loading timer state:', e);
            return null;
        }
    }
    return localGet(TIMER_STATE_KEY, null);
}

// Simple beep sound function as fallback
function playBeep() {
    try {
        if (typeof window.AudioContext === 'undefined' && typeof window.webkitAudioContext === 'undefined') {
            console.log('AudioContext not available');
            return;
        }

        const audioContext = new (window.AudioContext || window.webkitAudioContext)();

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

const TIMER_MODE_META = {
    focus: {
        label: 'Focus Timer',
        running: 'Stay focused! 🎯',
        idle: 'Click Start to begin focus session',
        status: 'Running',
        displayColor: 'text-green-600 dark:text-green-300',
        statusColor: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-200'
    },
    break: {
        label: 'Break Timer',
        running: 'Take a break! ☕',
        idle: 'Break time - relax and recharge',
        status: 'Break Active',
        displayColor: 'text-blue-600 dark:text-blue-300',
        statusColor: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-200'
    },
    longBreak: {
        label: 'Long Break',
        running: 'Enjoy your long break! 🌴',
        idle: 'Long break - fully recharge',
        status: 'Long Break Active',
        displayColor: 'text-purple-600 dark:text-purple-300',
        statusColor: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-200'
    }
};

function updateTimerDisplay() {
    const minutes = Math.floor(Math.max(0, timeLeft) / 60);
    const seconds = Math.max(0, timeLeft) % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    const meta = TIMER_MODE_META[currentMode] || TIMER_MODE_META.focus;
    timerDisplay.className = `text-3xl font-mono font-bold mb-2 ${meta.displayColor}`;
}

function updateTimerUI() {
    const meta = TIMER_MODE_META[currentMode] || TIMER_MODE_META.focus;

    timerModeLabel.textContent = meta.label;
    timerPhase.textContent = isRunning ? meta.running : meta.idle;
    timerStatus.textContent = isRunning ? meta.status : 'Ready';
    timerStatus.className = `text-xs px-2 py-1 rounded ${isRunning ? meta.statusColor : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`;

    if (timerCycleInfo) {
        timerCycleInfo.textContent = `🍅 ${cycleCount}/${timerSettings.cycle} sessions this cycle`;
    }

    if (timerDurationSummary) {
        timerDurationSummary.innerHTML = '';
        [
            `Focus: ${timerSettings.focus}min`,
            `Break: ${timerSettings.break}min`,
            `Long: ${timerSettings.longBreak}min`
        ].forEach(text => {
            const span = document.createElement('span');
            span.textContent = text;
            timerDurationSummary.appendChild(span);
        });
    }
}

function showNotification(title, message) {
    try {
        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                new Notification(title, { body: message, icon: 'icon48.png', silent: false });
            } else if (Notification.permission === 'default') {
                Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                        new Notification(title, { body: message, icon: 'icon48.png', silent: false });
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
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-primary text-white px-4 py-3 rounded-lg shadow-lg z-50 max-w-sm';
    notification.innerHTML = `
        <div class="font-semibold">${title}</div>
        <div class="text-sm opacity-90">${message}</div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 4000);
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;
    updateTimerUI();

    if (hasChromeAlarms) {
        // Background-capable path: the service worker owns completion via
        // chrome.alarms, so the timer keeps running (and notifies) even if
        // this tab is closed. The interval here is purely cosmetic.
        const endTime = Date.now() + timeLeft * 1000;
        persistTimerState({ mode: currentMode, endTime, remaining: timeLeft, running: true, cycleCount });
        chrome.alarms.create(TIMER_ALARM_NAME, { when: endTime });

        timerInterval = setInterval(() => {
            timeLeft = Math.max(0, Math.round((endTime - Date.now()) / 1000));
            updateTimerDisplay();
            if (timeLeft <= 0) clearInterval(timerInterval);
        }, 1000);
    } else {
        // Fallback for plain-browser/non-extension contexts: fully local timer
        timerInterval = setInterval(() => {
            timeLeft--;
            updateTimerDisplay();

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                isRunning = false;
                playBeep();

                const finishedMode = currentMode;
                const { nextMode, nextCycleCount } = advancePhase(finishedMode, cycleCount, timerSettings);
                cycleCount = nextCycleCount;
                currentMode = nextMode;
                timeLeft = durationFor(currentMode);

                if (finishedMode === 'focus') {
                    if (nextMode === 'longBreak') {
                        showNotification('🎉 Cycle Complete!', `Great work! Time for a ${timerSettings.longBreak}-minute long break.`);
                    } else {
                        showNotification('🎉 Focus Session Complete!', `Great work! Time for a ${timerSettings.break}-minute break.`);
                    }
                } else {
                    showNotification('⏰ Break Over!', 'Ready for another focus session?');
                }

                updateTimerDisplay();
                updateTimerUI();
            }
        }, 1000);
    }
}

function pauseTimer() {
    if (timerInterval) clearInterval(timerInterval);
    isRunning = false;
    if (hasChromeAlarms) {
        chrome.alarms.clear(TIMER_ALARM_NAME);
        persistTimerState({ mode: currentMode, endTime: null, remaining: timeLeft, running: false, cycleCount });
    }
    updateTimerUI();
}

function resetTimer() {
    if (timerInterval) clearInterval(timerInterval);
    isRunning = false;
    timeLeft = durationFor(currentMode);
    if (hasChromeAlarms) {
        chrome.alarms.clear(TIMER_ALARM_NAME);
        persistTimerState({ mode: currentMode, endTime: null, remaining: timeLeft, running: false, cycleCount });
    }
    updateTimerDisplay();
    updateTimerUI();
}

// On load, pick up any session left running by the background service worker
async function restoreTimerFromBackground() {
    if (!hasChromeAlarms) return;
    const state = await loadTimerState();
    if (!state) return;

    currentMode = state.mode || 'focus';
    cycleCount = typeof state.cycleCount === 'number' ? state.cycleCount : 0;

    if (state.running && state.endTime) {
        const endTime = state.endTime;
        timeLeft = Math.max(0, Math.round((endTime - Date.now()) / 1000));
        isRunning = true;
        updateTimerDisplay();
        updateTimerUI();

        if (timeLeft > 0) {
            timerInterval = setInterval(() => {
                timeLeft = Math.max(0, Math.round((endTime - Date.now()) / 1000));
                updateTimerDisplay();
                if (timeLeft <= 0) clearInterval(timerInterval);
            }, 1000);
        }
    } else {
        timeLeft = typeof state.remaining === 'number' ? state.remaining : durationFor(currentMode);
        isRunning = false;
        updateTimerDisplay();
        updateTimerUI();
    }
}

// Add event listeners with error checking
if (startBtn) startBtn.addEventListener('click', startTimer);
if (pauseBtn) pauseBtn.addEventListener('click', pauseTimer);
if (resetBtn) resetBtn.addEventListener('click', resetTimer);

// Keyboard Shortcuts
const shortcutsModal = document.getElementById('shortcuts-modal');
function setShortcutsModal(open) {
    if (!shortcutsModal) return;
    shortcutsModal.classList.toggle('hidden', !open);
    shortcutsModal.classList.toggle('flex', open);
}
const closeShortcutsBtn = document.getElementById('close-shortcuts');
if (closeShortcutsBtn) closeShortcutsBtn.addEventListener('click', () => setShortcutsModal(false));
if (shortcutsModal) {
    shortcutsModal.addEventListener('click', (e) => {
        if (e.target === shortcutsModal) setShortcutsModal(false);
    });
}

document.addEventListener('keydown', (e) => {
    const interactiveTags = ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'];
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable;

    // Ctrl+K / Cmd+K: command palette
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchBar.focus();
        searchBar.select();
        return;
    }

    // Alt+Shift+D: toggle theme. (Ctrl+Shift+T is reserved by Chrome for
    // "reopen closed tab" and never reaches the page.) e.code is used because
    // on macOS Option+Shift+D produces a different e.key character.
    if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyD') {
        e.preventDefault();
        themeToggle.click();
        return;
    }

    if (e.key === 'Escape' && shortcutsModal && !shortcutsModal.classList.contains('hidden')) {
        setShortcutsModal(false);
        return;
    }

    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;

    // "/" focuses the palette, "?" shows the shortcut help
    if (e.key === '/') {
        e.preventDefault();
        searchBar.focus();
        return;
    }
    if (e.key === '?') {
        e.preventDefault();
        setShortcutsModal(true);
        return;
    }

    // Space for timer toggle (when not interacting with a focusable UI element)
    if (e.key === ' ' && !interactiveTags.includes(e.target.tagName)) {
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
    observer = {
        observe: function() {},
        disconnect: function() {}
    };
}

// Keep this tab in sync with other open tabs / other devices / the
// background timer, without needing a page reload.
if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'sync') {
            if (changes.theme) {
                localSet('theme', changes.theme.newValue);
                setTheme(changes.theme.newValue, false);
            }
            if (changes.dashboardName) {
                const val = changes.dashboardName.newValue;
                localSet('dashboardName', val);
                if (editableName) editableName.textContent = val;
                if (nameInput) nameInput.value = val;
            }
            if (changes.todos) {
                todos = changes.todos.newValue || [];
                localSet('todos', todos);
                renderTodos();
            }
            if (changes.customLinks) {
                customLinks = changes.customLinks.newValue || {};
                normalizeCustomLinks();
                localSet('customLinks', customLinks);
                renderAllCustomLinks();
            }
            if (changes[TIMER_SETTINGS_KEY]) {
                timerSettings = clampSettings(Object.assign({}, DEFAULT_TIMER_SETTINGS, changes[TIMER_SETTINGS_KEY].newValue || {}));
                localSet(TIMER_SETTINGS_KEY, timerSettings);
                if (!isRunning) {
                    timeLeft = durationFor(currentMode);
                    updateTimerDisplay();
                }
                updateTimerUI();
            }
        } else if (area === 'local' && changes[TIMER_STATE_KEY]) {
            const state = changes[TIMER_STATE_KEY].newValue;
            if (!state) return;
            currentMode = state.mode || 'focus';
            cycleCount = typeof state.cycleCount === 'number' ? state.cycleCount : cycleCount;
            isRunning = !!state.running;
            if (timerInterval) clearInterval(timerInterval);

            if (isRunning && state.endTime) {
                const endTime = state.endTime;
                timeLeft = Math.max(0, Math.round((endTime - Date.now()) / 1000));
                timerInterval = setInterval(() => {
                    timeLeft = Math.max(0, Math.round((endTime - Date.now()) / 1000));
                    updateTimerDisplay();
                    if (timeLeft <= 0) clearInterval(timerInterval);
                }, 1000);
            } else {
                timeLeft = typeof state.remaining === 'number' ? state.remaining : durationFor(currentMode);
            }

            updateTimerDisplay();
            updateTimerUI();
        }
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('Dashboard initializing...');

    try {
        updateGreeting();
        updateDateTime();
        updateQuote();
        updateDevTip();
        reconcileFromSync('dashboardName', (val) => {
            if (editableName) editableName.textContent = val;
            if (nameInput) nameInput.value = val;
        });

        // Initialize timer
        if (timerDisplay) {
            updateTimerDisplay();
            updateTimerUI();
            restoreTimerFromBackground();
            reconcileFromSync(TIMER_SETTINGS_KEY, (val) => {
                timerSettings = clampSettings(Object.assign({}, DEFAULT_TIMER_SETTINGS, val));
                if (!isRunning) {
                    timeLeft = durationFor(currentMode);
                    updateTimerDisplay();
                }
                updateTimerUI();
            });
            console.log('Timer initialized');
        }

        // Initialize todos
        if (todoList) {
            renderTodos();
            reconcileFromSync('todos', (val) => { todos = val || []; renderTodos(); });
            console.log('TODO list initialized');
        }

        // Initialize custom links
        renderAllCustomLinks();
        initAddLinkForms();
        reconcileFromSync('customLinks', (val) => {
            customLinks = val || {};
            normalizeCustomLinks();
            renderAllCustomLinks();
        });

        // Localhost dev-server status dots
        startPortStatusPolling();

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
