# Party tests (offline)

The PeerJS cloud server can't be reached from the sandbox, so these tests swap PeerJS for a fake.

- `fakepeer.js` is served in place of `peerjs.min.js`: a `Peer` class that relays through a Playwright binding.
- `relay.js` wires browser contexts together. Like the real server, an address stays taken for `ZOMBIE` ms (default 60000) after its page goes away, and connections to it hang.
- `moves.js` makes a party of two (1280px leader, 390px member), then moves it between games and the hub, timing how long each reconnect takes.

Serve the repo (`python3 -m http.server 8790` from the root), then:

    node src/party_test/moves.js connect4,hub,sudoku,hub,cambio
    ZOMBIE=0 node src/party_test/moves.js connect4,hub

Each move should print `connected` in about 4 seconds (the 3-2-1 countdown plus loading).
