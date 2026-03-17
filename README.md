# Pocket Arcade

A rebuilt mini-game collection powered by React, TypeScript, Vite, and Tailwind CSS.

## What changed

- Single app shell with one routing model based on URL hash segments
- Shared layout and panel components for a more consistent UI
- Persistent arcade system that tracks runs, best records, last played game, and recent results
- Dedicated not-found screen for invalid hash routes
- Reducer-driven Tetris logic with cleaner spawn, lock, clear, pause, and restart behavior
- Reworked Click Monster arena with persistent best score and more stable timing
- Global visual system with reusable tokens instead of leftover starter styles

## Games

### Tetris

- Proper game-over handling when the spawn line is blocked
- Next-piece preview
- Pause and resume support
- Keyboard-only controls with clearer action mapping
- Ghost piece preview and simple wall kicks

### Click Monster

- 20-second reaction round
- Stable reposition timing
- Immediate reposition after every hit
- Best score stored in browser local storage
- Fully localized UI labels for both English and Traditional Chinese

## Project structure

```text
src/
- components/
  - GameLayout.tsx
  - Panel.tsx
- games/
  - clickMonster/
  - petRaising/
  - tetris/
  - index.ts
  - types.ts
- pages/
  - GameHub.tsx
- App.tsx
- index.css
- main.tsx
```

## Development

```bash
npm install
npm run dev
```

## Quality checks

```bash
npm run check
npm run test
npm run test:coverage
npm run verify
```

`npm run verify` runs typecheck, lint, unit tests, and production build in sequence.

## Continuous integration

- GitHub Actions workflow: [.github/workflows/ci.yml](.github/workflows/ci.yml)
- CI command: `npm run ci`
- Coverage report artifact is uploaded from the `coverage/` directory on every workflow run

## Build and deploy

```bash
npm run build
npm run deploy
```

`npm install` will also sync the lockfile with the added `gh-pages` dependency.
