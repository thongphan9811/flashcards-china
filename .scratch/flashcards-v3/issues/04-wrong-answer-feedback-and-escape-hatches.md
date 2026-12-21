# 04: Wrong-answer feedback and escape hatches

**What to build:** make a wrong answer teach something and give the learner a way out. After a wrong answer the learner sees which of their characters were right or wrong against the correct hanzi. A "Không nhớ" button lets them give up without typing, and skip works in typing mode.

**Blocked by:** 03 (Type mode, end to end).

**Status:** ready-for-agent

- [ ] After a wrong answer, each character of the learner's answer is marked right or wrong against the correct hanzi, using the per-character result from the hanzi check.
- [ ] Missing and extra characters are visible in that comparison.
- [ ] "Không nhớ" reveals the correct hanzi without any typing and counts as Quên when "Tiếp" is pressed.
- [ ] Skip works in typing mode, jumps only to another recall card, and does not rate the skipped card.
- [ ] A wrong or given-up card is not asked again in the same session.
- [ ] A wrong or given-up answer changes only the recall schedule of the word and counts for today's study and the streak.
- [ ] Checked by hand at phone width; test, typecheck, lint and build pass.
