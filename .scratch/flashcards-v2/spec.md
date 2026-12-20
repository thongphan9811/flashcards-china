# Flashcards v2: word types, skip and typed pinyin

Status: ready-for-agent

## Problem Statement

The Hán Việt column does not help me study, and I cannot group my words by word type. When a card comes up that I do not want to answer yet, I can only flip and rate it. I also have no way to check whether I really remember a word's pinyin and tones.

## Solution

Replace Hán Việt with "Loại từ" (word type), which I can use to filter the card table and to study one type. Add a Skip button that jumps to another random word. Add an optional pinyin box that compares what I type, with tone numbers, against the card's pinyin.

## User Stories

Word types
1. As a learner, I want to give a word one or more word types, so that I can group similar words.
2. As a learner, I want to leave the word type empty, so that adding a word stays quick.
3. As a learner, I want the types to be short English codes, so that they are fast to read and type.
4. As a learner, I want to pick types in the add form, so that I do not mistype them.
5. As a learner, I want to change a card's types in the table, so that I can classify words I already have.
6. As a learner, I want the table to show each word's types, so that I can see them at a glance.
7. As a learner, I want the answer side of a study card to show the types, so that I learn how the word is used.
8. As a learner, I want to give types as the third field in bulk paste, separated by commas, so that I can classify a whole lesson at once.
9. As a learner, I want an unknown code marked in the paste preview, so that I can fix it before saving.
10. As a learner, I want to filter a deck's table by type, so that I can review one group of words.
11. As a learner, I want to study only one type within a deck, so that I can drill, for example, verbs.
12. As a learner, I want to study only one type across all decks, so that I can drill it everywhere.
13. As a learner, I want a word with several types to appear under each of them, so that nothing is hidden.
14. As a learner, I want words without a type to appear under "All", so that they are still studied.
15. As a learner, I want my old cards and old backup files to keep working, so that I lose only the Hán Việt values.

Skip
16. As a learner, I want to skip the current card, so that I can move on without rating it.
17. As a learner, I want Skip to jump to a random other card in the session, so that the order is not predictable.
18. As a learner, I want a skipped card to come back later in the session, so that I do not miss it.
19. As a learner, I want skipping not to change the schedule, streak or daily new-word count, so that it costs nothing.
20. As a learner, I want the normal order to stay as it is when I do not press Skip, so that overdue words still come first.
21. As a learner, I want Skip unavailable when only one card is left, so that it never does nothing silently.

Typed pinyin
22. As a learner, I want to type a word's pinyin before flipping, so that I can test my memory of it.
23. As a learner, I want the box in both study directions, so that I practise it either way.
24. As a learner, I want the box to be optional, so that I can just flip.
25. As a learner, I want Enter to flip the card and check my answer, so that I do not need the mouse.
26. As a learner, I want each syllable marked right or wrong, so that I know which tone I missed.
27. As a learner, I want to type tones as numbers, so that I do not need a pinyin keyboard.
28. As a learner, I want a neutral syllable accepted without a number, so that 结实 is `jie1 shi`.
29. As a learner, I want `v` accepted for `ü`, so that 绿 is `lv4`.
30. As a learner, I want spacing and capitals ignored, so that I am not marked wrong for typing style.
31. As a learner, I want to still choose the rating myself, so that a typo does not reset a word.

## Implementation Decisions

- **Word type codes:** `n`, `v`, `adj`, `adv`, `mw`, `pron`, `prep`, `conj`, `idiom`, `other`. A card has zero or more. The Vietnamese column header is "Loại từ".
- **Schema:** the Hán Việt field is removed from cards and a list of word types is added. Stored data and backups without word types load with an empty list. Hán Việt values are discarded, not migrated.
- **Bulk paste field order:** hanzi, meaning, word types (comma-separated), example.
- **Search:** text search no longer covers Hán Việt. The type filter combines with text search.
- **Study filter:** a session takes an optional deck and an optional type. The daily new-word limit is still shared across everything.
- **Skip:** picks at random among the other cards of the current session. The source of randomness is passed into the app core, like the clock. Skipping records no rating. A skipped card was still shown, so the existing sibling rule applies to it.
- **Pinyin check:** a pure function in the app core comparing typed text with the card's stored pinyin, returning a result per syllable. It never changes the schedule.
- **Matching:** each syllable is its letters followed by its tone number (1–4). A neutral syllable has no number, and `5` or `0` is also accepted. A missing or wrong tone is wrong. Spaces are optional, case is ignored, and `v` equals `ü`.

| Card pinyin | Typed, correct |
| --- | --- |
| shěn hé | shen3 he2 |
| tà shí | ta4 shi2 |
| guān niàn | guan1 nian4 |
| jiē shi | jie1 shi |
| lǜ | lv4 |

`guan1 nian2` for 观念 is wrong.

## Testing Decisions

- Test behaviour through the app core's public interface, with in-memory storage, a controllable clock and, new here, a controllable source of randomness. This is the same single seam as v1.
- Cover: the matching table above plus wrong, missing and extra syllables; word types in add, edit, paste and filtered sessions; skip leaving schedule, streak and new-word count unchanged; loading v1 data and v1 backups.
- Screens have no automated tests; check them by hand in the browser, including phone width.
- Prior art: the v1 app core tests for cards, paste, study, streak and backup.

## Out of Scope

Audio, automatic word type detection, custom types, setting the rating from the typed answer, shuffling the normal session order.

## Further Notes

- Generated pinyin applies tone changes, so 不是 is stored as `bú shì` and `bu2 shi4` is what matches. The learner can edit a card's pinyin to change this.
- Build on a separate branch. Merging to `main` and pushing will likely redeploy the live app.
