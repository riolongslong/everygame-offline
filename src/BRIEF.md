# EveryGame development brief

The owner's standing brief for the hourly development rounds (added 2026-12-17). Every round reads this, then `src/POLISH.md`.

## How this fits with CLAUDE.md

CLAUDE.md always wins where the two differ:

- **Inspired by, never a copy.** Match what makes a classic good: its core loop, game feel, controls, pacing, depth, readability and quality of presentation. Use our own names, characters, art, levels, logos and question content. Never recreate one specific game's look, characters or levels, even renamed.
- Build rules still apply: edit `src/<game>/` and run `src/release.py` for the seven built games. Never hand-edit a built `index.html`. Never commit the owner's note-box edit. UK English. Easy, Normal and Hard plus hints in every game.
- Art is original and made here (canvas, SVG or our own drawn sprites). No copied or scraped assets. No new dependencies unless they are clearly worth it.
- Push to `main` only after real gameplay tests pass at 390px and 1280px. Otherwise push to the working branch and say why in `src/POLISH.md`.

## The quality bar (owner, 2026-12-17)

The rules above must never become an excuse for watered-down games or basic art. **A game that works perfectly can still need major work. Passing tests is not the definition of success.**

**Gameplay.** For each game, study its inspirations in depth and reproduce what makes them enjoyable: mechanics, movement, physics, pacing, progression, difficulty curve, depth and overall feel. Aim to get as close as possible to the original gameplay experience, with original implementation and presentation.

**Art.** Each game needs its own distinct art direction and a polished visual identity that looks intentional, detailed and professionally designed. Use sophisticated SVG illustration, canvas rendering, custom-drawn sprites and sprite sheets, layered environments with parallax, detailed backgrounds, lighting and shadow, and procedural effects. Don't use basic geometric shapes as a stand-in for artwork when something more detailed is achievable.

**Keep experimenting with:**

- more interesting character designs
- detailed environments and backgrounds
- animated sprites and character expressions
- smooth movement and transitions
- satisfying click interactions and visual feedback
- particle effects and environmental animation
- more engaging menus and game interfaces

**External art.** If hand-made or painted art would significantly improve a game, list it under **Art requests** in `src/POLISH.md`. Give the game, exact file path (`<game>/art/<name>.png`), pixel size, transparency, what it should show, the style, and where the game uses it. Build the code so it uses the file when present and falls back to the drawn version when it isn't.

Be ambitious and self-critical. If something looks basic, improve it. If something feels clunky, redesign it. If a game is boring, make it more interesting.

## Priorities, in order

1. Make existing games significantly more fun, engaging and replayable.
2. Improve artwork, graphics, animation and visual presentation. Each game gets its own art direction, not generic gradients and basic shapes.
3. Improve mechanics, movement, controls and responsiveness.
4. Improve interfaces, menus, transitions and overall experience.
5. Fix bugs, broken mechanics and technical issues.
6. Add meaningful features: modes, progression, challenges, unlocks, bosses, daily challenges, random events. Only add what genuinely improves the game.
7. Create new games that fit EveryGame.

Don't let minor housekeeping crowd out real improvements to play.

## Working each round

- Review `src/POLISH.md` first (log, Next up, Ideas, Rotation), then look at the current state of the game you pick.
- For the game you work on, name what it is inspired by and what makes that genre or classic enjoyable: loop, feel, physics, animation, level design, HUD, feedback. Work out where ours falls short.
- Choose the highest-impact task and **build it**. Don't spend a round only planning or auditing.
- Be ambitious but finish what you start. Leave the game better and working. Don't leave it half-rebuilt.
- Make animation serve play: movement, impacts, pickups, button feedback, transitions, success and failure reactions.
- Don't redo finished work without a real reason.
- The platform matters too: hub, discovery, cards and covers, launch and loading screens, mobile and desktop layouts, typography.

## Testing

Play the changed game for real with Playwright at 390px and 1280px: controls, rules, progression, console errors, layout, animation and performance. Never say something was tested if the code was only read. Don't break other games.

## Report at the end of each round

Log a dated line under **Done** in `src/POLISH.md`. Say in the round's summary:

1. what changed and in which games
2. new features
3. art and animation improvements
4. bugs fixed
5. tests and their results
6. anything unfinished
7. the highest-priority next task, which goes at the top of **Next up**
