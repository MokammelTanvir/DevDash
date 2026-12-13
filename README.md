# 🚀 DevDash - Developer Dashboard

A beautiful, feature-rich Chrome extension that replaces your new tab page with a developer-focused dashboard.

## ✨ Features

- **🎨 Modern UI** - Clean, responsive design with dark/light/auto theme modes
- **⏰ Background Pomodoro Timer** - Focus timer that keeps running (and notifies you) via `chrome.alarms` even after you close the tab
- **☁️ Cross-Device Sync** - Theme, name, todos, and custom links sync across your signed-in Chrome devices via `chrome.storage.sync`
- **📝 Quick Notes** - Todo list with persistence
- **🔗 Developer Links** - Quick access to localhost servers and dev tools
- **➕ Custom Links** - Add and remove your own links in any section
- **⌨️ Command Palette** - `Ctrl/⌘+K` or `/` to fuzzy-search every link, with prefixes like `gh`, `npm`, `mdn`, `so`, `yt` and `:3000`
- **🤖 Ask AI** - Send any query straight to ChatGPT, Claude, Perplexity or Gemini from the palette
- **🟢 Live Localhost Status** - Status dots show which dev-server ports are actually running
- **🎨 Official Brand Icons** - Compact link cards with each tool's official logo and brand color (Laravel, Vue, React, Angular, Claude, Gemini, GitHub, Netflix, …)
- **🎯 Productivity Hub** - Links to essential developer resources
- **✨ Animations** - Smooth particles background and Lottie animations
- **📱 Responsive** - Works perfectly on all screen sizes
- **🛡️ Error Handling** - Comprehensive error recovery and graceful degradation

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: TailwindCSS, precompiled to a static `tailwind-output.css` via the Tailwind CLI (no runtime CDN/JIT compiler)
- **Icons**: FontAwesome 6.4.0
- **Animations**: tsParticles, Lottie Player
- **Fonts**: Inter, Fira Code

## 🚀 Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the project folder
5. Open a new tab to see DevDash!

`tailwind-output.css` is committed to the repo, so this works out of the box — you only need the build step below if you change which Tailwind classes are used.

## 🏗️ Building the CSS

The project ships a precompiled `tailwind-output.css` instead of loading the Tailwind Play CDN at runtime (that CDN script recompiles on every page load and is explicitly unsupported for production). If you add or change Tailwind classes in `index.html` or `script.js`, rebuild it:

```bash
npm install
npm run build:css
```

This regenerates `tailwind-output.css` from `tailwind-input.css` using the config in `tailwind.config.js`. Commit the updated `tailwind-output.css` — the extension itself needs no Node/build step at runtime.

## 🔍 Troubleshooting

### Common Issues and Solutions

#### Extension Not Loading

- Ensure all files are in the same directory
- Check that `manifest.json` is present and valid
- Try disabling and re-enabling the extension

#### Console Errors

Most errors are handled gracefully, but if you see persistent errors:

1. **Content Security Policy (CSP) Errors**

   - These are usually harmless and handled by the extension
   - External resources may occasionally fail to load

2. **LocalStorage Errors**

   - The extension includes fallbacks for storage issues
   - Your settings may reset but functionality will continue

3. **Animation/Lottie Errors**

   - If the floating mascot doesn't appear, it's likely a network issue
   - The extension will hide the mascot automatically if it fails to load

4. **Notification Errors**
   - Grant notification permissions for timer alerts
   - If notifications fail, visual alerts will be shown instead

#### Performance Issues

- Disable particle animations if needed (they auto-adjust based on device capability)
- The extension is optimized for performance with error boundaries

#### Features Not Working

1. **Timer Issues**

   - Check browser permissions for notifications
   - Audio context may need user interaction to initialize

2. **Theme Not Saving**

   - Ensure localStorage is enabled in your browser
   - Try clearing extension data and reloading

3. **Links Not Opening**
   - Check popup blockers
   - Ensure you have internet connection for external links

### Error Logging

The extension includes comprehensive error logging. Check the browser console (F12) for detailed error information:

1. **Open Developer Tools** (F12)
2. **Navigate to Console tab**
3. **Look for "DevDash" prefixed messages**

## 📁 Project Structure

```
DevDash/
├── manifest.json          # Chrome extension configuration
├── background.js          # Service worker: background timer alarms + notifications
├── index.html             # Main dashboard interface
├── script.js              # Core functionality with error handling
├── tailwind-output.css    # Precompiled Tailwind CSS (committed, used at runtime)
├── tailwind-input.css     # Tailwind CLI source (@tailwind directives only)
├── tailwind.config.js     # Tailwind CLI build config (build-time only)
├── package.json           # Dev-only tooling (Tailwind CLI)
├── tsparticles.bundle.min.js  # Particle animations
├── lottie-player.js       # Lottie animations
├── icons.svg              # Brand icon sprite (Simple Icons, CC0)
├── icon*.png              # Extension icons
├── LICENSE                # MIT License
└── README.md              # This file
```

## ⚙️ Configuration

- **Theme**: Auto-detects system preference, manual toggle available
- **Timer**: Customizable Pomodoro timer (25/5/15 min default, full focus → break → long-break cycle)
- **Links**: Easy to modify in the HTML for your specific needs
- **Error Recovery**: Automatic fallbacks for failed features

## 🔧 Development

The extension is built with modern web technologies and follows Chrome Extension Manifest V3 standards:

- **CSP Compliant**: All scripts and resources load securely
- **Local First**: Most assets are bundled locally for offline use
- **Performance Optimized**: Minimal resource usage
- **Error Resilient**: Comprehensive error handling and graceful degradation

## 🎯 Features Breakdown

### Timer System

- Full Pomodoro cycle: focus sessions, short breaks, and a long break every N sessions (default 25/5/15 min, every 4 sessions)
- Durations and cycle length are user-configurable via the ⚙️ button on the timer card, synced across devices
- Runs in the background via `chrome.alarms` + a service worker (`background.js`), so a session still completes and notifies you even if the newtab page is closed
- Falls back to a fully local, page-only timer when `chrome.alarms` isn't available (e.g. previewing `index.html` outside an installed extension)
- Browser notifications with fallbacks, audio alerts (when permitted), visual progress indicator, and a session counter for the current cycle

### Command Palette

- `Ctrl+K` / `⌘K` or `/` focuses it; `↑`/`↓` to move, `Enter` to open, `Esc` to clear or close; `?` shows all shortcuts
- Typing fuzzy-matches every link on the page, including your custom links
- Prefixes: `gh`, `npm`, `mdn`, `so`, `yt`, `py`, `can` (search that site), `g` (web search), `:PORT` (open `http://localhost:PORT`)
- Ask AI: `gpt`, `claude` and `pplx` open a new chat with your prompt prefilled. Gemini has no prefill URL, so `gem` copies the prompt and opens Gemini for you to paste
- Plain web searches go to your default search engine (`chrome.search`), with Google as the fallback outside the extension

### Localhost Status

- Each localhost link (including custom ones) is probed every 10 seconds while the tab is visible
- Uses a `no-cors` fetch, allowed by the manifest CSP's `connect-src`, so it needs no host permission. Probes of stopped servers show up as `ERR_CONNECTION_REFUSED` lines in DevTools; that is expected

### Theme Management

- Light mode
- Dark mode
- System preference sync
- Smooth transitions
- Persistent storage with fallbacks, synced across devices via `chrome.storage.sync`

### Quick Access Links

- Localhost servers: Laravel :8000, Vue :3000, Vite :5173, Node :8080, React/Next :3001, Angular :4200, Astro :4321, Flask :5000, Storybook :6006, Jupyter :8888, each with a live running/not-running dot
- AI tools: ChatGPT, Claude, Gemini, GitHub Copilot, Perplexity, DeepSeek, Le Chat, NotebookLM, Hugging Face, Cursor
- Productivity: VS Code Web, GitHub, Notion, Postman, Vercel, Netlify, Cloudflare, Supabase, Firebase, Docker Hub
- Learning: MDN, Stack Overflow, CSS-Tricks, DevDocs, roadmap.sh, LeetCode, freeCodeCamp, npm, regex101, jwt.io
- Developer resources (GitHub, Stack Overflow, etc.)
- Productivity tools
- Your own custom links, added with the small **+** button next to each section title and synced across devices

### Error Handling

- Global error catching
- LocalStorage fallbacks
- Network failure recovery
- Animation error boundaries
- User-friendly error notifications

## 🐛 Known Issues

1. **External Animation Loading** - The Lottie animation may occasionally fail to load due to network issues (handled gracefully)
2. **Font Loading** - Google Fonts may load slowly on first visit
3. **Particle Performance** - May impact performance on older devices (automatically optimized)
4. **Chrome's own NTP attribution bar** - Since v1.1, Chrome shows a native "DevDash · Customize Chrome" bar at the bottom on any extension that overrides the New Tab page. This is Chrome's own anti-hijacking UI (not part of this extension) and can't be removed via extension code; if it bothers you, disable it yourself via `chrome://flags` → search "footer" → Disabled.

## 🔄 Changelog

- **v1.5** - Compact 5-column link grid with official brand SVG icons (Simple Icons sprite) and more links per column, unified social/Google icon buttons, slimmer "+" add-link buttons; command palette with prefixes and Ask AI (ChatGPT, Claude, Gemini, Perplexity), live localhost status dots, updated links (chatgpt.com, x.com, Gemini replaces the retired DALL·E labs page), `chrome.search` for web searches, and fixed shortcuts (theme is now `Alt+Shift+D`, since Chrome reserves `Ctrl+Shift+T`; `⌘K` works on macOS; `?` opens the help)
- **v1.4** - Fixed a dead Google Meet icon URL (now served from Google's own CDN)
- **v1.3** - Replaced the Tailwind Play CDN (runtime JIT compiler + console warning) with a precompiled production `tailwind-output.css`
- **v1.2** - Full Pomodoro cycles (short + long breaks) with user-configurable durations via a settings panel on the timer card
- **v1.1** - Background-capable Pomodoro timer (`chrome.alarms` + `background.js`), cross-device sync (`chrome.storage.sync`) for theme/name/todos, and per-section custom links
- **v1.0** - Initial release: added MIT LICENSE, removed dead files and an unused `notifications` permission, fixed a Space-key shortcut bug, and defaulted new installs to the OS theme instead of always-light

## 🎨 Icons

Brand icons come from [Simple Icons](https://simpleicons.org) (CC0 1.0) and are bundled in `icons.svg` as `<symbol>`s, referenced with `<use href="icons.svg#slug">`. Brands that Simple Icons doesn't carry (ChatGPT, VS Code, CSS-Tricks, DevDocs, regex101, Kabbik) use the site's own favicon via Google's favicon service; LinkedIn uses Font Awesome. All logos are trademarks of their owners.

## 📝 License

MIT License - feel free to modify and distribute!

## 👨‍💻 Author

**Mokammel Tanvir**

- Professional Developer Dashboard
- Productivity-focused design
- Modern web technologies with robust error handling

---

_Replace your boring new tab with a powerful, reliable developer dashboard! 🚀_
