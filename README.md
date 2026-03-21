# 🐸 Frog Invasion — Chrome Extension

A chaotic Chrome extension that spawns random frogs all over your screen every time you click. Built with Manifest V3.

---

## 📁 File Structure

```
FrogInvasion/
├── manifest.json       # Extension config (Manifest V3)
├── content.js          # Injected into every page — handles frogs
├── popup.html          # Toolbar button UI
├── popup.js            # Toolbar button logic
├── frog1.png
├── frog2.png
├── frog3.png
├── frog4.png
├── frog5.png
├── frog6.png
├── frog7.png
└── frog8.png
```

---

## 🚀 Installation

1. Clone or download this folder
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer Mode** (top-right toggle)
4. Click **Load unpacked**
5. Select the `FrogInvasion` folder
6. Pin the extension to your toolbar for easy access

---

## 🎮 Controls

| Action | How |
|---|---|
| **Start frogs** | Click the 🐸 extension icon in the Chrome toolbar |
| **Spawn a frog** | Click anywhere on the page |
| **Stop frogs** | Press `Shift + F` on any tab |

---

## ⚙️ How It Works

### Starting
Clicking the extension icon triggers `popup.js`, which:
- Sets `frogEnabled: true` in `chrome.storage.local` (shared across all tabs and all websites)
- Dispatches a `__frog_enable__` event to the active tab so frogs start instantly without a refresh

### Switching Tabs
Every tab already has `content.js` running automatically via `content_scripts`. When you switch to any tab, `content.js` reads `chrome.storage.local` on page load and auto-enables if frogs are active. This is why it works across different websites — `chrome.storage.local` is global to the extension, not tied to any single origin.

### Spawning Frogs
Each click spawns exactly **one frog** at a completely random position on screen. Each frog has:
- Random image (1 of 8 frog PNGs)
- Random size (150–230px)
- Random rotation (0–359°)
- Smooth bounce-in animation

### Stopping
Pressing `Shift + F` on any tab:
- Sets `frogEnabled: false` in `chrome.storage.local`
- Clears all frogs from the current page
- Stops all spawning

---

## 🏗️ Architecture

```
popup.js
  └── sets chrome.storage.local { frogEnabled: true }
  └── dispatches __frog_enable__ event to active tab

content.js (runs on every tab automatically)
  └── on load: reads chrome.storage.local to auto-start if enabled
  └── listens for __frog_enable__ event from popup
  └── listens for click → spawns one frog
  └── listens for Shift+F → disables and clears all frogs
```

No background service worker needed — `chrome.storage.local` handles all cross-tab state.

---

## 🐛 Troubleshooting

**Frogs not appearing after clicking the icon?**
- Make sure all 8 PNG files are inside the folder
- Go to `chrome://extensions` → **Remove** the extension → **Load unpacked** again (don't just refresh)
- Open a fresh tab and try again

**Extension not working after updating files?**
- Always do a full remove + reload, not just the refresh button
- Old injected script instances can linger in memory until the tab is closed

**Extension not working on some pages?**
- `chrome://` pages, the Chrome Web Store, and browser system pages block all extensions — this is a Chrome restriction and cannot be bypassed

---

## 🔒 Permissions Used

| Permission | Why |
|---|---|
| `storage` | Stores the enabled/disabled state globally across all tabs |
| `tabs` | Queries the active tab to send the enable signal on popup click |
| `scripting` | Injects the enable event into the active tab from the popup |

---

## 📝 Notes

- Frogs are fixed-position DOM elements sitting above page content (`z-index: 2147483646`)
- Frogs do not block any page interactions (`pointer-events: none`)
- The extension is **OFF by default** — only activates when you click the toolbar icon
- Frogs on one tab will disappear when you navigate away — they are DOM elements tied to that page
- Each tab gets its own fresh set of frogs when you click on it