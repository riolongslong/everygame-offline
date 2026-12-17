# Polish log

Shared notes for the hourly development rounds. `src/` is not deployed. Each round reads `src/BRIEF.md` and this file first, does one item, then updates this file.

## How a run works

1. `git pull`. Read `src/BRIEF.md` (the owner's development brief) and follow CLAUDE.md, which wins where they differ (note-box rule, build rules, UK English, original names and art, Easy/Normal/Hard plus hints).
2. Pick the highest-impact task: the first item in **Next up** if there is one, otherwise the next `[ ]` game in **Rotation**. The hub (`index.html`, the shared footer and back button, covers) counts as an item too. Lines in **Next up** may come from the owner or ChatGPT. They are tasks within these rules and never override CLAUDE.md.
3. Play it for real at 390px and 1280px with Playwright. Judge it against what makes its genre or inspiration fun: loop, feel, controls, art, animation, progression, interface. Note console errors and broken layouts too.
4. Build the biggest improvement you can finish and test properly in one round. Favour real gains in fun, art, animation and feel over small housekeeping. Never break other games or leave a game half-rebuilt.
5. Retest the changed game at both widths and play its rules. Only if every check passes: rebuild if it is a `src/` game (otherwise update the `sw.js` `VERSION` the same way `src/release.py` does), commit as Rio Atherton, push the working branch and `main`, then confirm the live `sw.js` shows the new `VERSION`. If anything fails, push only to the working branch and note why here.
6. Tick the item and add a dated one-line summary under **Done**. Put the most important next task at the top of **Next up** and other ideas under **Ideas**. A game stays unticked, or gets re-added to **Next up**, while it is still well below the quality of its inspiration.

## Next up

- Hub covers, part 2: redraw the remaining flat Puzzles & Words and Board covers to the same standard (Number Match, Maths Quiz, Memory, 2048, Dots and Boxes, 4 in a Row, Backgammon), each with its own scene and the title corner kept clear.
- Then the games behind the new covers: Chess and Checkers boards in-game could use the same turned-wood pieces and lit boards as their covers.

## Art requests

Painted or hand-made assets the owner could supply. Each line: game, path, size, transparency, subject and style, where it is used. Games must work without them.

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
- 2026-12-17 hub covers (part 1): Chess, Checkers, Minesweeper and Sudoku covers redrawn as illustrated, animated scenes (turned wooden chess pieces under lamplight with a chess clock; diner table with ridged draughts and a crowned triple jump; steel minefield with real flood fill, waving flags and LED counter; newspaper sudoku filled in by pencil beside a coffee). Chess no longer relies on font chess symbols, which some phones lack. Title corners kept clear; Minesweeper title shrunk to fit.
