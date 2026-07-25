# Browser Homepage 🚀

A sleek, modern, highly customizable, and feature-packed browser start page built with modular Vanilla HTML5, CSS3 Glassmorphism, and JavaScript.

---

## 📁 Project Architecture

The project has been refactored into a modular layout:

```
BrowserHomePage/
├── bhomepage.html     # Main HTML structure
├── style.css          # External CSS stylesheet (Glassmorphism & animations)
├── app.js             # External JS logic (Grid, Widgets, Shortcuts & Sync)
├── conf.json          # Main dashboard & widget configuration
├── bookmarks.json     # Bookmarks and quick links data
└── wallpaper/         # Local wallpaper directory
    ├── cyber-1.svg
    ├── cyber-2.svg
    ├── neon.svg
    ├── grid.svg
    ├── dark.svg
    └── space.svg
```

---

## ✨ Features

### 🔍 Command Palette & Smart Search
- **Command Palette (`Ctrl + K` or `/`)**: Access system actions, quick widget additions, bookmarks, math evaluation, and external searches with keyboard navigation and auto-scrolling list focus.
- **Math Evaluator**: Type calculations directly into the search bar or command palette (e.g. `128 * 45 / 2`) to get instant answers.
- **Search Engines & Bangs**: Switch search providers on the fly or use prefix bangs like `!g` (Google), `!yt` (YouTube), `!gh` (GitHub), `!ai` (ChatGPT), and more.

### 🧩 Modular Widgets & Interactive Canvas
- **Interactive Particle Matrix Background**: Dynamic cyber particle canvas in `bhomepage.html` that reacts to mouse movement and matches your chosen accent color.
- **AI Prompt Assistant Widget**: Instant prompt templates ("Explain", "Summarize", "Debug", "Refactor") launching queries directly into ChatGPT, Claude, Perplexity, or Gemini.
- **World Clock Widget**: Real-time timezone clocks for New York, London, Tokyo, Paris, and UTC.
- **Task Todo Manager Widget**: Organized task checklist with completion progress tracking.
- **RSS & Tech News Reader**: Multi-feed headline aggregator for HackerNews, Dev.to, and GitHub.
- **Market Ticker Widget**: Live crypto & stock price tracker with color-coded gain/loss indicators.
- **Unit & Currency Converter**: Instant converter for USD, EUR, GBP, JPY, INR, BTC, and units.
- **Clock, Date, Weather, Notes, Pomodoro, Habits, Calc, Ambient Sounds, Stats, & Scratchpad Widgets**.

### 🎨 Themes & Design Customization
- **Theme Switching**: Toggle between Dark Mode and Light Mode with high-contrast typography (`Outfit`, `Inter`, `Space Mono`).
- **Neon Accent Color Picker & Quick Presets**: Pick custom hex colors or click 1-click preset dots (Cyan `#00f0ff`, Magenta `#ff00e5`, Green `#00ff88`, Amber `#ffaa00`, Purple `#7000ff`).
- **Card Shape Styles**: Choose between standard rounded, sharp, or pill-shaped widget cards.
- **Background Presets & Blur**: Choose from local wallpapers in `wallpaper/` or set a custom background URL.

### 🔄 Multi-Window Real-Time Sync
- **BroadcastChannel & Storage Synchronization**: Changes made in one browser window or tab update all other open windows in real-time.
- **Save `conf.json` & `bookmarks.json`**: Download updated `conf.json` and `bookmarks.json` files directly from the Dashboard Settings panel.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Description |
| :--- | :--- |
| `Ctrl` + `K` or `/` | Open / Close Command Palette |
| `ArrowUp` / `ArrowDown` | Navigate through Command Palette items (auto-scrolls list into view) |
| `Enter` | Execute selected item in Command Palette or perform search |
| `Escape` | Close modals (Command Palette, Calendar, Settings) |
| `Alt` + `1` .. `9` | Quickly open bookmark link 1 through 9 |

---

## 💥 Search Bangs Reference

| Bang | Target Service | Example |
| :--- | :--- | :--- |
| `!g` | Google Search | `!g modern web design` |
| `!yt` | YouTube | `!yt lofi hip hop` |
| `!gh` | GitHub | `!gh browser-homepage` |
| `!w` | Wikipedia | `!w Quantum computing` |
| `!r` | Reddit | `!r webdev` |
| `!a` | Amazon | `!a mechanical keyboard` |
| `!ai` | ChatGPT | `!ai explain async javascript` |
| `!d` | DuckDuckGo | `!d privacy tools` |

---

## 🚀 Quick Start

1. Clone or download this repository.
2. Open `bhomepage.html` in your browser.
3. Customize settings or bookmarks, and save updated `conf.json` and `bookmarks.json` to your folder when desired.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
