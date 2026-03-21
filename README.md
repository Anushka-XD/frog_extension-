# 🐸 Frog Invasion — Chrome Extension

A chaotic Chrome extension that spawns random frogs all over your screen every time you click. Built with Manifest V3.

---

## 📁 File Structure

```
FrogInvasion/
├── manifest.json       # Extension config (Manifest V3)
├── background.js       # Service worker — manages tab switching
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

## 🎮 How to Use

| Action | How |
|---|---|
| **Start frogs** | Click the 🐸 extension icon in the Chrome toolbar |
| **Spawn a frog** | Click anywhere on the page |
| **Stop frogs** | Press `Shift + F` on any tab |

---

## ⚙️ How It Works

### Starting
Clicking the extension icon in the toolbar triggers `popup.js`, which:
- Sets `enabled: true` in `chrome.storage.local`
- Injects `content.js` into all currently open tabs instantly
- Sends a `__frog_enable__` message to each tab via `window.postMessage`
- No page refresh needed

### Spawning Frogs
Each click on a page spawns one frog at a **completely random position** on screen (not where you clicked). Each frog has:
- Random image (1 of 8 frog PNGs)
- Random size (150–230px)
- Random rotation (0–359°)
- Smooth bounce-in animation

### Switching Tabs
`background.js` listens for `chrome.tabs.onActivated` (tab switch) and `chrome.tabs.onUpdated` (page load). When frogs are enabled, it automatically re-injects and re-enables frogs on the new tab — no refresh needed.

### Stopping
Pressing `Shift + F` on any tab:
- Clears all frogs from the current page
- Sets `localStorage` flag to `false`
- Stops spawning

### Persistence
The enabled state is stored in both `chrome.storage.local` (for the background service worker) and `localStorage` (for the page itself). This avoids the "Extension context invalidated" error that occurs when using `chrome.storage` listeners inside content scripts.

---

## 🐛 Troubleshooting

**Frogs not appearing after clicking the icon?**
- Make sure all 8 frog PNG files are inside the folder
- Go to `chrome://extensions` → click the refresh icon on Frog Invasion
- Open a fresh tab and try again

**Seeing "Extension context invalidated" errors?**
- This happens when Chrome reloads the extension while a tab is open
- Fully remove the extension and reload it via **Load unpacked**
- Open a fresh tab — the errors are from the old cached script, not the new one

**Extension not working on some sites?**
- Some pages (like `chrome://` pages or the Chrome Web Store) block extensions entirely — this is a Chrome restriction and cannot be bypassed
- Other errors in the console (WebSocket failures, MetaMask logs) are unrelated to Frog Invasion

**Frogs disappear when switching tabs?**
- Make sure you did a full clean reload (remove + re-add, not just refresh)
- The background service worker needs to be active — check `chrome://extensions` for any errors on the extension card

---

## 🔒 Permissions Used

| Permission | Why |
|---|---|
| `scripting` | To inject `content.js` into tabs on demand |
| `activeTab` | To access the currently active tab |
| `storage` | To persist the enabled/disabled state |
| `tabs` | To listen for tab switches and re-enable frogs |

---

## 📝 Notes

- Frogs are fixed-position DOM elements — they sit above page content using `z-index: 2147483646`
- Frogs do not interfere with page interactions (`pointer-events: none`)
- The extension is OFF by default — it only activates when you click the toolbar icon
- Each new tab automatically gets frogs injected when the extension is active
