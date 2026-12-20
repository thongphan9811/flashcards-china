# Flashcards

A personal Chinese–Vietnamese flashcard app with spaced repetition (FSRS). The interface is in Vietnamese. Data stays in the browser; use backup export and import to move it between devices.

## Features
- Decks, single-card form with automatic pinyin, bulk paste with preview
- Editable, searchable card table with Undo on delete
- Study in both directions, with a daily new-word limit and streak
- Backup export and import

## Run it
Needs Node 24 and pnpm.

    pnpm install
    pnpm dev          # http://localhost:3000

## Checks
    pnpm test
    pnpm lint
    pnpm typecheck
    pnpm build

See `AGENTS.md` for the code layout, and `.scratch/flashcards-v1/` for the spec and tickets.
