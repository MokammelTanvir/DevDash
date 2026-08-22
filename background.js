// DevDash background service worker
// Keeps the Pomodoro timer alive even when no newtab page is open,
// by relying on chrome.alarms (survives service worker eviction) instead
// of a setInterval that would die with the page.

const TIMER_ALARM_NAME = 'devdash-pomodoro';
const TIMER_STATE_KEY = 'devdashTimerState';
const TIMER_SETTINGS_KEY = 'devdashTimerSettings';
const DEFAULT_TIMER_SETTINGS = { focus: 25, break: 5, longBreak: 15, cycle: 4 };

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

async function loadSettings() {
    try {
        const result = await chrome.storage.sync.get(TIMER_SETTINGS_KEY);
        return clampSettings(Object.assign({}, DEFAULT_TIMER_SETTINGS, result[TIMER_SETTINGS_KEY] || {}));
    } catch (e) {
        console.log('DevDash background: settings load error', e);
        return DEFAULT_TIMER_SETTINGS;
    }
}

function durationFor(mode, settings) {
    if (mode === 'focus') return settings.focus * 60;
    if (mode === 'longBreak') return settings.longBreak * 60;
    return settings.break * 60; // 'break'
}

// Same phase-transition rule as script.js's advancePhase (kept in sync by
// hand, since a plain unpacked extension can't share a module between the
// service worker and the page).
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

async function notify(title, message) {
    try {
        await chrome.notifications.create('', {
            type: 'basic',
            iconUrl: 'icon128.png',
            title,
            message,
            priority: 2
        });
    } catch (e) {
        console.log('DevDash background: notification error', e);
    }
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name !== TIMER_ALARM_NAME) return;

    try {
        const result = await chrome.storage.local.get(TIMER_STATE_KEY);
        const state = result[TIMER_STATE_KEY];
        if (!state || !state.running) return;

        const settings = await loadSettings();
        const finishedMode = state.mode;
        const cycleCount = typeof state.cycleCount === 'number' ? state.cycleCount : 0;
        const { nextMode, nextCycleCount } = advancePhase(finishedMode, cycleCount, settings);

        // Stop and hand control back to the user, matching the foreground
        // behavior: each phase completes, then waits for Start.
        await chrome.storage.local.set({
            [TIMER_STATE_KEY]: {
                mode: nextMode,
                endTime: null,
                remaining: durationFor(nextMode, settings),
                running: false,
                cycleCount: nextCycleCount
            }
        });

        if (finishedMode === 'focus') {
            if (nextMode === 'longBreak') {
                notify('🎉 Cycle Complete!', `Great work! Time for a ${settings.longBreak}-minute long break.`);
            } else {
                notify('🎉 Focus Session Complete!', `Great work! Time for a ${settings.break}-minute break.`);
            }
        } else {
            notify('⏰ Break Over!', 'Ready for another focus session?');
        }
    } catch (e) {
        console.log('DevDash background: alarm handling error', e);
    }
});
