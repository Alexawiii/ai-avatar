# AI Avatar — Floating Desktop Assistant

A floating AI assistant (named **Aria**) that sits on top of all your windows.

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set your API key
Create a `.env` file in the project root:
```
ANTHROPIC_API_KEY=your_key_here
```

### 3. Run in development
```bash
npm run dev
```

### 4. Build for production
```bash
npm run dist
```

## Controls

| Action | How |
|--------|-----|
| Toggle chat | Click the avatar |
| Send message | Type + Enter |
| Show / hide avatar | Ctrl+Shift+A |
| Move avatar | Click + drag the avatar |
| Dismiss bubble | Click × on the bubble |
| Clear AI memory | Click "clear memory" in chat panel |

## Avatar States

- **Idle** — gentle floating animation, periodic blinking
- **Thinking** — eyes look up, animated thought dots appear
- **Talking** — mouth opens and closes, gold sparkles

## File Structure

```
├── main.js          Electron main process (window, IPC, AI calls)
├── preload.js       Secure bridge between Electron and React
├── index.html       Vite entry point
├── vite.config.js   Vite build config
└── src/
    ├── main.jsx     React entry
    ├── App.jsx      Main component (drag, chat, state machine)
    ├── components/
    │   ├── Avatar.jsx      Animated SVG character "Aria"
    │   └── ChatBubble.jsx  Speech bubble
    └── styles/
        └── App.css  All styles (transparent window aware)
```
