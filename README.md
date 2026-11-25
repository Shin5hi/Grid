# Grid — Discord Bot Maker

Web application rewrite of **Grid**, providing a Discord-inspired bot creation, automation, and management workspace built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- **Grid Origin Portadas**: Two-stage animated splash and onboarding covers (`Grid · AI Executive Assistant` and `Grid · Discord Bot Maker`).
- **Bot Overview Dashboard**: Real-time bot online/offline toggle, server/member counters, uptime, ping, and quick module access.
- **Projects / Bot Launch**: 3-step deployment flow (Discord Token format validation, Application ID, specialization selection, Message Content Intent, and live Discord OAuth2 invite generator).
- **The Tree**: Collapsible tool & server hierarchy with live category counters, search, and custom channel creation (`+ Nuevo canal`).
- **Command Builder**: Custom slash/prefix command editor (`TEXT`, `EMBED`, `RANDOM_MEME`) with search and cloud sync.
- **AutoMod**: Toxicity filter sensitivity slider, punishment action selector, link blocking, and anti-spam thresholds.
- **Live Console**: Streaming log viewer with level filters, search, auto-scroll, and connection toggle.
- **Stats Dashboard & Music Player**: Activity bar chart, server/user metrics, and interactive playback queue.
- **Orión Assistant & Notes**: Both an integrated assistant/notes workspace and a draggable floating `Orión` bubble supporting `/comandos`, `/pantalla`, `/off`, and `/on`.

## Development

```bash
npm install
npm run dev
```

Runs the Vite dev server on `http://0.0.0.0:3000`.

## Production Build & Lint

```bash
npm run build
npm run lint
```
