# Party tests (offline)

The PeerJS cloud server can't be reached from the sandbox, so these tests swap PeerJS for a fake.

- `fakepeer.js` is served in place of `peerjs.min.js`: a `Peer` class that relays through a Playwright binding.
- `relay.js` wires browser contexts together. Like the real server, an address stays taken for `ZOMBIE` ms (default 60000) after its page goes away, and connections to it hang.
- `moves.js` makes a party of two (1280px leader, 390px member), then moves it between games and the hub, timing how long each reconnect takes.

Serve the repo (`python3 -m http.server 8790` from the root), then:

    node src/party_test/moves.js connect4,hub,sudoku,hub,cambio
    ZOMBIE=0 node src/party_test/moves.js connect4,hub

Each move should print `connected` in about 4 seconds (the 3-2-1 countdown plus loading).

`flows.js` plays the whole party story with two devices and prints PASS or FAIL for each step: the leader picks a game from the picker, a vote pops up in a member's game, a vote closes itself after 30 seconds, a dropped member shows as reconnecting and comes back, a member who wanders off is pulled back (and "Not now" works), the shop keeps the party, the in-game picker starts a vote, and Shed launches from the picker.

    node src/party_test/flows.js 1280 390 /tmp/shots
    node src/party_test/flows.js 390 1280 /tmp/shots

`party.js` is a helper for writing more tests: a party of any size with names and widths. `blobs.js` plays Blob Feast with three devices (run both parts, they are independent):

    node src/party_test/blobs.js play /tmp/shots
    node src/party_test/blobs.js drop /tmp/shots

`rooms.js wildtrumps|shed|cheat`, `contests.js <shots> game,game` and `audit.js <shots> game,game` (screenshots of what both devices show after Start with party) take a list of games: run several side by side.

`heads.js basketball,tennis,hockey,volleyball` plays the Head sports on two devices.

Also: `versus.js` (friend-against-friend games, real moves on both sides), `classics.js` (4 in a Row, Dots, Fiver), `trio.js three|two`, `ship.js` (Stowaway). Each prints PASS or FAIL lines and a count. After changing `shared/party.js`, run them all.

`stats.js [games]` ends every kind of party game through its own rules and checks the party stats kept the right result, once, on both devices. Run a few groups of games side by side.
