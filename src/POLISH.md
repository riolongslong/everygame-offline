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

- Head Sports (hockey, tennis, volleyball, noggin): input and font fixes are done (2026-12-18); when each comes up in Rotation, the big gain is a fire meter suited to the sport (basketball has one), small bodies instead of floating heads, and per-sport juice (ice spray, chalk dust, sand puffs).

## Art requests

Painted or hand-made assets the owner could supply. Each line: game, path, size, transparency, subject and style, where it is used. Games must work without them.

## Ideas

- Cheat: computer players could remember who has been caught lying and call them more often (and gloat in a speech line); a pile that grows as a real stack on the felt; a "Last cards" drum-roll when someone plays their final cards; an online-only quick-chat of reactions.
- Hold'em: computer players could show a speech bubble line on big moments ("I call!", "Nice hand"); a slow-roll of the turn too when three or more are all in; a knockout achievement is untested in a live game this round (logic only), worth a check when a bot busts.
- Hold'em: a tournament mode with rising blinds.
- Blackjack: the coach could also flag a declined surrender on Hard; a side-bet spot (perfect pairs) on the felt; a card-counting practice mode with a running-count quiz at the shuffle.

- Roulette: split, street, corner and six-line bets (tap a line or corner between numbers), a racetrack for neighbours bets, and a hot and cold numbers panel; the hub casino cover could show the new painted wheel.
- Noggin League: at 390px the hub back button sits over the first letter of the Quick match and other sheet headings; the sheets could start lower or indent their h2 on phones.
- Boardroom FC: free kicks and in-match penalties could be shown on the pitch the way corners are (the engine has no foul-in-the-box event yet); the tactics board could let you drag a player to nudge his position (deeper, wider) within a role.
- Boardroom FC: an optional automatic replay after each of your own goals at 1× speed (as TV does) could be a setting. Quick results produce some very lopsided scores (an 8–2 in Division Three on Hard); worth a look at the goal rate when one side's lines are far stronger. The match preview could show both line-ups on a small pitch; the hub cover could use the new floodlit match view; injured players currently get up as their substitute (the sprite is reused).
- Blob Feast: urchins could grow when fed with Eject and shoot a new urchin (a way to attack giants); bots could team up or feed each other on Hard; a timed Rush mode and a daily seeded pool; chips and achievements (first blob eaten, reach the goal on each level, eat a giant with a split). The rocky rim boulders are plain shaded circles and could get barnacles, weed and limpets.
- Basketball: the players are floating heads with hands; small bodies (kit vest with a number, shorts, trainers with a squash-and-stretch jump) would lift it a lot. A shot clock and a steal on swing against a dribbling opponent would add depth; the portrait jumbotron could show both fire meters.
- 2048: a "Share result" button for Daily (emoji-free text: date, target, score, moves) and a seven-day calendar strip showing hit and missed days; the ingot texture could get a stamped maker's mark on 2048 and above.
- 2048: a Time Attack mode (reach 512 against the clock) and a 3×3 or 6×6 board option; tile-skin unlocks from the shop; the Hard hint budget could refill by one every 256 tile.
- Chess: a wooden captured-pieces tray beside the board on desktop, a chess clock option (5+0, 10+0) drawn like the cover's clock, and a last-move arrow. The two-player mode could auto-flip the board each turn as an option.
- Checkers: the menu's mini board still uses flat discs; draw it with the new stacked king and ridged discs. An "International" 10×10 rules option (flying kings) would add depth.
- Backgammon: a leather dice cup that shakes on Roll; the computer's cube decisions ignore gammon chances and match-score equity beyond the basics (too good, post-Crawford, a drop that loses the match), so a proper match-equity table would make Hard stronger. Two players could get the Jacoby rule as an option in Free play.
- Hub: the Trophies count only knows achievements from games already opened on this device, so new players see none. Consider a static list of every game's achievements so the hub can show "0 of N".
- Hub: the Today carousel cuts the last card mid-word at 1280px; a fade on the right edge would look more deliberate.

- Hub: `index.html` loads PeerJS from unpkg.com, so Party mode can't work offline and the hub logs a failed request when unpkg is blocked. Consider self-hosting it under `shared/`.
- Boardroom FC: with the assistant off, changing formation keeps players in poor-fit roles (pickXI with keep); it could offer "Re-sort for this shape" or warn when a kept player rates far below a bench option.
- Hub covers: the remaining flat covers in other bands (Quiz, Twisty, Higher or Lower, Boardroom and the sport heads) could get the same treatment.

- Cambio: a turn-order arrow or dealer button on the felt; a short reveal sequence at round end (cards flipping seat by seat before the score sheet); the old 2×2 hand could fan slightly on desktop.
- Cambio: a seen-card memory aid on Easy (small corner tags on cards you have looked at), Hard bots that track your swaps and target your known low cards, and chips and achievements (first Cambio call won, a round on 0 or less, three matches in a round).

## Rotation

- [x] hub (index.html)
- [x] 2048
- [x] backgammon
- [x] bannerwar
- [x] basketball
- [x] blobfeast
- [x] boardroom
- [x] cambio
- [x] casino
- [x] cheat
- [x] checkers
- [x] chess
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
- [x] wonderkid

## Done

- 2026-12-17 sandsteel: deep revamp (combat, styles, balance, hints).
- 2026-12-17 bannerwar: deep revamp (counters, hints, danger lanes, campaign ramp).
- 2026-12-17 hub: top bar no longer overlaps or overflows at 320 to 840px (chips over Trophies on phones, settings and Party off-screen on tablets), carousel arrow no longer causes sideways scroll, stray notch removed from Fan favourites cards, Trophies says "None unlocked yet" instead of "0 of 0".
- 2026-12-17 hub covers (part 1): Chess, Checkers, Minesweeper and Sudoku covers redrawn as illustrated, animated scenes (turned wooden chess pieces under lamplight with a chess clock; diner table with ridged draughts and a crowned triple jump; steel minefield with real flood fill, waving flags and LED counter; newspaper sudoku filled in by pencil beside a coffee). Chess no longer relies on font chess symbols, which some phones lack. Title corners kept clear; Minesweeper title shrunk to fit.
- 2026-12-17 hub covers (part 2): Number Match, Maths Quiz, Memory, 2048, Dots and Boxes, 4 in a Row and Backgammon redrawn as detailed scenes in each game's own look, each playing real rules: 2048 slides and merges by the real rules with trails, sparks and a live score; Dots and Boxes plays a whole game in biro with extra turns for closed boxes; 4 in a Row drops discs into a standing frame, wins on a diagonal and lets them fall out; Number Match rings and crosses out valid pairs and clears a row; Memory flips drawn picture cards with a mismatch shake and match sparkles; Maths Quiz writes chalk sums under a ticking school clock; Backgammon has a walnut case in perspective, tumbling dice and checkers that move by the roll. 2048 cover now uses the game's own palette instead of the classic one.
- 2026-12-18 backgammon: menu logo now fits at every width (was clipped at 390 and 900px); board restyled to match the cover (grained walnut case with brass inlay and lamp sheen, leather field, shaded points, ridged stacked discs with real thickness and correct overlap, cream dice with a tumbling roll); checkers now slide from point to point and hit blots fly to the bar; clearer target glow and hint markers.
- 2026-12-18 chess and checkers: Chess now uses the cover's turned-wood set (boxwood and ebony, drawn on canvas; Classic set kept as an option under Pieces), a lamp-lit board, a lifted selected piece and a hopping slide; fixed the player's move slide being cut off when the computer starts thinking. Checkers kings are stacked discs under a drawn gold crown (was a ♛ font glyph that some phones lack) with a crowning pop, multi-jumps hop square by square while each captured disc is knocked off, strip-light sheen on the board, and the wordmark no longer clips at 390px; same cut-off slide bug fixed.
- 2026-12-18 backgammon: doubling cube and match play. Matches to 3, 5 or 7 (or Free play) with a brass score plaque on the board; an ivory cube on the board that glows when offered, flips when taken and slides to its owner's side; offer, take or drop for both players, with the Crawford game and automatic post-Crawford doubling. The computer judges its winning chances from a model fitted to its own self-play, with looser cube play on Easy; Hint now also says whether to double, take or drop. Match win screen with a trophy. Cube can be turned off.
- 2026-12-18 2048: Easy (5×5, free undo, fewer 4s), Normal (4×4, 3 undos) and Hard (4×4, no undo, 20% 4s, 3 hints) with separate saves and bests per mode (Normal keeps the old save); hints now draw an arrow and say why (corner, room, big merge); merges throw coloured sparks and rings, 256+ merges jolt the board, new top tiles from 128 get a stamped banner (Glowing, Red hot, White hot, Molten), 512+ tiles shimmer and the board glows hotter as you climb; blocked moves give a small bump; top tile and move count shown; four achievements; fixed moving behind the 2048 screen and a mode switch or New game mid-slide adding a tile to the wrong board.
- 2026-12-18 2048 part 2: tiles are now forged ingots painted on canvas (lit bevelled sides, metal grain, cooling crust on 2 to 16, glowing cracks from 32, molten core from 512), cached per size; 512+ tiles shimmer, shed rising heat haze and give off embers. New Daily mode: one seeded 4×4 board a day with the same spawns for everyone, a shared target tile (256 to 1024), 3 hints and no undo, saved mid-game, a per-day best, streak counter, green done-dot on the Daily tab, 15 chips and two achievements (Daily smith, Banked fire).
- 2026-12-18 basketball: new fire meter for both players (fills from touches, blocks and conceding; CPU fills slower on Easy) that turns the next shot into a flaming fireball that flies true and passes through the defender, with flame trail, sparks, a pulsing FIRE READY bar and a callout over your player; floating +2/+3 at the hoop and the net stretches as the ball drops through. Fixed quick key and touch taps being lost between frames (shots often did nothing), arena boards drawn in a fallback font, header buttons covering the scores on landscape phones, keyboard hints showing on touch screens, and the wordmark cut to "Head ..." at 390px (now a drawn ball badge).
- 2026-12-18 blobfeast: new original art direction (it looked like a copy of a well-known arena game: white grid, flat circles, green spiky viruses). Now a sunlit rock pool: parallax sandy floor with pebbles and shells, drifting caustic light, floating motes, rocky rim; jelly blobs with gloss, membranes, spots and squash-and-stretch, and faces that blink, look at what worries or tempts them, turn worried, hungry or chomping; purple sea urchins instead of viruses; glowing plankton and bonus blooms worth 4; droplet splashes, +N pop-ups, bubbles, rings and screen bump; red danger rings on blobs that can eat you. Hint button now reads the pool and draws an arrow (flee, hide by an urchin, chase, split now, grab a bloom). Sea-glass menu with an animated mascot that follows the pointer, colour picker, live pool behind the menu, game over names who ate you, death plays out before the end screen. More plankton so the early game grows faster. Fixed urchin bursts counting the player's pieces for bots. New cover.
- 2026-12-18 boardroom: live matches are now watched on an animated, floodlit TV-angle pitch drawn on canvas (was a single dot on a striped strip). Both XIs stand in their real formation and shift with the ball; passes, tackles, lofted balls and shots follow the match engine minute by minute; goals bulge the net, throw confetti, make that end of the crowd jump and send the scorer to the corner flag with team-mates; saves make the keeper dive, misses fly wide; yellow and red cards pop above the player (reds walk off), injuries go down. Kits avoid clashes and keepers get their own colours; ad boards carry your sponsor. The goal banner now names the scorer and the score and feed wait until the ball actually crosses the line. Setup screen no longer shows an empty sidebar on desktop or empty nav bar on phones.
- 2026-12-18 head sports fixes: ported basketball's input latch to Head Hockey, Head Tennis, Head Volleyball and Noggin League, so quick key taps and touch taps that start and end between two frames now swing, shoot, kick and jump (before, a fast tap did nothing; checked with same-frame key and pointer taps before and after). Arena and stadium boards now repaint once the display font loads instead of keeping the fallback font. Hockey, Tennis and Volleyball wordmarks were cut to "Head..." at 390px; each now has a small drawn badge (puck, tennis ball, panelled volleyball) and shows only the badge on phones. Neon Hockey and Head Soccer use different pointer engines and don't have the tap bug.
- 2026-12-18 boardroom part 2: goal replays. Every animated goal's move is recorded frame by frame; a Replay button appears on the goal in the commentary (and "Watch the goals" chips on the full-time screen). Replays pause the match clock, sweep in with a striped TV stinger, play the move slowed and zoomed with a camera that follows the ball and then the celebration, net ripple, confetti and crowd, under a letterboxed REPLAY badge with the scorer and minute and a progress line; tap the pitch or Skip replay to cut back. Fixed 4× speed: the timing tables had no slot for 4, so at 4× each minute ran with no delay and the pitch never animated passes, shots or goals.
- 2026-12-18 boardroom part 3: set pieces on the match pitch. Corners won from saves and misses are now played out: the ball goes to the flag, the taker walks over, both sides crowd the box (attackers by heading role, defenders marking), a lofted cross, a leaping header that is cleared or goes over. Set-piece goals are animated as a corner and a header into the net, so their replays show it too (and the commentary no longer calls a corner a free kick). Cup ties level after 90 minutes now go to a penalty shoot-out shown one kick at a time: both sides line up at the centre circle, each taker walks to the spot, the keeper dives, the net ripples or the ball is saved or missed, with a shoot-out scoreboard on the pitch, a commentary line per kick, PENS on the match clock, pause and Skip support, and the winners celebrate. The engine now records each kick and ends a shoot-out as soon as one side can't be caught (before, it only checked after both had kicked).
- 2026-12-18 boardroom part 4: Squad tab is now a floodlit tactics board (mown stripes, chalk markings, netted goals, corner flags, floodlight pools and pylons) with round kit-coloured player tokens (role chip, role rating, fitness bar; keeper in his own colours) and a dugout strip under the pitch. Drag a player onto another position or a substitute to swap them, or drag from "Not in the squad" onto a position, a substitute or the dugout (mouse; on touch the bench and list need a short hold so they still scroll). While dragging, every position shows his rating there and the best fit pulses with a star; substitutes show their rating in the vacated role. Tokens slide to new places after a swap, a formation change or "Pick my best team". Fixed the keeper overlapping the centre-backs on phones. Tap still opens the full chooser.
- 2026-12-18 boardroom part 5: goals that were never animated (Skip to the end, Quick result) now get replays. The pitch rebuilds each one off screen on a virtual clock (line-ups as they stood at that minute from the sub log and red cards, a build-up minute, then the goal or corner-and-header minute) and records it like a live goal, so the full-time screen always offers Watch the goals and commentary rows get Replay buttons. New gold All goals button plays every goal back to back. Clip cap raised from 12 to 20.
- 2026-12-18 cambio: rules now Easy, Normal and Hard (was Sharp; old saves move over) and a new Hint button that uses only the cards you have seen yourself (call or draw, which card to swap a drawn card into, which card to look at, what to blind-swap, whether to take the King's card), with the suggested card or button pulsing gold; Easy unlimited, Normal 3 a round, Hard 1 a round. You now have a memory like the computer players, which follows swaps. New look: a wooden-railed felt table with a lamp pool and stitched edge, an original card back (lattice with a swap-arrows medallion, no more plain "C"), drawn faces for each opponent that blink, think with a speech bubble, grin, smirk on calling or wince at a wrong match, a fanned discard pile, and a big Cambio! banner when anyone calls. Menu no longer sits under the shop bag on phones or opens with a focus ring on the first option.
- 2026-12-18 casino: Blackjack table rebuilt. Printed felt with curved "Blackjack pays 3 to 2" and dealer rule, a dealer chip rack, a card shoe whose stack shrinks as it is dealt and a discard tray that fills; a betting circle you tap to stack chips (drawn as real stacks by denomination); cards fly in from the shoe and overlap, the hole card flips over, result stamps pop over each hand, winnings slide in beside your stack and lost stacks are swept to the rack. New Easy (coach: best move glows and a post-hand note on any move that wasn't basic strategy), Normal (as before) and Hard (eight decks, dealer hits soft 17, 3 hints per shoe) tables; basic strategy now adjusts for soft 17 (soft 18 against a 2, soft 19 against a 6 and 11 against an ace) and no longer tells you to double soft 19 against a 6 when the dealer stands on 17. Fixed every card on every casino table re-playing its deal animation on each redraw (cards now animate once), and the wrong "tap +" instruction.
- 2026-12-18 cambio part 2: you can now take the top discard instead of drawing (tap the pile or Take; it must be swapped in or put back, has no power, and every player remembers where it went); computer players take it too when it beats a known card (Easy rarely, Hard readily), and Hint suggests it with the pile glowing. New deal at the start of each round: cards slide and turn from the deck to each seat in turn, the deck count runs down and no seat is lit until the deal ends (also no turn glow during the peek). Hub cover redrawn to match the table: wooden rail, lamp-lit indigo felt, the game's lattice card back and seat faces, playing a deal, a peek at two low cards, taking the 2 from the discard, and Gaz calling Cambio in a speech bubble (title area kept clear).
- 2026-12-18 casino part 2 (Roulette): new painted wheel (grained wooden bowl, polished ball track, eight brass deflectors, chrome frets and turret, lamp sheen, drop shadow), cached so it costs two draws a frame; the ball runs the other way round the track, drops, clacks off a deflector and hops across the frets into its pocket with rattle sounds, then the rotor coasts to a stop carrying it. Layout is now a green baize board with numbers on red and black discs, chip stacks drawn in real denominations that drop in, a crystal dolly on the winning number, losing stacks swept and winnings stacked beside the stake, and a result badge over the wheel. On phones the layout turns upright (no more sideways scrolling), the page scrolls to the wheel on Spin and back to the winning number for the payout. New Easy (la partage: half back on even-money bets when 0 lands), Normal (European) and Hard (American 0 and 00 wheel) tables with matching hints and rules; Hint now shows expected return to two decimals.
- 2026-12-18 wonderkid: deep revamp (moved into src/wonderkid). Chances: camera keeps the goal in frame with a GOAL n YDS marker when it is off screen, 4–7 chances a match, fuller back lines, dribbling with telegraphed tackles (red !), skill moves from a sharp change of direction (Technique decides), sprinting by pushing far ahead, beaten defenders stumble, slow-motion goal replays. Full-time report with each chance and its rating change, player of the match, mini table, form, boss line and a coach's tip. Season targets from the boss (goals, appearances, average rating) with a mid-season talk, a pay rise for all three and transfer-listing for none; offers depend on targets. Rest day option. New Cone slalom drill. Own look: floodlit night theme, flat cards, lime accent, shield wordmark, night title stadium, The Wire news; two-column hub and wide match view on desktop. Hints explain why; Easy 5, Normal 2, Hard 1. Play-test bot in src/wonderkid/bot.js.
- 2026-12-18 casino part 3 (Texas Hold'em): the table is now a padded oval with a leather rail, brass inlay, stitched edge, lamp-lit felt, a printed betting line and "No limit Hold'em" lettering. Computer players sit round the rail on name plates with their cards fanned above; you sit at the bottom with your hand name under your cards. Cards are dealt one at a time round the table from a deck beside the pot, starting left of the button; flop, turn and river slide out from the deck. Bets are real chip stacks by denomination in front of each seat, dropping in as they are made, and slide into the pot at the end of each betting round; the pot (in columns) slides to the winner, split between winners on a chop. The dealer button glides to the next seat each hand. Action tags (Fold in grey, bets and raises in red, Wins in gold with the hand name at showdown), a glowing ring on whoever is to act, folded hands are flicked into the muck, Dealing…/Showdown status. Showdown log now ends with the winner line and the amount won. Winnings are credited before the animation, so leaving mid-push keeps them. Tested at 390 and 1280px on Easy, Normal and Hard through folds, showdowns and all-ins: chips conserved every hand, no console errors, no sideways scroll.
- 2026-12-21 casino part 4: Blackjack now offers insurance on every table when the dealer shows an ace (even money with a blackjack), with the chips placed on a new "Insurance pays 2 to 1" line on the felt, the dealer peeking afterwards, paid 2 to 1 or swept; Easy's coach glows No and notes it after the hand, the Hint explains why. Hard table adds late surrender (button beside Split, half the bet back, Surrendered stamp) and the basic strategy and hints now include surrender (16 against 9 to ace, 15 against 10 or ace, 17 and eights against an ace). Winnings count up beside the stack and in the message as the chips arrive, and the wallet counts up on every casino win. Odd bets no longer leave a 1-chip rounding loss when insurance covers a dealer blackjack. Hold'em: when no more betting is possible every hand still in turns face up and the board is run out slowly with each player's chance to win on their name plate (exact on the turn and river); Easy shows a hand-strength meter under your cards; the status line no longer says "You is thinking". Tested at 390 and 1280px on Hard Blackjack (insurance taken and declined, dealer blackjacks, surrenders, wins, balance checked each hand) and Easy Hold'em all-ins; no console errors, no sideways scroll.
- 2026-12-21 casino part 5 (Hold'em): computer players now have drawn faces (random skin, hair style, specs, beard, dealer visor, shirt colour) that blink and react: a thought bubble and raised brow while deciding, a smirk on a bet or raise, gritted teeth and a red glow when they shove, half-closed eyes on a fold, a grin when they win, a wince with a sweat drop when they lose, and during an all-in run-out each face follows its chances. At an all-in the river now comes face down, is peeled up slowly under ticking, then turned. Five achievements (Show them, Full house, Knockout, Bust the table, Double up) and site chips for showdown wins (2/4/6 by level) and knockouts (10). Fixed the turn glow showing on a seat while cards were still being dealt. Tested at 390 and 1280px on Normal and Hard: all-ins, run-outs, showdowns; no console errors, no sideways scroll.
- 2026-12-21 cheat: computer players now have drawn faces (nine hand-set characters, hashed looks for online players) that blink, think with a dots bubble, smirk after a play, grin when they catch you or get away with it, wince and shake red when caught, gape when wrong, sour-face when picking up, and shout a Cheat! bubble when they call. New tells: a liar may dart their eyes, sweat, flush and gulp (Easy 80% of lies and rarely otherwise, Normal 50%, Hard about 20% with near-equal fake tells), explained in the rules and used by the Hint. Cards fly face down from the seat to the pile, and the pile flies to whoever picks it up after a call; revealed cards now turn over one by one as full faces with any off-rank card ringed in red. Five achievements (Clean hands, Poker face, Caught red-handed, Bare-faced, Landslide) and chips for a win (4/8/12). Fixed sideways scroll at 390px (header too wide; Settings is now an icon on phones), the Hint toast staying up after the state changed, "You (you)" on the results and "on You" in the log. Tested at 390 and 1280px on Easy and Hard through full games: calls, reveals, wins; no console errors, no sideways scroll.
