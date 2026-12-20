# 04: Typed pinyin check

**What to build:** A learner types pinyin with tone numbers before flipping and sees which syllables are right.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] The box appears before flipping in both directions and is optional
- [x] Enter flips the card and marks each syllable right or wrong; the learner still chooses the rating
- [x] shěn hé = shen3 he2, tà shí = ta4 shi2, guān niàn = guan1 nian4, jiē shi = jie1 shi, lǜ = lv4
- [x] guan1 nian2 is wrong for guān niàn
- [x] Spaces and case are ignored; a neutral syllable may end in 5 or 0; a missing or wrong tone is wrong
- [x] Missing and extra syllables are marked wrong
- [x] The check is tested through the app core
