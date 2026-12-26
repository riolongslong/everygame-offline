// The party line: every phone in a party holds one WebSocket to this, and it passes their messages on.
// It keeps no accounts and writes nothing down: a room is a five-letter code, who is connected, and the party's latest state,
// held in memory so that somebody can join while the leader's phone is asleep. Rules live in the phones (shared/partylink.js).
//   Vercel may run several copies of this, and copies cannot see each other: so a phone first looks (it is told who is in the room here),
//   and joins by sending "j" only on the copy where the rest of its party is.
//   in:  "j" join · {to?, d} to one member, or to everybody else · "p" a ping
//   out: {from, d}  a message · {ids, inst, st?} who is here (st: the latest state, once, on joining) · "p"
const http = require('http');
const Server = require('./_ws/websocket-server');
const rooms = new Map(), inst = Math.random().toString(36).slice(2, 8), started = Date.now();
const MAXROOM = 14, KEEP = 6 * 3600e3, QUIET = 25000, RATE = 160;

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({ ok: true, inst, up: Math.round((Date.now() - started) / 1000), rooms: rooms.size }));
});
const wss = new Server({ server, maxPayload: 128 * 1024, perMessageDeflate: false });

const tell = (ws, s) => { if (ws.readyState === 1) ws.send(s); };
const who = room => { const s = JSON.stringify({ ids: [...room.m.keys()], inst }); for (const w of room.m.values()) tell(w, s); };

wss.on('connection', (ws, req) => {
  const q = new URL(req.url, 'http://x').searchParams, code = (q.get('c') || '').toUpperCase(), id = q.get('id') || '';
  if (!/^[A-Z0-9]{5,6}$/.test(code) || !/^[a-z0-9]{4,20}$/i.test(id)) return ws.close(4000, 'bad code');
  let room = rooms.get(code), n = 0, sec = 0; ws.at = Date.now();
  tell(ws, JSON.stringify({ look: 1, ids: room ? [...room.m.keys()] : [], inst, st: room ? room.st : null }));
  ws.look = setTimeout(() => ws.close(4004, 'only looking'), 9000);
  const join = () => {
    clearTimeout(ws.look); room = rooms.get(code); if (!room) rooms.set(code, room = { m: new Map(), st: null, at: 0 });
    const old = room.m.get(id); if (!old && room.m.size >= MAXROOM) return ws.close(4002, 'full');
    if (old && old !== ws) { old.gone = true; old.close(4001, 'opened somewhere else'); room.m.delete(id); }
    ws.in = true; room.m.set(id, ws); room.at = Date.now(); who(room);
  };
  ws.on('message', (raw, bin) => {
    if (bin) return; const now = Date.now(); ws.at = now; const s = raw.toString();
    if (s === 'p') return tell(ws, 'p');
    if (s === 'j') return ws.in ? undefined : join();
    if (!ws.in) return; room.at = now;
    const t = now / 1000 | 0; if (t !== sec) { sec = t; n = 0; } if (++n > RATE) return;
    let m; try { m = JSON.parse(s); } catch (e) { return; }
    if (!m || typeof m !== 'object' || m.d == null) return;
    if (m.d.t === 'state' && m.d.S) room.st = Array.isArray(m.d.S.members) && m.d.S.members.length ? m.d.S : null;
    const out = JSON.stringify({ from: id, d: m.d });
    if (m.to) { const w = room.m.get(String(m.to)); if (w) tell(w, out); } else for (const [k, w] of room.m) if (k !== id) tell(w, out);
  });
  ws.on('error', () => {});
  ws.on('close', () => { clearTimeout(ws.look); if (!ws.in || ws.gone || room.m.get(id) !== ws) return; room.m.delete(id); who(room); });
});
// phones that went to sleep without saying goodbye, and rooms nobody has used for hours
const sweep = setInterval(() => { const now = Date.now(); for (const [code, r] of rooms) { for (const w of r.m.values()) if (now - w.at > QUIET) w.terminate(); if (!r.m.size && now - r.at > KEEP) rooms.delete(code); } }, 5000);
if (sweep.unref) sweep.unref();

module.exports = server; module.exports.rooms = rooms;
if (require.main === module) server.listen(+process.argv[2] || 8791);
