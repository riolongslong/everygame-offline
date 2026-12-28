// Friends: who is about, what they are playing, and invitations, for shared/friends.js.
// There are no accounts. Each phone makes up a long secret, and its friend code is worked out from that secret here, so nobody can write under somebody else's code.
// A phone calls every so often with what its friends may see (`me`) and gets back what its friends last said. You see somebody only when they have you as a friend too.
// Nothing is kept for good: the records live in Vercel's own cache, which every copy of this shares, and which may forget. The phones keep the real friends list and simply say everything again.
//   in:  {k: secret, me: {...}, fr: [friends' codes], ask: [{c, tk}] requests to pass on, done: [codes] requests dealt with, q: 1 if nothing about me has changed (writing costs more than reading)}
//   out: {code, now, fr: {code: record | 0 (hasn't got you as a friend) | null (nothing known)}, rq: [{c, n, av, tk, t}], ask: {code: name | null}, nt: {code: 1 told, 2 can't be, 0 not yet}}
//   nt: [[code, 'msg' | 'inv' | 'wave' | 'yes']] in the request: tell them, if their app is closed
const crypto = require('crypto'), P = require('./_push');
const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CODE = /^[A-HJ-NP-Z2-9]{10}$/, DAY = 86400, MAXF = 60;

/* ---------- the store ---------- */
const mem = new Map(); // on a computer (tests), or if the cache can't be reached
const hash = k => crypto.createHash('sha256').update(k).digest('hex');
const local = { get: async k => { const v = mem.get(k); return v && v.x > Date.now() ? JSON.parse(v.s) : null; }, set: async (k, v, o) => { mem.set(k, { s: JSON.stringify(v), x: Date.now() + o.ttl * 1000 }); if (mem.size > 5000) mem.delete(mem.keys().next().value); } };
function remote() {
  const { RUNTIME_CACHE_ENDPOINT: url, RUNTIME_CACHE_HEADERS: hs } = process.env; if (!url || !hs) return null;
  let headers; try { headers = JSON.parse(hs); } catch (e) { return null; }
  const go = (k, o) => fetch(url + k, { ...o, headers: { ...headers, ...(o.headers || {}) }, signal: AbortSignal.timeout(1500) });
  return {
    get: async k => { const r = await go(k, { method: 'GET' }); if (r.status === 404) return null; if (r.status !== 200) throw new Error('store ' + r.status); if (r.headers.get('x-vercel-cache-state') !== 'fresh') return null; return r.json(); },
    set: async (k, v, o) => { const r = await go(k, { method: 'POST', headers: { 'x-vercel-revalidate': String(o.ttl) }, body: JSON.stringify(v) }); if (r.status !== 200) throw new Error('store ' + r.status); }
  };
}
function store() { let c = null; try { c = globalThis[Symbol.for('@vercel/request-context')].get().cache; } catch (e) {} const s = c ? ['ctx', c] : remote() ? ['net', remote()] : ['mem', local]; return { kind: s[0], get: k => s[1].get(hash('eg-friends:' + k)), set: (k, v, days) => s[1].set(hash('eg-friends:' + k), v, { ttl: days * DAY }) }; }

/* ---------- a secret's friend code ---------- */
const known = new Map();
function codeOf(k) {
  let c = known.get(k); if (c) return c;
  const b = crypto.pbkdf2Sync(k, 'everygame-friends', 2000, 10, 'sha256'); c = ''; for (let i = 0; i < 10; i++) c += A[b[i] & 31];
  if (known.size > 2000) known.clear(); known.set(k, c); return c;
}

/* ---------- only what we expect, and not too much of it ---------- */
const str = (v, n) => String(v == null ? '' : v).slice(0, n), num = v => Math.max(0, Math.min(1e15, Math.floor(+v || 0))), key = v => str(v, 24).replace(/[^a-z0-9]/gi, '');
const codes = (l, n) => (Array.isArray(l) ? l : []).filter(c => CODE.test(c)).slice(0, n);
function clean(m, code, now) {
  m = m && typeof m === 'object' ? m : {}; const c = m.card && typeof m.card === 'object' ? m.card : {}, o = { n: str(m.n, 16) || 'Player', av: str(m.av, 110), ts: now, fr: codes(m.fr, MAXF), id: key(m.id) };
  if (m.aw) o.aw = 1; const pu = P.clean(m.pu); if (pu) o.pu = pu; // aw: the app has just been put away · pu: where to send this phone's notifications (never shown to anybody)
  if (m.hid) o.hid = 1; else { o.at = key(m.at); if (/^[A-Z0-9]{5}$/.test(m.pc)) { o.pc = m.pc; o.pn = Math.min(20, num(m.pn)); if (m.pk) o.pk = 1; } }
  o.iv = {}; for (const [k, v] of Object.entries(m.iv || {}).slice(0, 20)) if (CODE.test(k) && Array.isArray(v) && /^[A-Z0-9]{5}$/.test(v[0])) o.iv[k] = [v[0], num(v[1]), key(v[2])];
  o.wv = {}; for (const [k, v] of Object.entries(m.wv || {}).slice(0, 20)) if (CODE.test(k)) o.wv[k] = num(v);
  /* messages not yet fetched, [when, text], and how far I have read theirs: once a friend has said they have one, my phone stops sending it and it is gone from here */
  if (m.mo) o.mo = 1; o.ms = {}; let left = 60;
  for (const [k, v] of Object.entries(m.ms || {}).slice(0, MAXF)) if (CODE.test(k) && Array.isArray(v)) { const l = v.slice(-20).filter(x => Array.isArray(x) && num(x[0]) && x[1]).map(x => [num(x[0]), str(x[1], 300)]).slice(-left); if (l.length) { o.ms[k] = l; left -= l.length; } if (left <= 0) break; }
  o.ak = {}; for (const [k, v] of Object.entries(m.ak || {}).slice(0, MAXF)) if (CODE.test(k)) o.ak[k] = num(v);
  const map = (x, n) => { const r = {}; for (const [k, v] of Object.entries(x && typeof x === 'object' ? x : {}).slice(0, n)) if (key(k)) r[key(k)] = num(v); return r; };
  o.card = { a: num(c.a), al: num(c.al), w: num(c.w), g: num(c.g), s: num(c.s), sb: num(c.sb), d: num(c.d), dn: num(c.dn), b: map(c.b, 12), top: map(c.top, 6), ag: map(c.ag, 40),
    ach: (Array.isArray(c.ach) ? c.ach : []).slice(0, 10).map(x => Array.isArray(x) ? [key(x[0]), str(x[1], 48), str(x[2], 100), num(x[3])] : null).filter(Boolean) };
  return o;
}
function view(r, me) { if (!r) return null; if (!Array.isArray(r.fr) || !r.fr.includes(me)) return 0; const o = { n: r.n, av: r.av, id: r.id, card: r.card, iv: (r.iv || {})[me] || null, wv: (r.wv || {})[me] || 0, ms: (r.ms || {})[me] || [], ak: (r.ak || {})[me] || 0 }; if (r.mo) o.mo = 1; if (r.hid) o.hid = 1; else Object.assign(o, { ts: r.ts, at: r.at, pc: r.pc, pn: r.pn, pk: r.pk, aw: r.aw }); return o; }

/* a notification for a friend whose app is closed: a message, an invitation, a wave or a yes. Only between two people who have each other. 1 sent, 2 can't be, 0 they have it open (the asker asks again) */
const told = new Map(); // a light limit, while this copy is warm
async function notify(me, mine, c, kind, r, now) {
  if (!r || !r.fr.includes(me) || !mine.fr.includes(c) || !r.pu || kind === 'msg' && r.mo) return 2;
  if (kind === 'msg' && ((mine.ms[c] || []).slice(-1)[0] || [0])[0] <= ((r.ak || {})[me] || 0)) return 1; // their phone has it already
  if (!r.aw && now - r.ts < 75000) return 0;
  const k = me + c, l = (told.get(k) || []).filter(t => now - t < 600000); if (l.length >= 15) return 2; l.push(now); if (told.size > 3000) told.clear(); told.set(k, l);
  const m = { k: kind, c: me, n: mine.n, t: now }; if (kind === 'msg') { const q = mine.ms[c]; if (!q) return 2; m.b = q[q.length - 1][1]; } else if (kind === 'inv') { const v = mine.iv[c]; if (!v) return 2; m.p = v[0]; m.g = v[2]; }
  return await P.push(r.pu, m, kind === 'inv' ? 600 : kind === 'msg' ? 86400 : 3600) ? 1 : 2;
}

const seen = new Map(); // a light limit for each address, while this copy is warm
function busy(ip, now) { const s = seen.get(ip); if (!s || now - s.t > 60000) { if (seen.size > 5000) seen.clear(); seen.set(ip, { t: now, n: 1 }); return false; } return ++s.n > 240; }
async function body(req) { let b = req.body; if (b === undefined) { b = ''; for await (const c of req) { b += c; if (b.length > 90000) throw new Error('big'); } } if (typeof b === 'string' || Buffer.isBuffer(b)) b = JSON.parse(String(b)); return b && typeof b === 'object' ? b : {}; }

module.exports = async (req, res) => {
  const send = (s, o) => { res.statusCode = s; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(o)); };
  if (req.method !== 'POST') return send(200, { ok: true, store: store().kind });
  const now = Date.now(); if (busy(str((req.headers['x-forwarded-for'] || '').split(',')[0], 60), now)) return send(429, { ok: false });
  let b; try { b = await body(req); } catch (e) { return send(400, { ok: false }); }
  if (typeof b.k !== 'string' || !/^[a-z0-9]{32,64}$/i.test(b.k)) return send(400, { ok: false });
  const me = codeOf(b.k), S = store();
  try {
    const mine = clean(b.me, me, now), fr = codes(b.fr, MAXF).filter(c => c !== me), done = codes(b.done, 60), out = { code: me, now, fr: {}, ask: {} };
    const [, rq0, ...recs] = await Promise.all([b.q ? 0 : S.set('u:' + me, mine, 30), S.get('q:' + me), ...fr.map(c => S.get('u:' + c))]);
    fr.forEach((c, i) => { out.fr[c] = view(recs[i], me); });
    out.nt = {}; await Promise.all((Array.isArray(b.nt) ? b.nt : []).slice(0, 5).map(async x => { const i = Array.isArray(x) ? fr.indexOf(x[0]) : -1; if (i >= 0 && /^(msg|inv|wave|yes)$/.test(x[1])) out.nt[x[0]] = await notify(me, mine, x[0], x[1], recs[i], now); }));
    let rq = Array.isArray(rq0) ? rq0 : []; const left = rq.filter(x => !done.includes(x.c) && !mine.fr.includes(x.c)); if (left.length !== rq.length) { rq = left; await S.set('q:' + me, rq, 30); } out.rq = rq;
    /* two people asking the same person in the same instant could lose one of the two; the asker's phone asks again later, so it still gets there */
    await Promise.all((Array.isArray(b.ask) ? b.ask : []).filter(a => a && CODE.test(a.c) && a.c !== me).slice(0, 5).map(async a => {
      const [r, q] = await Promise.all([S.get('u:' + a.c), S.get('q:' + a.c)]); out.ask[a.c] = r ? r.n : null; if (r && r.fr.includes(me)) return;
      const l = (Array.isArray(q) ? q : []).filter(x => x.c !== me).slice(-29); l.push({ c: me, n: mine.n, av: mine.av, tk: str(a.tk, 12).replace(/[^a-z0-9]/gi, ''), t: now }); await S.set('q:' + a.c, l, 30);
    }));
    send(200, out);
  } catch (e) { send(503, { ok: false }); }
};
module.exports.forget = () => mem.clear(); // for the tests
if (require.main === module) require('http').createServer(module.exports).listen(+process.argv[2] || 8792);
