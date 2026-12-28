# Launching EveryGame

## A new web address
1. Buy the name and add it in Vercel: Project > Settings > Domains.
2. Put it in `src/app/site.json` (`url`) and run `python3 src/release.py --stamp`. Titles, link previews, sitemap and share links all follow.
3. Saves live on the phone under the old address, so move before promoting the app, not after.
4. Add the site in Google Search Console and give it `/sitemap.xml`.

## Counting visits (off)
Nothing is counted now, and `privacy.html` says so. To turn it on: enable Web Analytics in Vercel (Project > Analytics), set `"analytics": "vercel"` in `site.json`, change the "What we collect" part of `privacy.html`, and release. It uses no cookies and no ids; page visits, popular games and campaign links (`?utm_source=tiktok&utm_campaign=spinxi`) are counted from the address. The extras (`share`, `challenge_open`, `played`, `app_open`) need a paid Vercel plan. Check the plan's rules too: the free one is for non-commercial use, so adverts or purchases need the paid one.

## Must be done before any public release
- `python3 src/no_logos.py` (club logos in Crossbar and Three-Peat).
- Replace real names in Prospect, Perfect Season, Spin XI and any football data games, or take legal advice. Names, photos and badges are the likeliest reason for a refusal or a complaint.
- Look again at the big-head stars, Wonderkid's spoofs, and Wild Trumps' photos of people (`wildtrumps/credits.html`).
- Consent from the real people behind Rod and Elira.
- Decide on chat for under-13s (quick replies only is the safe choice).

## Shop apps with Capacitor
Keeps this same code; nothing is rewritten. Not started, and nothing has been published or paid for.
1. Needs: Node; a Mac with Xcode for iPhone (or a paid cloud Mac); Android Studio for Android; an Apple Developer account (yearly fee) and a Google Play developer account (one fee).
2. In a new folder outside this repo: `npm init`, `npm i @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android`, `npx cap init EveryGame com.yourname.everygame`, then copy the site (everything but `src`, `api`, `.git`) into `www`, `npx cap add ios`, `npx cap add android`, `npx cap sync`.
3. Useful plugins: App (Android back button), Share, Haptics, Status Bar, Splash Screen, Preferences (a safety copy of saves), Push Notifications (replaces web push, which doesn't run inside a shop app).
4. Changes the code will need: `shared/partylink.js` and `shared/friends.js` must call the server by its full web address, and `api/` must allow the app's origin; the service worker is not needed, as the games are inside the app (`EGApp.standalone` already knows).
5. Permissions: none, except notifications if they are kept. No camera, location, contacts or tracking.
6. Artwork: `icons/icon-1024.png`; screenshots at Apple's and Google's current sizes from real phones; Google also wants a 1024 by 500 banner (`share/home.jpg` is the start of one).
7. Forms: privacy policy address (`/privacy.html`), Apple's privacy answers, Google's Data safety, both age ratings.

What reviewers are likely to raise:
- **Just a website** (Apple 4.2): answer with everything inside the app, offline play, haptics and native sharing.
- **Casino**: simulated gambling raises the age rating, on Apple to an adult one in many places, and some countries restrict it. Leaving Rio's Casino out of the shop version keeps the rest suitable for more people.
- **Likenesses and logos**: see above.
- **Chat**: needs blocking and reporting, a contact address and a filter. Blocking exists; reporting does not.
- Adverts or purchases later: Apple's and Google's own payment systems, and new privacy answers. Children's rules get much stricter with adverts.

Check Apple's and Google's current rules before submitting; they change often.

## Before changing the web address

Automatic backups are opened with passkeys, and a passkey only works on the address it was made on. Before moving to a new domain, keep the old address working and give people a way to carry their backup over, or everybody's backup is out of reach.
