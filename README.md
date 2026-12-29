# Chess Royale — Phase 1

A mobile-first, offline-ready chess web app foundation.

## What's included
- Premium light theme and classical chess-inspired brand mark
- Main menu with Player vs Computer and Local Two Player entry points
- Player setup with names and four selectable avatar identities:
  - Dr. Doom
  - Saitama
  - Lelouch
  - Ashraful (comedic avatar placeholder treatment)
- Working local chessboard powered by `chess.js`
- Legal move validation, check/checkmate/draw detection, move history
- Undo and New Game controls
- Vite project structure and basic PWA service worker

## Run locally
Install Node.js, then in this folder:

```bash
npm install
npm run dev
```

Open the local address shown by Vite.

## Build
```bash
npm run build
npm run preview
```

## Important Phase 1 notes
- The Computer mode is currently a setup/UI placeholder. Stockfish AI will be integrated in a later phase.
- The four avatar designs are currently stylized initials/placeholders. Final character artwork will be added as local assets in a later phase.
- The Google Fonts import is a visual enhancement only. For a fully self-contained offline release, replace it with bundled font files or remove the import.
- This is a web project foundation. Android APK packaging and GitHub Actions automation will be added after the core app is stable.
