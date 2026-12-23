# EveryGame Offline

A collection of browser games that work offline. Plain HTML, CSS and JavaScript, no framework, no bundler. Vercel deploys `main` automatically to https://everygame-offline.vercel.app. The hub is `index.html`; each game lives in its own folder (`<game>/index.html` plus `cover.webp`).

## Before you start

- **Always `git pull` first.** ChatGPT is also connected to this repo and commits to it.
- **Never commit the note-box change in `index.html`.** The owner keeps an uncommitted edit to the note box in the hub. If `git diff index.html` shows it, save it (`git diff index.html > /tmp/notebox.patch`), restore the file (`git checkout index.html`), make and commit your own hub edits, then put it back unstaged (`git apply --3way /tmp/notebox.patch && git reset -q index.html`).
- **Secrets:** never ask for, print or commit tokens or passwords. `NOTES_TOKEN` lives only in Vercel's settings. The creator pass is stored only as a hash.

## How games are built

The big games are built from sources in `src/`:

| Folder | Game |
|---|---|
| `src/bannerwar` | Banner War |
| `src/sandsteel` | Sand & Steel |
| `src/wayfarer` | Wayfarer |
| `src/erasiege` | Era Siege |
| `src/inklegion` | Ink Legion |
| `src/grainfall` | Grainfall |
| `src/gotcha` | Gotcha! |
| `src/wonderkid` | Wonderkid |
| `src/prospect` | Prospect (basketball sibling of Wonderkid) |
| `src/duo` | Small games for two: Sea Strike, Flipside, Pebble Pits, High Five, Doodle Duo, In Sync; and eight physics games: Putt Party, Long Drive, True Aim, Cannon Cove, Slide Stones, Turbo Kick, Ricochet, Wobble Wrestle |

- Edit the files in `src/<game>/`, then run `python3 src/release.py <game>`. That rebuilds `<game>/index.html` (checking every script with `node --check`) and stamps a new `VERSION` in `sw.js`.
- **Never hand-edit a built `<game>/index.html` for these games.** The next build overwrites it.
- Each `build.py` joins: the page head, `src/_shared/kit.html` (sound, music and the `RG` helpers), the game's own files in a fixed order, `shared/eg.js`, and `src/_shared/tail.html` (the back button and shared footer).
- `src/_shared/brand_kit.js` (`BK`) draws logo lettering on canvas: layered text, arcs, ribbons, and title overlays. Each game's `*_brand.js` uses it for its logo, title screen and cover.
- Sand & Steel, Banner War, Era Siege and Wayfarer share `src/_shared/figure_kit.js`: jointed figures (`pose`, `figure`), gaits, weapons, horses, oxen, mules and wolves (`quad`, `rider`). Each game sets its own look with `setStyle({...})` (outline, shading, head size, limb and torso width). `src/_shared/scene_kit.js` (`SK`) draws skies, hills, trees, rocks, fire and smoke for the last three. A change to either file affects several games: rebuild and look at all of them.
- Where each game's art lives: Sand & Steel `g3_art.js`; Era Siege `d3_art.js` (lands, bases) and `d3b_units.js` (troops); Banner War `r2_roster.js` (every unit's moves), `r1_art.js` (sprite frames, battlefield) and `a1_bg.js` (horizons); Wayfarer `a0_land.js` (countryside and the 14 town pictures) and `a2_road.js` (caravan, people, encounters, camp).
- Covers for these four: with the repo served on port 8790, run `node src/_shared/make_covers.js [game]`; it draws `cover.webp` from the game's own art.
- **Prospect is 3D** (three.js from `shared/vendor/three.min.js`, no downloaded art). `g3_court.js` is the arena, lights and renderer; `g3b_body.js` builds the skinned players; `g3c_anim.js` poses them from what they are doing and records frames for replays; `g3d_view.js` is the TV/Behind/High cameras, replays and the per-frame draw.
- **Prospect on court** is ten-player, full-court play in feet. `g4a_core.js`: steering, solid bodies (`collide`), jumps under gravity (`leap`), the ball held, passed, caught, shot and loose. `g4b_brain.js`: the playbook (`startPlay`/`playTick`), off-ball reads, the ball handler's choices, defence. `g4c_moves.js`: dribble moves, every kind of shot, contests, blocks, your controls. `g4d_flow.js`: shifts, scoring, fouls, free throws, rebounds, inbounds, drills, hints. `g4e_input.js`: stick, buttons, keys, shot meter. Rules that matter: the team with the ball always attacks the hoop at y = 5.25, and `flipWorld()` turns players, ball, camera and arena round together when possession changes; one action at a time lives in `p.act` (`setAct`), which may carry the body (`root`) and the ball (`ball`); nobody moves a player by setting x and y except resets; stick input goes through `camVec`.
- **Games for two** (`src/duo`): `duo.js` is one engine for the menu, computer levels, hints, two on one phone (with a pass-the-phone screen) and party play; each game is a `GAME` object in its own file (rules at the top of `duo.js`) plus a style. Chance must come from `rnd(G)` and the state must be plain JSON, so both phones agree and a reload can rejoin. A new one needs a line in `build.py`, a hub tile, `DESC`, the `duo` band, `COV`, `sw.js`, and `CAT`/`NAMES` in the party files. Covers: `make_covers.js`. Tests: `src/party_test/duo.js party|solo|two <games>`.
- **Physics games for two** (`src/duo`, listed in `PHYS` in `build.py`, which also holds their colours): `canv.js` is the canvas, pull-back aiming, sparks and shot playback. Turn-based ones work the whole shot out in `move()`, and the shooter's phone sends where everything ended (`m.e`) so the two can't drift apart. Live-action ones (`LIVE`) add `live.js`: the first player's phone runs `step()` and sends the state 20 times a second, the other sends only its controls. `node src/duo/balance.js [games] [matches]` plays the computer levels against each other (and against someone who stands still or only pushes): run it after changing any live rules.
- **Big-head games** (Noggin League and Head Basketball, Tennis, Hockey, Volleyball; edited in their own `index.html`) share `shared/heads.js` (`HK.face`: pixel-art caricatures from plain data, and `HK.CAST`, the players), `shared/headstage.js` (stadiums, crowd, movement, boots, balls, camera, scoreboard, and `HK.plan`, the computer that thinks ahead) and `shared/heads.css` (silver-button look, loaded after each page's own styles). The owner's reference is the old Sports Heads Flash games: pixel heads with a thick outline, washed-out stadium, black corners, silver buttons; our own names, logo and art. **The players are spoofs of real stars (joke names, drawn from scratch) at the owner's request: review them before a public release, keep them kind, adults only.** Covers: `src/_shared/make_head_covers.js`. Party tests: `src/party_test/heads.js` and `versus.js ... noggin`.
- Prospect tests (serve the repo first): `balance.js [port] [level] [shifts]` plays shifts with drawing off and prints points per possession, shot and play mix, where you catch the ball and any body overlaps (run it after any rules change); `bot.js <width> <level> [shots folder]` plays a whole game through the real buttons or keys (`KEYS=1`, `TRAIN=1`); `strip.js <folder> cross,catch,lay,...` saves close-up film strips to judge movement by eye.
- **Prospect's leagues** (academy, NCAA, NBA) run on one season engine: `r1_engine.js` (players, fixtures, possession-by-possession games, standings, cup, playoffs, March Madness), `r2_awards.js` (per-game and advanced numbers, award votes, all-star voting and weekend), `r3_years.js` (ageing, draft, free agency, recruiting, save packing). None of them touch the page: `node src/prospect/season.js [years]` plays whole seasons and prints averages, leaders, races and drafts. Screens are in `r4_screens.js` and `r5_weekend.js`. A player's team index is `p.t`, his league `p.l`, his share of threes `p.tt`; the world is `WD` (not `W`, which is the canvas width).
- **Prospect uses real team and player names for now, at the owner's request, as an exception to the original-names rule. They must be replaced before a public release.** Every real name is in `src/prospect/data/` (`teams.py`, `nba.txt`, `nba_info.txt`, `ncaa.txt`, plus `heights.txt` and `faces.txt`, which are keyed by name); edit those, run `python3 src/prospect/data/make_names.py` to rewrite `r0_names.js`, then release. Never hand-edit `r0_names.js`. No logos or badges. At the owner's request players have their real height and weight (`heights.txt`) and simple faces (`faces.txt`: skin, hair, beard, extras; everyone else gets a steady look from his name in `faceOf`, `g3b_body.js`): clear these with the names before a release. Academy players are all invented, because the real ones are children: keep it that way.
- `src/release.py` with no arguments rebuilds everything.
- `src/` is not deployed (see `.vercelignore`).

All other games (chess, checkers, GeoGrid, Three-Peat, Crossbar and the rest) are edited directly in their `index.html`; run `python3 src/release.py --stamp` afterwards for a new `VERSION`.

Rarebit's daily schedule (which seven prompts fall on which day) lives in `rarebit/bank/index.json` as `sched`. New prompts are written in `src/rarebit/prompts/*.txt` (format at the top of each file) and the word prompts in `src/rarebit/build_new.py`; run `python3 src/rarebit/build_new.py` to write their `bank/q/*.json` files and index entries. Rebuild the schedule with `python3 src/rarebit/schedule.py`: it rations templated families (cities, films starring X, NBA teams and so on) so they don't crowd every day. Rarebit's answer banks are cached offline in their own cache, `rarebit-bank-v1`, which survives updates; bump the name if bank answers change.

## Shared site files

- `shared/store.js`, `shared/eg.js`, `shared/eg.css`: chips (`EGS.earn(n, why)`), achievements (`EGA.define/unlock/has`), progress and the back button.
- `shared/covers.js`: `COV.<game>=imgCov('<game>','#hex');` for each cover.
- `fonts/fonts.css`: self-hosted fonts. New fonts come from `@fontsource/*` npm packages (OFL licences only), with the latin `woff2` copied into `fonts/`.
- `sw.js`: the offline cache. `FILES` lists what is precached, and `VERSION` must change on every deploy (`src/release.py` does this).

## Party (playing together)

- The hub (`index.html`, `PARTY`) starts and joins parties over PeerJS: the leader's device holds the party and everyone connects to it.
- `shared/party.js` (`EGParty`) keeps the party connected inside every game. `shared/eg.js` loads it only when the device is in a party. While in a party, tapping any game on the hub (or "Bring everyone here" in the in-game party chip) takes the whole party there; wins and losses spotted by `eg.js` are shared.
- Two-player games use `EGParty.duel()`: `ready()`, `seat()` (0, 1 or -1 for watchers), `names()`, `send(msg)`, `on(fn)`, `onRoster(fn)`. Connect 4, Checkers, Dots & Boxes, Chess, Backgammon, Three-Peat, Gin Rummy, Pool and Cambio are wired up (search for `PT=` in each). Backgammon replays each action with its dice; Gin Rummy deals from the first player's deck and mirrors hands so each device sees its own at the bottom; Pool lets the shooter's device decide the result and snaps the other table to it. Copy that pattern for more games: switch to an `online` mode when `ready()`, only let `seat()` move on its turn, send each move, apply the other player's moves, and don't save online games for Resume.
- Cambio (`PTY`) seats up to four party players at one table. The first player in hosts it: on another player's turn the host rotates the table so that player is seat 0, runs the normal turn code and sends them the questions; every device is sent the table from its own seat.
- Races use `EGParty.race({cfg, start})`: the first player in the game starts a race, `start(cfg)` runs with `Math.random` seeded so every device builds the same puzzle, and the game reports `progress(fraction, label)` and `done({ok, score, label})`. Sudoku, Minesweeper, Fiver, Quiz Night and Maths Quiz race this way; a small race board shows everyone's progress.
- **One shared world for the whole party** uses `EGParty.arena()`: `here()` (players in this game, first in line first), `me`, `name()`, `send`, `on`, `onRoster`, `onStart`, `start()`, `can()`, `joined()`. Blob Feast (`NET` in its page) is the pattern: the first player's device runs the arena and sends it 15 times a second, everyone else sends where they point and draws what they receive, eaten players come back after 3 seconds, late arrivals join by themselves, and another device takes over the same arena if the host leaves, reloads or puts the page away. Test with `src/party_test/blobs.js`.
- **Blob Feast's looks** are styles: `ARENAS` (only on your screen) and `SKINS` (everyone sees them), each earned by a number in `STAT`. Classic is the default at the owner's request.
- **Contests** (score games) are listed in `shared/partygames.js`: each entry says how to start a fresh game from a shared seed and how to read its score; party.js runs the live board, the time limit, the winner and "Play again together". A new score game needs an entry there and its key in the list in party.js. Test: `src/party_test/contests.js`.
- **Solo games** (Wonderkid, Prospect, Boardroom FC, Wayfarer, Grainfall, Daily: `SOLO` in party.js) have no party start; their card points to games you can play together.
- **Versus games** (Sand & Steel, darts, soccer, memory, GeoGrid, Mugshots, Starting XI, Find Match, Crossbar, Noggin League, Spin Shot) are listed in `shared/partyduels.js`: on each device your friend sits in the computer's place, the computer's thinking is switched off and its moves come over the party. If you rename a function such an entry replaces (`cpuTurn`, `newGame`, `doFlip` and so on), update the entry. Any on-screen "the computer" becomes the friend's name. With more than two, pairs take turns. Tests: `src/party_test/trio.js` (three players, reloads, leaving) and `src/party_test/versus.js`, which plays real moves on both devices and compares positions.
- **Stowaway in a party** (`SP` in its page): up to eight friends on one ship through `EGParty.arena()`, computer crew in the empty places, chat and votes in meetings. The first player's device runs the ship. Test: `src/party_test/ship.js`.
- **War games in a party** (Era Siege, Ink Legion, Banner War: `war()` in `shared/partyduels.js`): the first player's device runs the battle on an even `party` difficulty and sends it about seven times a second; the friend's device mirrors it, so both fight from the left, and sends its orders back. Unit fields that need to reach the other screen must be in that game's `units` list.
- **Messages that must arrive** (moves, deals, results) go through `duel({sure:true})` or `EGParty.sure/onSure`, which number them and send them again after a dropped connection. Real-time games use `duel({fast:['s','in']})`: the listed kinds may be lost, everything else must arrive.
- **Rooms** (Shed, Cheat, Wild Trumps) run over the party's own connection through `EGParty.Peer`, a stand-in for PeerJS's `Peer`. In Wild Trumps either player taps the pack. Test: `src/party_test/rooms.js`.
- Real-time games (the four Head sports and Neon Hockey) are host-run: the first player in runs the match and sends its state 20–30 times a second (`NET`/`NH` in each page); the other device sends only its controls and draws what it receives. Neon Hockey mirrors the table so each player is at the bottom.
- **Choosing a game** (`shared/partyui.js`, loaded by the hub and by party.js): `EGPartyUI.picker` is the searchable drop-down of every game, grouped by how it plays in a party (`CAT` lists each game's kind, emoji, colour and cover; add new games there). In "Leader picks" the leader picks and starts; in "Everyone votes" the first vote (a picker choice, a hub tile tap, or "Vote for X" in a game) opens a 30-second vote (`S.poll`) that pops up on every device wherever it is in the app, and the leader's device closes it when everyone connected has voted or time runs out, then launches the winner (`EGPartyUI.lead`).
- **Away vs reconnecting:** when a member's connection drops (or the leader changes page) they are `re` (reconnecting) for 45 seconds before `away`. Pages reconnect as soon as they are back on screen (`visibilitychange`). A member who arrives late or wanders off while the leader is still in the party's game is pulled there after a 5-second countdown unless they press "Not now" (remembered for that launch in `sessionStorage`).
- **Start with party** (`shared/party.js`): in every game a card offers "▶ Start with party" (also in the party sheet). Anyone in the game presses it; every device counts down 3-2-1, then the game starts. Wired games restart their online match or race through `EGParty.onStart(fn)` / `duel().onStart(fn)` (races restart automatically). A new game needs an entry in `partygames.js` (contest), `partyduels.js` (versus) or its own `arena()` wiring; `START` in party.js (selectors to press at the same moment) is only a fallback. Games without `shared/eg.js` load party.js with a small snippet before `</body>`; a new game must do one or the other.
- **Party addresses:** after a page change the PeerJS server can hold the leader's old address for up to a minute, so the leader never waits for it: each page load takes the next of 16 numbered addresses (`riosgames-party-CODE`, then `-1`, `-2`…, kept as `S.slot`), and members try the leader's next address first, then the rest (`eg.party.slot`). The hub (`NS`, `pid`, `slotOrder`) and `shared/party.js` must stay in step.
- To test parties offline, use `src/party_test/` (a fake PeerJS that relays between Playwright browser contexts and holds dead addresses like the real server); its README has the commands. The real PeerJS cloud server isn't reachable from the sandbox.

## Adding a game to the hub

1. A tile in `index.html` (copy a neighbour: `<a class="tile nx" data-cat="solo" href="KEY/index.html">` with `.scene` and `.info`).
2. A `DESC` entry and a place in a `BANDS` list. The Cult Classics band holds the big classic-inspired games.
3. `COV.KEY=...` in `shared/covers.js` and a 1280×780 `KEY/cover.webp`.
4. `"./KEY/index.html", "./KEY/cover.webp"` in `sw.js` `FILES`.

## Art

Each Cult Classics game shows `<game>/art/title.png` behind its logo if that file exists (painted art made from the briefs in the owner's art-brief doc). After adding one, rebuild that game's cover so it matches.

## Rules for every game

- **Original names, characters and art only.** Games can be inspired by classics but must not copy their names, logos, characters, art or question content.
- **Easy, Normal and Hard, plus hints, in every game.**
- **Test real gameplay, not just the loading screen, at 390px and 1280px wide.** Play the actual rules, not only menus.
- Work in small steps and don't break other games.
- UK English in all text.
- Commit as `Rio Atherton <riolongslong@users.noreply.github.com>`. After pushing, wait for Vercel and check `https://everygame-offline.vercel.app/sw.js` shows the new `VERSION`.
