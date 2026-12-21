Status: ready-for-agent

# Flashcards v3: type the hanzi

## Problem Statement

I study Chinese words from Vietnamese. Today I see a Vietnamese meaning, try to recall the hanzi in my head, flip the card, and grade myself. That never proves I can actually write the characters: it is easy to feel I knew a word when I only recognised it once I saw it. Typing pinyin is already checked, but pinyin is not the thing I want to be sure of. I want to prove to myself that I can produce the Chinese characters.

## Solution

Add a second way to study, "Gõ chữ Hán" (type the hanzi). It shows a Vietnamese card (the meaning and the word types) with a text box. I type the Chinese characters with my phone or computer keyboard (not pinyin as the answer), and the app checks them against the card.

- A correct answer lets me say how hard it was (Khó, Được, Dễ).
- A wrong answer shows the right characters and which of mine were wrong, and counts as Quên.
- It uses the same schedule as the existing meaning-to-hanzi ("recall") cards, so typing is simply a stricter way to answer them and I do not end up with two competing schedules for one skill.
- The usual flip-card study stays exactly as it is.

## User Stories

1. As a learner, I want a "Gõ chữ Hán" way to study next to the normal "Học", so that I can choose to be tested by typing.
2. As a learner, I want the link on the deck list, next to each deck's "Học", so that I can type-study one deck from where I already start.
3. As a learner, I want the link next to "Học tất cả" on the deck list, so that I can type-study every deck at once.
4. As a learner, I want the link on a deck's own page, next to "Học bộ thẻ này", so that I can type-study the deck I am looking at.
5. As a learner, I want each mode to have its own address, so that I can bookmark or reopen the typing mode directly.
6. As a learner, I want the existing flip-card study to behave exactly as before, so that nothing I rely on changes.
7. As a learner, I want the typing screen to show the Vietnamese meaning of the word, so that I know which word to write.
8. As a learner, I want the typing screen to show the word types of the card, so that I can tell apart words with a similar meaning.
9. As a learner, I want the pinyin, the example sentence and the hanzi hidden until I answer, so that the question is not answered for me.
10. As a learner, I want a text box that takes characters from my Chinese keyboard, so that I can type the hanzi directly.
11. As a learner, I want pressing Enter to submit my answer, so that I can work quickly from the keyboard.
12. As a learner, I want Enter to be ignored while my keyboard is still composing characters, so that confirming a candidate does not submit a half-typed answer by mistake.
13. As a learner on Safari, I want the same protection even though it reports composition differently, so that the screen works on every browser I use.
14. As a learner, I want a "Kiểm tra" button as well as Enter, so that I can submit by tapping on a phone.
15. As a learner, I want pressing Enter on an empty box to do nothing, so that I never throw away a card by accident.
16. As a learner, I want full-width characters and stray spaces in my answer ignored, so that my input method does not make a correct answer wrong.
17. As a learner, I want punctuation in my answer ignored, so that adding or leaving out a mark does not decide whether I knew the word.
18. As a learner, I want only the stored simplified characters accepted, so that the check is simple and predictable.
19. As a learner, I want a traditional character where simplified is stored to be marked wrong, so that I learn the form this app teaches.
20. As a learner, I want my answer compared against the whole stored hanzi, so that a word counts as right only when I wrote all of it.
21. As a learner, I want a clear "correct" result when I am right, so that I get immediate confirmation.
22. As a learner, I want a clear "wrong" result when I am not, so that I do not mistake a miss for a pass.
23. As a learner, I want to see the correct hanzi after a wrong answer, so that I can learn it.
24. As a learner, I want each character of my answer marked right or wrong against the correct hanzi, so that I see where I slipped.
25. As a learner, I want missing or extra characters shown in that comparison, so that a short or long answer is explained too.
26. As a learner, I want a wrong answer to count as Quên automatically, so that I cannot rate a miss as easy.
27. As a learner, I want to press "Tiếp" after a wrong answer to move on, so that I have time to read the correction first.
28. As a learner, I want the Quên rating saved when I press "Tiếp", so that the card comes back at the right time.
29. As a learner, I want nothing saved if I leave before pressing "Tiếp", so that a half-finished card is not graded.
30. As a learner, I want to choose Khó, Được or Dễ after a correct answer, so that I still say how hard the word felt.
31. As a learner, I want the rating saved when I choose it, so that the card's schedule moves on.
32. As a learner, I want a wrong answer not to be retried in the same session, so that the session stays short and behaves like flip mode.
33. As a learner, I want a "Không nhớ" button, so that I can give up on a word without typing nonsense.
34. As a learner, I want "Không nhớ" to reveal the hanzi and count as Quên, so that giving up and failing are treated the same.
35. As a learner, I want to skip a card to another one without rating it, so that a stuck word does not block the session.
36. As a learner, I want skipping to stay inside the typing session, so that I am never dropped onto a card I cannot type.
37. As a learner, I want typing to use the same schedule as the meaning-to-hanzi cards, so that my progress on writing is one number, not two.
38. As a learner, I want a typed answer to be graded by the same scheduling as a flipped one, so that intervals mean the same in both modes.
39. As a learner, I want a typed answer to count toward today's study and my streak, so that typing practice is not worth less than flipping.
40. As a learner, I want only words I have already met as hanzi-to-meaning cards in typing mode, so that I am never asked to write a word I have never seen.
41. As a learner, I want every due meaning-to-hanzi card to be reachable in typing mode, so that none is hidden because its other direction is due earlier.
42. As a learner, I want the word-type filter to work in typing mode, so that I can practise only verbs or only nouns.
43. As a learner, I want the one-direction-per-day rule between the two directions of a word to keep working, so that a word is not asked both ways in one day.
44. As a learner, I want a friendly message when nothing is due to type, so that an empty screen is explained.
45. As a learner, I want that message to point me to normal study, so that I know how to get words ready for typing.
46. As a learner, I want the remaining count to show only cards I can type, so that the number matches what I will see.
47. As a learner, I want all the text on the screen in Vietnamese, like the rest of the app, so that the interface is consistent.
48. As a learner, I want the Chinese characters rendered as simplified Chinese, so that glyphs look right on my device.
49. As a learner on a phone, I want the typing screen to fit and be usable at phone width, so that I can study on the go.
50. As a learner, I want my data kept in the browser as before, so that nothing is sent anywhere.
51. As a learner with an existing backup, I want it to keep importing and exporting unchanged, so that the new mode never breaks my saved data.
52. As a maintainer, I want the hanzi check to be pure logic that does not depend on the screen, so that it can be tested on its own.
53. As a maintainer, I want typing mode to need no new stored fields, so that no data upgrade is required.

## Implementation Decisions

- **Scheduling:** typing mode is a way to answer the existing meaning-to-hanzi ("recall") direction. It introduces no new direction value and no new stored field, so the backup format and card upgrade code are untouched. A typed answer is rated through the same rating operation as a flipped one.
- **Study session selection:** the operations that build the session queue, report the current session and skip to another card gain an optional "only this direction" parameter. When it is given as the recall direction, the direction of each word is chosen among recall alone, so every due recall card is reachable even if its other direction is due earlier. When it is omitted, behaviour is exactly as before. New words are still first met in the hanzi-to-meaning direction, so they never appear in a typing session. The one-direction-per-day hold between a word's directions and the daily new-word limit keep their existing rules. The word-type filter works with the new parameter.
- **Hanzi check:** a new pure module with an operation exposed on the app, alongside the pinyin check. It takes the card's stored hanzi and the typed text and returns one result per character (expected, typed, correct) plus whether the whole answer is correct. Rules: NFKC normalisation, trim, ignore whitespace and punctuation, exact comparison against the stored simplified hanzi, no alternative forms and no traditional-character tolerance. Missing and extra characters are represented in the per-character result so a diff can be shown.
- **Rating rules:** a wrong answer, or "Không nhớ", is rated Quên and the learner cannot choose another grade. A correct answer lets the learner choose Khó, Được or Dễ. The rating is saved when the learner presses "Tiếp" (wrong) or picks a grade (correct), never when the answer is merely checked, because the study view resets when a card is rated and must keep showing the result until then. Leaving the screen before that saves nothing.
- **No retry:** a wrong card is not asked again in the same session.
- **Routes and entry points:** two new routes (all decks, and one deck) render the existing study screen in a "type" mode. A "Gõ chữ Hán" link sits next to each existing "Học" link on the deck row, the all-decks control and the deck page. The existing study routes are unchanged.
- **Typing view:** a new view beside the flip-card view, not a modification of it. The question side shows the Vietnamese meaning and word types only, with no hint button. The answer side shows the check result, the per-character comparison, the correct hanzi, and either the grade buttons or "Tiếp". Controls are "Kiểm tra", "Không nhớ" and the existing skip. Submitting reuses the existing guard that ignores Enter while an input method is composing (including the Safari quirk). The input reuses the existing text-box styling and disables auto-capitalisation, auto-correction and spell-checking.
- **Empty state:** when no recall card is due (including after the type filter), show "Chưa có thẻ nào để gõ. Hãy học lật thẻ trước." with a link to normal study.
- **Language:** all interface text is Vietnamese and hard-coded, like the rest of the app. Chinese text is marked as simplified Chinese.
- **Business rules stay in the core:** screens only call app operations and hold no rules. Learner-facing errors keep using the existing result type and message mapping.
- **Framework:** the project's `AGENTS.md` requires reading the bundled Next.js docs before writing Next code, because this version differs from older ones.

## Testing Decisions

- **What a good test is:** it drives the app through its public interface and asserts on observable behaviour (what the session returns, what the check reports, what the schedule becomes), not on how those are computed internally.
- **One seam:** the app created with in-memory storage and a fake clock, as the existing study and pinyin tests do. No new seam.
- **Session tests:** a session restricted to recall returns only recall cards; a due recall card is returned even when its other direction is due earlier; a brand-new word never appears; the one-direction-per-day hold still applies; the word-type filter and daily new-word limit still apply; skipping stays inside the restricted session; an unrestricted session returns exactly what it did before.
- **Hanzi check tests:** a table of cases covering exact match, NFKC and full-width input, surrounding and inner whitespace, punctuation, traditional characters marked wrong, a missing character, an extra character, a wrong character in the middle, and empty input.
- **Rating tests:** a wrong or given-up answer rated Quên and a correct one rated with a chosen grade change the schedule of the recall direction only, and count for today's study and the streak, using the existing rating operation.
- **Prior art:** the typed-pinyin check tests (table-driven) and the study session tests.
- **Not automated:** the screens, routes and input-method behaviour have no automated tests in this repo. Check them by hand at phone width, including Enter during composition on a desktop browser and on Safari.
- **Before done:** run the test, typecheck, lint and build commands.

## Out of Scope

- A hint button (for example revealing pinyin) and "assisted" answers.
- Accepting traditional characters, alternative forms, or several accepted answers per card.
- Retrying a wrong answer in the same session, or retyping the correct answer.
- Mixing flip cards and typing cards in one session.
- Typing the pinyin or the meaning, or typing in the hanzi-to-meaning direction.
- A separate schedule for typing, or any new stored field or backup change.
- A mode setting in Settings or remembering the last mode used.
- Automated screen tests.

## Further Notes

- Because new words are always met as hanzi-to-meaning cards first and the other direction is held until the next day, typing mode is empty on a learner's first day. The empty-state message is there to explain this.
- Cards whose stored hanzi contains several forms have no special handling: the whole stored string must match. Revisit if real data shows this matters.
- Related earlier work: the typed-pinyin check in `.scratch/flashcards-v2/`.
