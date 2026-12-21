# 02: Typing screen works right away

**What to build:** the typing screen shows every word "Học" would show, including words I flipped a minute ago and brand-new words, with no waiting. Typing never creates a hold on the flip direction. When there is nothing left, it says what "Học" says. The answer flow from v3 (check, correct then pick a grade, wrong then correct hanzi and per-character comparison, "Không nhớ", skip) keeps working, including for new words.

**Blocked by:** 01 (Typing session matches "Học" and ignores the hold).

**Status:** ready-for-agent

- [ ] Opening the typing route right after flipping a word shows that word to type, without waiting a day.
- [ ] A brand-new word is shown with its meaning and a text box; a wrong answer or "Không nhớ" reveals the hanzi and "Tiếp" saves Quên.
- [ ] Typing a word does not block flipping it afterwards, and flipping does not block typing it.
- [ ] Showing a card in typing mode does not record the "shown today" marker; flip study still records it.
- [ ] A correct answer still offers Khó, Được and Dễ, saved when picked; leaving before choosing saves nothing.
- [ ] When nothing is left, the screen shows "Bạn đã học xong. Hẹn gặp lại!" with the streak, or the "no words of this type left" message when the word-type filter leaves nothing.
- [ ] The old "Chưa có thẻ nào để gõ" message and its link to flip study are gone.
- [ ] The word-type filter and the remaining count work in typing mode.
- [ ] Flip-card study screens and behaviour are unchanged.
- [ ] Checked by hand at phone width, including Enter during composition on desktop and Safari; test, typecheck, lint and build pass.
