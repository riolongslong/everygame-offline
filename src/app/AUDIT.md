# App readiness: what was wrong and what was done (28 December 2026)

94 pages measured on pretend phones (360 by 640, 390 by 844 and 844 by 390, touch). Game by game: `GAMES.md`.

| Found | Done |
|---|---|
| First visit saved 25 MB on the phone, and every update fetched all of it again | About 3 MB on the first visit. Each game saves itself when first opened. An update fetches only files that changed, for games already saved |
| A game not yet saved showed the wrong page or an error offline | A page that says so and lists what is ready to play |
| No way to see or choose what is on the phone | Menu > Saved games: sizes, save, remove, save every game |
| Icon was soft at the edges and its tiles small | The same logo, words and all, redrawn sharp with larger tiles, in every size, with iPhone opening pictures |
| Installed app was locked upright, which broke the games that suit a wide screen | Turns freely; eight tall boards ask to be turned back |
| Install banner appeared on the first visit | Only after four games, and never again after "Not now". Always in the menu as "Get the app" |
| No favourites, no bottom bar | Home, Explore, Daily, Favourites, You. Rooms and their order are unchanged |
| No page had a description or a picture for shared links; 42 had no heading for search engines | Every page has its own title, description, picture and facts for search engines; `games.html`, `sitemap.xml`, `robots.txt` |
| Results could not be shared from most games | A Share button on wins and finished scores, with a picture and a link that says what there is to beat |
| Addresses like `/pool` opened a broken page (missing its files) | They lead to the right place |
| Wild Trumps loaded 7.5 MB before showing anything | 0.3 MB; card photos load as they are needed |
| Three card games loaded code from another company's site | Kept in the app now |
| Menu buttons 26 to 35 pixels tall in about 60 games; text down to 8 pixels in 12 | At least 42 tall on touch screens; menu text at least 11, bar a few picture labels |
| Home page jumped about while it was put in order (layout shift 0.99) | 0.09, under the 0.1 that counts as good |

## Still true
- Not tried on a real phone. Before a launch: install on an iPhone and an Android phone, play offline in flight mode, turn the phone, share a result.
- The Share button appears on result cards that use the shared overlay. Games with their own result screens (Pool, Sand & Steel, Wonderkid and others) don't have it yet.
- A phone can clear any website's storage when it runs short of space. Installing makes it less likely; only a shop app avoids it.
- On an iPhone the Home Screen app keeps its own scores, separate from Safari. Apple gives no way round that.
- Speed on the live site (Lighthouse, a slow phone on a slow connection): Pool 96 of 100; the home page 67, because a first visit fetches about forty fonts for the games' lettering. After that they are on the phone. Laying the lower rooms out late didn't help and broke going back to the same place, so it was taken out. The real fix is saving that lettering as pictures.
