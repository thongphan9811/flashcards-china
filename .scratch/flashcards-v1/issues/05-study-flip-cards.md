# 05: Study with flip cards

**What to build:** A learner studies one deck or all decks in both directions, flips each card and rates it, and sees when it comes back.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Both directions (hanzi to meaning, meaning to hanzi) are scheduled separately with an FSRS library
- [ ] Again, Hard, Good and Easy buttons update the schedule, and a forgotten card comes back
- [ ] A session contains all due reviews plus new cards
- [ ] Once one direction of a word is shown on a day, the other waits for a later local day, even if due
- [ ] The session shows how many cards remain, and leaving keeps the ratings given
- [ ] The deck list shows due counts and the card table shows the next review date
- [ ] Behaviour is tested through the app core, advancing the clock
