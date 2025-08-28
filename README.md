# 🚀 DevDash - Developer Dashboard

A beautiful, feature-rich Chrome extension that replaces your new tab page with a developer-focused dashboard.

## ✨ Features

- **🎨 Modern UI** - Clean, responsive design with dark/light/auto theme modes
- **⏰ Pomodoro Timer** - Built-in focus timer with notifications
- **📝 Quick Notes** - Todo list with persistence
- **🔗 Developer Links** - Quick access to localhost servers and dev tools
- **🤖 AI Tools** - Direct links to ChatGPT, Claude, GitHub Copilot
- **🎯 Productivity Hub** - Links to essential developer resources
- **✨ Animations** - Smooth particles background and Lottie animations
- **📱 Responsive** - Works perfectly on all screen sizes

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: TailwindCSS with custom configuration
- **Icons**: FontAwesome 6.4.0
- **Animations**: tsParticles, Lottie Player
- **Fonts**: Inter, Fira Code

## 🚀 Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the project folder
5. Open a new tab to see DevDash!

## 📁 Project Structure

```
DevDash/
├── manifest.json          # Chrome extension configuration
├── index.html             # Main dashboard interface
├── script.js              # Core functionality
├── tailwind-config.js     # TailwindCSS configuration
├── tailwind.min.js        # TailwindCSS CDN
├── tsparticles.bundle.min.js  # Particle animations
├── lottie-player.js       # Lottie animations
├── fontawesome.min.css    # FontAwesome icons (local backup)
├── icon*.png              # Extension icons
└── README.md              # This file
```

## ⚙️ Configuration

- **Theme**: Auto-detects system preference, manual toggle available
- **Timer**: Customizable Pomodoro timer (25/5 minute default)
- **Links**: Easy to modify in the HTML for your specific needs

## 🔧 Development

The extension is built with modern web technologies and follows Chrome Extension Manifest V3 standards:

- **CSP Compliant**: All scripts and resources load securely
- **Local First**: Most assets are bundled locally for offline use
- **Performance Optimized**: Minimal resource usage

## 🎯 Features Breakdown

### Timer System

- 25-minute focus sessions
- 5-minute break periods
- Browser notifications
- Visual progress indicator

### Theme Management

- Light mode
- Dark mode
- System preference sync
- Smooth transitions

### Quick Access Links

- Localhost servers (3000, 8000, 5173, etc.)
- AI tools (ChatGPT, Claude, Copilot)
- Developer resources (GitHub, Stack Overflow, etc.)
- Productivity tools

## 📝 License

MIT License - feel free to modify and distribute!

## 👨‍💻 Author

**Mokammel Tanvir**

- Professional Developer Dashboard
- Productivity-focused design
- Modern web technologies

---

_Replace your boring new tab with a powerful developer dashboard! 🚀_
