# Flashcards

Chinese-Vietnamese spaced repetition, Vietnamese interface, data kept in the browser. Spec and tickets: `.scratch/flashcards-v1/`.

## Commands
- `pnpm dev`, `pnpm build`, `pnpm test`, `pnpm typecheck`, `pnpm lint`. Run the last four before calling a change done.
- Stop any dev server you start.

## Layout
- `src/core/`: the app core, plain TypeScript with no React. All behaviour and business rules.
  - `app.ts`: `createApp({ storage, clock })`, the composition point.
  - `store.ts`: shared `read` / `write` / `subscribe` / `changed` (re-render without saving). `upgradeCard.ts` brings older cards up to date. `types.ts`: persisted shapes (`AppData`).
  - One file per concern (`decks.ts`, `cards.ts`), each exporting `<concern>Operations(store)`.
  - `cards.ts` also exports `trimCardInput` and `isDuplicate` (pass the card's own id when editing); `pinyin.ts` has `suggestPinyin`. Reuse them.
- `src/ui/`: client components, one folder per screen area. `useApp.ts` gives screens the core.
  - `ui/decks/`: deck list (`/`); per-deck controls belong in `DeckRow`.
  - `ui/deck/`: one deck (`/decks/[deckId]`). `DeckScreen` composes the sections; the card table is `CardTable`, `CardRow`, `columns.ts`.
  - `ui/study/`: the flip-card session (`/study`, `/decks/[deckId]/study`).
- Scheduling: `core/study.ts` (session, rating, sibling rule, daily new-word limit; `sessionQueue` also drives due counts) over `scheduling.ts` (ts-fsrs). The limit is set in `core/settings.ts` and `ui/settings/`. Per-day counts are in `AppData.studyDays`; `localDate.ts` gives local days.
- Streak: `core/streak.ts`. `store.write` calls `trackStreak`, which records the next day with something to study while that data still exists. Do not derive past days from current cards, and do not save around `store.write`.
- Backup: `core/backup.ts` (versioned file) with `core/backupData.ts` (validation); `ui/backup/`. A new persisted field must be added to the validation, and decide what files without it mean.
- `src/app/`: routes only; each page renders one screen from `src/ui`.

## Conventions
- A new feature is a new core file, spread into `createApp` with one line, plus new components. Keep edits to shared files small.
- TDD at one seam: the public interface returned by `createApp`, with `memoryStorage()` and `fakeClock()` (`testing.ts`). Tests sit beside the core file. Screens have no automated tests; check them by hand at phone width.
- Screens never read storage or `Date` directly and hold no business rules. Time comes from `store.clock`.
- Operations a learner can get wrong return `Result` with an error code; `src/ui/messages.ts` maps codes to Vietnamese. No English in the interface.
- Change data only through `store.write`, returning new objects. It re-renders every screen using `useApp`.
- A new top-level `AppData` field needs a default in `emptyData()`, so previously saved data still loads.
- All per-card state (review states included) lives on the `Card` record. Edit by spreading the existing card; delete and undo move the whole record, so history survives.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
