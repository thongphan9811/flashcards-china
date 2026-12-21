Status: ready-for-agent

# Flashcards v3.1: typing mode available right away

Enhances `.scratch/flashcards-v3/spec.md` (the "Gõ chữ Hán" typing mode, merged to main). Where this spec and v3 disagree, this spec wins. Everything v3 does not mention here stays as it is.

## Problem Statement

"Gõ chữ Hán" is hard to use. It only shows words I have already studied with flip cards, and only from the day after, because the app holds a word's second direction until the next day. So on my first day it is empty, and after I finish flipping a deck the "Học" and "Gõ chữ Hán" buttons both disappear, right when I want to type the words I just saw. When it is empty, it tells me to go and flip first. It also behaves differently from "Học" in other ways: a word I forgot does not come back in the same session. I want it to be as simple as "Học bộ thẻ này": press it and get cards.

## Solution

"Gõ chữ Hán" shows the same words as "Học" (the same due words, the same new words, in the same order, with the same daily new-word limit), every one of them asked as Vietnamese meaning to hanzi. There is no waiting until the next day: a word I flipped a minute ago can be typed now, and typing a word never blocks flipping it. A word I have never seen can be typed too: a wrong answer, or "Không nhớ", shows me the hanzi and counts as Quên. A forgotten word comes back later in the same session, like in "Học". The button stays where it is and looks the same, and it appears whenever there is something to type. When nothing is left, the screen says what "Học" says.

## User Stories

1. As a learner, I want "Gõ chữ Hán" to show the same words as "Học", so that typing is as simple as flipping.
2. As a learner, I want "Gõ chữ Hán" on a deck to show the words of that deck that "Học bộ thẻ này" would show, so that I can practise one deck.
3. As a learner, I want "Gõ chữ Hán" from the deck list to cover all decks like "Học tất cả", so that I can practise everything.
4. As a learner, I want the words in the same order as "Học" (what is due first, longest waiting first, then new words), so that typing does not change my priorities.
5. As a learner, I want every card asked as meaning to hanzi, so that I always practise writing.
6. As a learner, I want to type a word I flipped earlier today without waiting until tomorrow, so that I can reinforce it while it is fresh.
7. As a learner, I want typing a word to never block flipping it, so that the two ways of studying do not get in each other's way.
8. As a learner, I want flipping a word to never block typing it, so that I can switch modes at any time.
9. As a learner, I want one word to be allowed to be asked both ways on the same day, so that I am not forced to wait.
10. As a learner, I want typing and flipping to keep separate schedules, so that rating one does not move the other.
11. As a learner, I want brand-new words to be included in typing mode, so that typing works on my first day.
12. As a learner, I want a new word to show the meaning and a text box, so that I can have a go even if I have not seen the hanzi.
13. As a learner, I want a wrong answer on a new word to show me the correct hanzi, so that I learn it.
14. As a learner, I want "Không nhớ" on a new word to reveal the hanzi without typing, so that I can give up cleanly.
15. As a learner, I want a wrong or given-up new word to count as Quên, so that it comes back soon.
16. As a learner, I want a correct answer to let me choose Khó, Được or Dễ, so that I still say how hard it was.
17. As a learner, I want a word first met in typing mode to count as one new word today, so that my daily limit means the same in both modes.
18. As a learner, I want the daily new-word limit to be shared between flipping and typing, so that I never meet more new words than I chose.
19. As a learner, I want typing mode to stop showing new words once the daily limit is reached, so that it follows the same rule as "Học".
20. As a learner, I want a word forgotten in typing mode to come back in the same session when its short step is due, so that I get another chance, like in "Học".
21. As a learner, I want a forgotten word not to come back instantly, so that I do not just retype what I just read.
22. As a learner, I want skip to jump to another card of the typing session without rating, so that a stuck word does not block me.
23. As a learner, I want skip to stay inside the typing session, so that I am not thrown into flip cards.
24. As a learner, I want the "Gõ chữ Hán" button to look and sit exactly as before, so that nothing about the deck screens feels different.
25. As a learner, I want the "Gõ chữ Hán" button to appear whenever there is at least one card to type, so that I can type right after finishing flip cards.
26. As a learner, I want the button to show even when "Học" is hidden because I finished flipping, so that I can carry on with typing.
27. As a learner, I want the button to be hidden when there is nothing to type, so that I never open an empty screen by mistake.
28. As a learner, I want the "N cần học" count on the deck to keep meaning what it meant, so that the numbers do not change under me.
29. As a learner, I want the "Học" button to keep appearing under its current condition, so that flip study is unchanged.
30. As a learner, I want typing mode to say "Bạn đã học xong" with my streak when nothing is left, so that it matches "Học".
31. As a learner, I want typing mode to say there are no words of the chosen type left when the word-type filter leaves nothing, so that I understand the empty screen.
32. As a learner, I want the old message telling me to flip cards first to be gone, so that I am not sent somewhere I do not need to go.
33. As a learner, I want the word-type filter to work in typing mode as in "Học", so that I can type only verbs or only nouns.
34. As a learner, I want the remaining count to match what I will actually be asked, so that the number is honest.
35. As a learner, I want typing a word to count for today's study and my streak, so that practice is never worth less.
36. As a learner, I want leaving the typing screen without answering to save nothing, so that a half-finished card is not graded.
37. As a learner, I want the answer check, per-character comparison, "Không nhớ" and the IME Enter guard to keep working as in v3, so that nothing I already rely on breaks.
38. As a learner, I want flip-card study to behave exactly as before, including the one-direction-per-day rule, so that nothing I rely on changes.
39. As a learner with an existing backup, I want export and import to keep working unchanged, so that my saved data is safe.
40. As a maintainer, I want typing mode to need no new stored fields, so that no data upgrade is needed.
41. As a maintainer, I want the typing session to differ from the flip session only in the direction asked and in ignoring the hold, so that there is one set of queue rules to understand.

## Implementation Decisions

- **Session scope:** the one-direction option added in v3 changes meaning. A session restricted to the recall direction now covers every word the unrestricted session would cover (due words, brand-new words up to the daily limit, and short steps), and each word is asked in the recall direction alone. Ordering, deck and word-type filters and the daily new-word limit are the same as for flip study. A session with no restriction behaves exactly as today.
- **New words in a recall session:** a never-rated word is no longer left out. It is asked in the recall direction and counts against the daily new-word limit exactly as a new word does in flip study.
- **The one-direction-per-day hold:** a recall-restricted session does not read the hold: a word whose other direction was shown today is still asked. Flip study keeps reading and writing the hold unchanged.
- **Rating without the hold:** rating a card in typing mode must succeed even if the other direction was shown today, so the rating operation needs a way to be told the hold does not apply (for example, the restricted direction is passed along with the rating). Rating in flip study keeps refusing when the other direction was shown today.
- **Showing a card:** the typing view no longer records the "shown today" marker, so typing never creates a hold on the flip direction. Flip study still records it.
- **Retry:** the v3 rule that hides short steps not yet due in a restricted session is removed. A card rated Quên returns when its short step falls due, as in flip study. The "not asked again in the same session" rule from v3 is dropped.
- **Counting and streak:** rating in typing mode goes through the existing rating operation, so the day's review count, the new-word count (a never-rated word counts as one new word) and the streak work as before. No new stored field and no backup or upgrade change.
- **Deck screens:** the "Gõ chữ Hán" link keeps its look, label and places (deck row, "Học tất cả", deck page). It is shown when the typing session for that scope is non-empty, counted by the typing session itself, not by the flip due count. The "Học" link and the "N cần học" count keep their current meaning and condition. This means the deck list and deck page need the typing count alongside the flip due count.
- **Empty state:** the typing screen reuses the flip screen's empty messages: the "finished" message with the streak, and the "no words of this type left" message when the type filter leaves nothing. The typing-only message and its link to flip study are removed.
- **Unchanged from v3:** the hanzi check (normalisation, simplified only, per-character result), the question side (meaning and word types only, no hint), the answer flow (Kiểm tra or Enter, correct then pick a grade, wrong then correct hanzi and "Tiếp" rates Quên, "Không nhớ", skip), the IME Enter guard, the routes and the interface language.
- **Reversed from v3:** new words never appearing in typing mode; typing waiting a day after flipping; "not asked again in the same session"; the "Chưa có thẻ nào để gõ" empty state and its link.
- **Known side effect:** a word first met by typing has no review in the other direction, so flip study later shows it as an ordinary card, not as a new word, and it is not capped by the daily limit. This was accepted.
- **Business rules stay in the core:** screens only call app operations.

## Testing Decisions

- **What a good test is:** it drives the app through its public interface and asserts on what the learner would see (which cards a session returns, what the counts are, what the schedule becomes), not on how the queue is computed.
- **One seam:** the app created with in-memory storage and a fake clock, as in v3 and the existing study tests. No new seam.
- **Session tests (recall-restricted):** it returns the same words as an unrestricted session, in the same order, each in the recall direction; a never-rated word is included and respects the daily new-word limit (including words already met today in the other mode); a word flipped today is returned immediately; a word typed today does not block its flip direction and flipping it still works; a card rated Quên returns once its short step is due and not before; the word-type and deck filters apply; skip stays inside the restricted session; the remaining count matches.
- **Rating tests:** rating recall for a word whose recognise direction was shown today succeeds when the restriction is given and still fails in flip study; a new word rated through typing counts as one new word for the day, adds to the day's reviews and updates the streak; only the recall schedule changes.
- **Deck count tests:** the typing count for a deck is greater than zero right after the deck's flip due count falls to zero, and is zero when there is nothing to type; the flip due count is unchanged.
- **Regression:** every existing study, session and rating test passes without edits; the v3 tests that assert the reversed rules (new words excluded, hold applied, no retry) are rewritten to the new rules.
- **Prior art:** the v3 recall-session tests and the existing study session and rating tests.
- **Not automated:** screens, routes and input-method behaviour have no automated tests in this repo. Check by hand at phone width: the button after finishing a flip session, a new word, "Không nhớ", the empty message, Enter during composition on desktop and Safari.
- **Before done:** run the test, typecheck, lint and build commands.

## Out of Scope

- Showing a new word as a flip card before typing it, or any hint button.
- A typing-specific count or list of words on the screens beyond showing or hiding the button.
- A separate daily limit for typing, or a setting to choose between the old and new behaviour.
- Mixing flip and typing cards in one session.
- Accepting traditional characters or alternative forms.
- Changing "Học", its hold rule, its due count or its empty messages.
- Any new stored field, backup change or data upgrade.
- Automated screen tests.

## Further Notes

- Because the hold is ignored in typing mode, one word can be reviewed in both directions on the same day. Each direction keeps its own schedule, so this does not corrupt either one.
- Practical effect for a new learner: on day one, typing mode asks for hanzi they have not seen. A wrong or given-up answer reveals the hanzi and schedules a quick return, which is the intended teaching path.
- The reviewer of v3 flagged that the screen decides the rating rule ("wrong means Quên"), and several naming and duplication points. Those are not part of this spec; they can be picked up separately.
