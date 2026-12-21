# 02: Hanzi check operation

**What to build:** a `checkHanzi` operation on the app, alongside the pinyin check. Given a card's stored hanzi and the learner's typed text, it says whether the answer is right and gives one result per character so a screen can show where the learner went wrong. Pure logic, no UI.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] An exact match is correct.
- [ ] NFKC normalisation applies, so full-width input from a Chinese keyboard still matches.
- [ ] Surrounding and inner whitespace is ignored.
- [ ] Punctuation is ignored.
- [ ] Traditional characters where simplified is stored are marked wrong.
- [ ] A wrong character in the middle is marked wrong at its position.
- [ ] A missing character and an extra character are both represented in the per-character result.
- [ ] Empty input is not correct.
- [ ] The result gives, per character, the expected character, the typed character and whether it is correct, plus an overall correct flag.
- [ ] Tests are table-driven (like the pinyin check tests) and go through the app; test, typecheck, lint and build pass.
