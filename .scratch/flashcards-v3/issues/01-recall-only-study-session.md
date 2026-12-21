# 01: Recall-only study session

**What to build:** the study session operations (the queue, the current session and skip) accept an optional "only this direction" parameter. When it is the recall direction, the session contains only meaning-to-hanzi cards, and every due recall card is reachable even when the word's other direction is due earlier. With no parameter, behaviour is exactly as before. No UI in this ticket: it is verified through the app's public interface.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] A session restricted to recall returns only recall cards.
- [ ] A due recall card is returned even when its recognise sibling is due earlier.
- [ ] A brand-new word (never rated) never appears in a recall-only session.
- [ ] The one-direction-per-day hold between a word's directions still applies.
- [ ] The word-type filter and the daily new-word limit still apply.
- [ ] The remaining count and "can skip" reflect only the cards in the restricted session.
- [ ] Skipping in a restricted session only ever jumps to another recall card.
- [ ] A session with no direction given returns exactly what it did before (existing tests pass unchanged).
- [ ] Tests are written through the app with in-memory storage and a fake clock; test, typecheck, lint and build pass.
