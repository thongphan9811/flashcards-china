# 01: Typing session matches "Học" and ignores the hold

**What to build:** a study session restricted to the recall direction (typing the hanzi) covers the same words as an unrestricted session, in the same order, each asked meaning to hanzi. It does not wait until the next day: a word flipped today is available at once, and a brand-new word is included. Rating a recall card works even when the other direction was shown today. A card rated Quên returns when its short step falls due, like in flip study. No UI in this ticket: it is verified through the app's public interface. See `.scratch/flashcards-v3-1/spec.md`.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] A recall-restricted session returns the same words, in the same order, as an unrestricted session with the same deck and word-type filters, each in the recall direction.
- [ ] A never-rated word is included and counts against the daily new-word limit, including words already met today in either mode.
- [ ] A word whose other direction was shown today is still returned (the hold is not read in a restricted session).
- [ ] A card rated Quên in a restricted session returns once its short step is due, and not before; the v3 filter that hides short steps not yet due is removed.
- [ ] The remaining count and "can skip" reflect the restricted session; skip stays inside it and does not rate.
- [ ] Rating a recall card succeeds when the other direction was shown today if the restriction is given, and still fails with the hold error in flip study.
- [ ] Rating a never-rated word through typing counts as one new word and one review for the day, updates the streak, and changes only the recall schedule.
- [ ] A session with no restriction behaves exactly as before; existing study, session and rating tests pass, and the v3 tests that asserted the reversed rules (new words excluded, hold applied, no retry) are rewritten to the new rules.
- [ ] Tests go through the app with in-memory storage and a fake clock; test, typecheck, lint and build pass.
