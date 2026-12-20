# 08: Backup export and import

**What to build:** A learner downloads everything as a backup file and restores it on this or another device.

**Blocked by:** 06, 07

**Status:** resolved

- [x] Export produces one versioned file with decks, cards, review states, settings and study activity
- [x] Import asks for confirmation, then replaces all data without merging
- [x] An invalid file is rejected and existing data is unchanged
- [x] An export followed by an import restores the same state
- [x] Behaviour is tested through the app core
