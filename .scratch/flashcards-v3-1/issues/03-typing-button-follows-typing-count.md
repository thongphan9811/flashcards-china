# 03: "Gõ chữ Hán" button follows the typing count

**What to build:** the "Gõ chữ Hán" button looks and sits exactly as before, but it appears whenever there is at least one card to type, counted by the typing session itself, not by the flip due count. So after I finish flipping a deck, "Học" can disappear while "Gõ chữ Hán" is still there.

**Blocked by:** 01 (Typing session matches "Học" and ignores the hold).

**Status:** ready-for-agent

- [ ] Each deck summary has a typing count (cards in the typing session of that deck) next to the existing flip due count, and there is a way to get the typing count for all decks.
- [ ] The typing count is greater than zero right after a deck's flip due count falls to zero, and is zero when there is nothing to type.
- [ ] The "Gõ chữ Hán" link on the deck row, next to "Học tất cả" and on the deck page shows when the matching typing count is above 0, and not otherwise.
- [ ] The link keeps its label, style and place; the "Học" link keeps its current condition.
- [ ] The "N cần học" count keeps its current meaning and value.
- [ ] Count tests go through the app with in-memory storage and a fake clock; the three screens are checked by hand at phone width; test, typecheck, lint and build pass.
