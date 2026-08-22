// DevDash background service worker
// Keeps the Pomodoro timer alive even when no newtab page is open,
// by relying on chrome.alarms (survives service worker eviction) instead
// of a setInterval that would die with the page.

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;
const TIMER_ALARM_NAME = 'devdash-pomodoro';
const TIMER_STATE_KEY = 'devdashTimerState';

function durationFor(mode) {
    return mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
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

        const finishedMode = state.mode;
        const nextMode = finishedMode === 'focus' ? 'break' : 'focus';

        // Stop and hand control back to the user, matching the original
        // foreground behavior: each phase completes, then waits for Start.
        await chrome.storage.local.set({
            [TIMER_STATE_KEY]: {
                mode: nextMode,
                endTime: null,
                remaining: durationFor(nextMode),
                running: false
            }
        });

        if (finishedMode === 'focus') {
            notify('🎉 Focus Session Complete!', 'Great work! Time for a 5-minute break.');
        } else {
            notify('⏰ Break Over!', 'Break time is over. Ready for another focus session?');
        }
    } catch (e) {
        console.log('DevDash background: alarm handling error', e);
    }
});
