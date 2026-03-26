# 👻 ghost

> Invisible AI overlay for macOS — invisible to screen capture and screen sharing.

Ask your AI assistant during meetings, presentations, interviews, or anywhere — nobody on the call will see it.

![ghost overlay demo](https://img.shields.io/badge/status-alpha-purple)
![license](https://img.shields.io/badge/license-MIT-blue)
![tauri](https://img.shields.io/badge/built%20with-Tauri%20v2-orange)

---

## Features

- 🔒 **Invisible to screen capture** — macOS `NSWindowSharingNone` prevents it from appearing in Zoom, Meet, Teams, OBS, or screenshots
- 🪟 **Always on top** — floats above all windows
- 🌫️ **Translucent** — adjustable opacity so you can still see what's behind it
- ⌨️ **Global hotkey** — `⌘⇧G` to show/hide instantly
- 💬 **Simple chat** — powered by Claude (Anthropic API)
- 🎨 **Minimal dark UI** — no distractions
- 🔧 **Customizable** — system prompt, opacity, API key

---

## Prerequisites

- macOS 12+
- [Rust](https://rustup.rs/) — `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`
- [Node.js 18+](https://nodejs.org/)
- Anthropic API key — [console.anthropic.com](https://console.anthropic.com)

---

## Quick Start

```bash
# Clone
git clone https://github.com/mrChinoXD/ghost.git
cd ghost

# Install frontend deps
npm install

# Run in dev mode
npm run tauri dev
```

---

## Build for Production

```bash
npm run tauri build
```

The `.dmg` installer will be in `src-tauri/target/release/bundle/dmg/`.

---

## Usage

1. Launch ghost
2. Click the ⚙️ settings icon
3. Paste your Anthropic API key
4. Start asking questions
5. Press `⌘⇧G` to hide/show instantly

**During a meeting:** ghost is invisible to screen sharing. Your colleagues see your normal screen. You see the overlay.

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `⌘⇧G` | Show/Hide ghost |
| `Enter` | Send message |
| `Shift+Enter` | New line |
| `Esc` | Close settings |

---

## Roadmap

- [ ] v0.2 — OpenClaw API integration (persistent memory across sessions)
- [ ] v0.3 — Screenshot context (send current screen as context)
- [ ] v0.4 — Windows support
- [ ] v0.5 — Linux support
- [ ] v1.0 — Custom model selection, conversation history

---

## Contributing

PRs welcome. Built for the [OpenClaw](https://openclaw.ai) community.

---

## License

MIT © Javier Solano / [mrChinoXD](https://github.com/mrChinoXD)
