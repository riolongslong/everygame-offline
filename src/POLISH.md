# Polish log

Shared notes for the repeating polish job. `src/` is not deployed. Each run reads this first, does one item, then updates it.

## How a run works

1. `git pull`. Follow CLAUDE.md (note-box rule, build rules, UK English, original names and art, Easy/Normal/Hard plus hints).
2. Take the first item from **Next up**, or else the next `[ ]` in **Rotation**. The hub (`index.html`, the shared footer and back button, covers) counts as an item too.
3. Play it for real at 390px and 1280px with Playwright. Collect console errors, broken layouts, rule bugs, missing difficulty or hints, ugly or amateur-looking parts (interface, logo, cover, fonts, spacing, motion, sound).
4. Fix the most valuable things you can finish and check properly in one run. Prefer a few solid fixes to many half-done ones. Never break other games.
5. Retest the fixed game at both widths and play its rules. Only if every check passes: rebuild if it is a `src/` game, commit as Rio Atherton, push the working branch and `main`, then confirm the live `sw.js` shows the new `VERSION`. If anything fails, push only to the working branch and note why here.
6. Tick the item, write today's date and a one-line summary under **Done**, and add bigger ideas you didn't do to **Next up** or **Ideas**.

## Next up

- Hub covers: several cover wordmarks sit on top of busy art and repeat the tile title just below (Minesweeper over its grid, Chess and Checkers over pieces, Cheat over cards, a faint "Che" ghost on the Chess cover). Decide one rule (wordmark in a clear band, or no wordmark at all on hub tiles) and redo the worst covers.

## Ideas

- Hub: the Trophies count only knows achievements from games already opened on this device, so new players see none. Consider a static list of every game's achievements so the hub can show "0 of N".
- Hub: the Today carousel cuts the last card mid-word at 1280px; a fade on the right edge would look more deliberate.

## Rotation

- [x] hub (index.html)
- [ ] 2048
- [ ] backgammon
- [x] bannerwar
- [ ] basketball
- [ ] blobfeast
- [ ] boardroom
- [ ] cambio
- [ ] casino
- [ ] cheat
- [ ] checkers
- [ ] chess
- [ ] connect4
- [ ] crossbar
- [ ] daily
- [ ] darts
- [ ] digdrop
- [ ] dots
- [ ] erasiege
- [ ] findmatch
- [ ] fiver
- [ ] geogrid
- [ ] gotcha
- [ ] grainfall
- [ ] higherlower
- [ ] hockey
- [ ] hotspot
- [ ] inklegion
- [ ] jetdash
- [ ] maths
- [ ] memory
- [ ] minesweeper
- [ ] mugshots
- [ ] neonhockey
- [ ] ninenations
- [ ] noggin
- [ ] numbermatch
- [ ] perfectseason
- [ ] pool
- [ ] poppatrol
- [ ] quackers
- [ ] quiz
- [ ] railrush
- [ ] rarebit
- [ ] rummy
- [x] sandsteel
- [ ] shed
- [ ] shop
- [ ] skywaddle
- [ ] slicerush
- [ ] soccer
- [ ] solitaire
- [ ] spinshot
- [ ] spinxi
- [ ] startingxi
- [ ] stowaway
- [ ] sudoku
- [ ] tennis
- [ ] threepeat
- [ ] twisty
- [ ] volleyball
- [ ] wayfarer
- [ ] wildtrumps
- [ ] wonderkid

## Done

- 2026-12-17 sandsteel: deep revamp (combat, styles, balance, hints).
- 2026-12-17 bannerwar: deep revamp (counters, hints, danger lanes, campaign ramp).
- 2026-12-17 hub: top bar no longer overlaps or overflows at 320 to 840px (chips over Trophies on phones, settings and Party off-screen on tablets), carousel arrow no longer causes sideways scroll, stray notch removed from Fan favourites cards, Trophies says "None unlocked yet" instead of "0 of 0".
