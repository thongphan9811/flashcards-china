# 03: Type mode, end to end

**What to build:** a "Gõ chữ Hán" way to study. From the deck list, a deck row or a deck page, the learner opens the typing mode, sees a Vietnamese card (meaning and word types), types the hanzi with an IME-safe text box and submits. A correct answer lets them pick Khó, Được or Dễ. A wrong answer shows the correct hanzi, and pressing "Tiếp" saves Quên. When nothing is due to type, a message explains why and links to normal study. Flip-card study is untouched.

**Blocked by:** 01 (Recall-only study session), 02 (Hanzi check operation).

**Status:** ready-for-agent

- [ ] Two new routes (all decks, and one deck) open the study screen in typing mode; the existing study routes are unchanged.
- [ ] A "Gõ chữ Hán" link sits next to the existing "Học" link on each deck row, next to "Học tất cả", and next to "Học bộ thẻ này" on the deck page.
- [ ] The question side shows the Vietnamese meaning and word types only: no pinyin, example or hanzi, and no hint button.
- [ ] The text box has auto-capitalisation, auto-correction and spell-checking off.
- [ ] "Kiểm tra" or Enter submits; Enter does nothing while the input method is composing (including the Safari case) and does nothing on an empty box.
- [ ] A correct answer shows a clear correct result and the Khó, Được and Dễ buttons; the rating is saved when one is picked, through the existing rating operation.
- [ ] A wrong answer shows a clear wrong result and the correct hanzi; the Quên rating is saved when "Tiếp" is pressed, not when the answer is checked.
- [ ] Leaving the screen before choosing a grade or pressing "Tiếp" saves nothing.
- [ ] The word-type filter works in typing mode, and the remaining count matches what can be typed.
- [ ] When no recall card is due, the screen shows "Chưa có thẻ nào để gõ. Hãy học lật thẻ trước." with a link to normal study.
- [ ] All text is in Vietnamese and the hanzi is marked as simplified Chinese.
- [ ] Checked by hand at phone width, including Enter during composition on desktop and on Safari; test, typecheck, lint and build pass.
- [ ] The bundled Next.js docs were read before writing the Next code, as `AGENTS.md` requires.
