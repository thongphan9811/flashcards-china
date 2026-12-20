# Flashcards v1: Chinese–Vietnamese spaced repetition

Status: ready-for-agent

## Problem Statement

I am a native Vietnamese speaker learning Chinese. I want to collect the words I meet and be reminded to review them before I forget them, in both directions, on my phone and my computer. I want to start studying with it soon.

## Solution

A personal web app with a Vietnamese interface. I organise words into decks, add them one at a time or by bulk paste, and review and edit them in a table. Each day I study flip cards scheduled with FSRS and keep a streak. My data stays in the browser, and I can export and import a backup file.

## User Stories

Decks
1. As a learner, I want to create a deck, so that I can group words by topic or level.
2. As a learner, I want to rename a deck, so that I can keep my decks organised.
3. As a learner, I want to see each deck with its word count and due count, so that I know what to study.
4. As a learner, I want to delete a deck after confirming, so that I can remove it and its cards without doing so by accident.

Adding cards
5. As a learner, I want to add one card through a form, so that I can save a word when I meet it.
6. As a learner, I want only hanzi and Vietnamese meaning to be required, so that adding a word is quick.
7. As a learner, I want pinyin filled in automatically, so that I do not have to type tone marks.
8. As a learner, I want to edit the pinyin, so that I can correct characters with more than one reading.
9. As a learner, I want to record the Hán Việt reading, so that I can use what I already know from Vietnamese.
10. As a learner, I want to record an example sentence, so that I see the word in use.
11. As a learner, I want to paste many words, one per line, so that I can add a lesson at once.
12. As a learner, I want to separate fields with `|` or tabs, so that I can type by hand or paste from a spreadsheet.
13. As a learner, I want a preview table before saving a paste, so that I can correct mistakes.
14. As a learner, I want invalid lines marked in the preview, so that I do not lose them silently.
15. As a learner, I want words already in the deck to be skipped and marked, so that I get no duplicates.

Card table
16. As a learner, I want a table of the cards in a deck showing hanzi, pinyin, meaning, Hán Việt, example and next review date, so that I can review my collection.
17. As a learner, I want to search the table, so that I can find a word quickly.
18. As a learner, I want to edit a row in place, so that I can fix a card without leaving the table.
19. As a learner, I want editing to keep the review history, so that fixing a typo does not reset my progress.
20. As a learner, I want to delete a card, so that I can remove words I no longer want.
21. As a learner, I want a short Undo after deleting a card, so that I can recover from a slip.
22. As a learner, I want the table to be usable on a phone, so that I can fix cards anywhere.

Study
23. As a learner, I want to study one deck or all decks, so that I can choose my focus.
24. As a learner, I want to see hanzi and recall the meaning, so that I can read Chinese.
25. As a learner, I want to see the Vietnamese meaning and recall the hanzi, so that I can produce Chinese.
26. As a learner, I want each direction scheduled separately, so that the harder one comes back more often.
27. As a learner, I want the two directions of a word never shown on the same day, so that one does not give away the other.
28. As a learner, I want to flip a card to see the full answer, so that I can check myself.
29. As a learner, I want to rate Again, Hard, Good or Easy, so that the schedule matches how well I knew it.
30. As a learner, I want a forgotten card to come back, so that I practise it until I know it.
31. As a learner, I want all due reviews in a session, so that nothing slips.
32. As a learner, I want at most 10 new words a day, so that a big paste does not bury me.
33. As a learner, I want to change that limit, so that I can set my own pace.
34. As a learner, I want to see how many cards remain, so that I know how long a session will take.
35. As a learner, I want to leave a session and keep the ratings already given, so that I can study in short bursts.

Streak
36. As a learner, I want a daily streak, so that I am encouraged to study every day.
37. As a learner, I want days counted in my local time, so that the streak matches my day.
38. As a learner, I want a day with nothing to study not to break the streak, so that I am not penalised for being caught up.

Data and access
39. As a learner, I want my data to survive closing the browser, so that I do not lose progress.
40. As a learner, I want to export a backup file, so that I am protected if browser data is cleared.
41. As a learner, I want to import a backup, so that I can move my cards to another device.
42. As a learner, I want to confirm before an import replaces everything, so that I do not overwrite newer progress by accident.
43. As a learner, I want a bad backup file rejected without changing my data, so that a mistake is harmless.
44. As a learner, I want the whole interface in Vietnamese, so that I can use it comfortably.
45. As a learner, I want to open the app at one web address on my phone and computer, so that I can study anywhere.

## Implementation Decisions

- **Stack:** Next.js, React and Tailwind. Deployed free on Vercel. No server database and no accounts.
- **Repository:** its own private GitHub repository, `thong-ngop-otsv/flashcards`, added to the workspace as a submodule.
- **Characters:** simplified Chinese.
- **App core:** one module holds all behaviour (decks, cards, paste parsing, session building, rating, streak, backup). It receives its storage and its clock from outside. Screens call it and hold no business rules.
- **Data:** a deck has many cards. A card belongs to exactly one deck and has hanzi, meaning, pinyin, optional Hán Việt and optional example. Each card has two review states, one per direction. Settings hold the daily new-word limit. Study activity is recorded well enough to compute the streak and today's new-word count.
- **Scheduling:** FSRS through an existing open-source library, not a hand-written algorithm.
- **Pinyin:** generated by an existing library when not supplied; a supplied or edited value is never overwritten.
- **New-word limit:** counts words, not directions, and applies per day across all decks.
- **Sibling rule:** once one direction of a card has been shown on a day, the other is held until a later day, even if due.
- **Duplicates:** same hanzi within the same deck.
- **Paste field order:** hanzi, meaning, Hán Việt, example.
- **Backup:** one versioned file containing everything. Import validates the whole file first, then replaces all data. It does not merge.

## Testing Decisions

- A good test checks behaviour a learner would notice, through the app core's public interface, never its internals or stored layout.
- One seam: the app core, with in-memory storage and a controllable clock. Real scheduling and pinyin libraries are used.
- Cover: deck and card operations including delete and undo, paste parsing and duplicates, session contents (due cards, new-word limit, sibling rule), rating outcomes, streak across days and local midnight, and backup round trip and rejection.
- Screens have no automated tests in v1; check them by hand in the browser, including phone width.
- Prior art: none, as this is a new repository.

## Out of Scope

Audio, accounts, sync between devices, merging backups, quiz modes, points, timers, a built-in HSK deck, traditional characters, other language pairs.

## Further Notes

- Browser storage belongs to one web address, so keep the production address stable.
- The code is private, but anyone with the web address can open the app. They see an empty app, not the owner's cards.
