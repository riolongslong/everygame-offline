# Party tests (offline)

These tests run the real party server, `api/party.js`, on this machine: `line.js` starts four copies that cannot see each other and deals each connection to one at random, as Vercel does.

- `relay.js` points the test phones at it (`window.EGRELAY`) and can drop a phone's connection (`kill`) or keep it off, as sleep does (`sleep`).
- `fakepeer.js` stands in for PeerJS, which only Shed, Cheat and Wild Trumps use when played outside a party.
- `leaderless.js` is getting in and staying in: joining by code while the leader's phone sleeps, the leader coming back, four phones changing page at once, a wrong code.
- `live.js` does the same against the live site.
- `moves.js` makes a party of two (1280px leader, 390px member), then moves it between games and the hub, timing how long each reconnect takes.

Serve the repo (`python3 -m http.server 8790` from the root), then:

    node src/party_test/moves.js connect4,hub,sudoku,hub,cambio

Each move should print `connected` in about 4 seconds (the 3-2-1 countdown plus loading).

`flows.js` plays the whole party story with two devices and prints PASS or FAIL for each step: the leader picks a game from the picker, a vote pops up in a member's game, a vote closes itself after 30 seconds, a dropped member shows as reconnecting and comes back, a member who wanders off is pulled back (and "Not now" works), the shop keeps the party, the in-game picker starts a vote, and Shed launches from the picker.

    node src/party_test/flows.js 1280 390 /tmp/shots
    node src/party_test/flows.js 390 1280 /tmp/shots

`party.js` is a helper for writing more tests: a party of any size with names and widths. `blobs.js` plays Blob Feast with three devices (run both parts, they are independent):

    node src/party_test/blobs.js play /tmp/shots
    node src/party_test/blobs.js drop /tmp/shots

`leader.js` (three phones) checks everything the leader can do: sitting people out, suggestions, a new leader, removing, locking and leaving.

`rooms.js wildtrumps|shed|cheat`, `contests.js <shots> game,game` and `audit.js <shots> game,game` (screenshots of what both devices show after Start with party) take a list of games: run several side by side.

`heads.js basketball,tennis,hockey,volleyball` plays the Head sports on two devices.

Also: `versus.js` (friend-against-friend games, real moves on both sides), `classics.js` (4 in a Row, Dots, Fiver), `trio.js three|two`, `ship.js` (Stowaway). Each prints PASS or FAIL lines and a count. After changing `shared/party.js`, run them all.

`stats.js [games]` ends every kind of party game through its own rules and checks the party stats kept the right result, once, on both devices. Run a few groups of games side by side.

`away.js` leaves the app mid-match: the leader's phone and then the member's go quiet for 70 seconds in Crossbar, and the match must carry on with the same seats and no reload; then 4 in a Row, where a page that really reloads must start a new match on both phones and say why.
- `together.js` and `careers.js`: the games that got their party version last (see CLAUDE.md, Party).
