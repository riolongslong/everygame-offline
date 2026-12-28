// Carries somebody's saves from one phone (or one copy of the app) to another, for shared/backup.js.
// The phone locks them first with a key made from a code only its owner sees. What arrives here is unreadable, is kept for a day at most, and is filed under a number worked out from the code, never the code.
//   put {a:'put', id, i, n, d}  part i of n, d in base64 · get {a:'get', id, i} -> {d, n} · done {a:'done', id} forgets it
const crypto = require('crypto'), TTL = 86400, PART = 1200000, MOST = 12;
const mem = new Map(), hash = k => crypto.createHash('sha256').update(k).digest('hex');
const local = { get: async k => mem.get(k) || null, set: async (k, v) => { mem.set(k, v); if (mem.size > 400) mem.delete(mem.keys().next().value); } };
function remote() {
  const { RUNTIME_CACHE_ENDPOINT: url, RUNTIME_CACHE_HEADERS: hs } = process.env; if (!url || !hs) return null; let headers; try { headers = JSON.parse(hs); } catch (e) { return null; }
  const go = (k, o) => fetch(url + k, { ...o, headers: { ...headers, ...(o.headers || {}) }, signal: AbortSignal.timeout(6000) });
  return { get: async k => { const r = await go(k, { method: 'GET' }); if (r.status === 404 || r.headers.get('x-vercel-cache-state') !== 'fresh') return null; if (r.status !== 200) throw new Error('store'); return r.json(); }, set: async (k, v, o) => { const r = await go(k, { method: 'POST', headers: { 'x-vercel-revalidate': String(o.ttl) }, body: JSON.stringify(v) }); if (r.status !== 200) throw new Error('store'); } };
}
function store() { let c = null; try { c = globalThis[Symbol.for('@vercel/request-context')].get().cache; } catch (e) {} return c ? ['ctx', c] : remote() ? ['net', remote()] : ['mem', local]; }
const seen = new Map();
function busy(ip, now) { const s = seen.get(ip); if (!s || now - s.t > 60000) { if (seen.size > 5000) seen.clear(); seen.set(ip, { t: now, n: 1 }); return false; } return ++s.n > 60; }
async function body(req) { let b = req.body; if (b === undefined) { b = ''; for await (const c of req) { b += c; if (b.length > PART + 5000) throw new Error('big'); } } if (typeof b === 'string' || Buffer.isBuffer(b)) b = JSON.parse(String(b)); return b && typeof b === 'object' ? b : {}; }
module.exports = async (req, res) => {
  const send = (s, o) => { res.statusCode = s; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(o)); }, [kind, S] = store();
  if (req.method !== 'POST') return send(200, { ok: kind !== 'mem' || !process.env.VERCEL, store: kind });
  if (busy(String(req.headers['x-forwarded-for'] || '').split(',')[0].slice(0, 60), Date.now())) return send(429, { ok: false });
  if (kind === 'mem' && process.env.VERCEL) return send(503, { ok: false }); // one copy's memory is no use: the other phone would reach a different copy
  let b; try { b = await body(req); } catch (e) { return send(400, { ok: false }); }
  if (typeof b.id !== 'string' || !/^[0-9a-f]{64}$/.test(b.id)) return send(400, { ok: false });
  const i = Math.floor(+b.i) || 0, k = n => hash('eg-move:' + b.id + ':' + n);
  try {
    if (b.a === 'put') { const n = Math.floor(+b.n) || 0; if (n < 1 || n > MOST || i < 0 || i >= n || typeof b.d !== 'string' || !b.d || b.d.length > PART || !/^[A-Za-z0-9+/=]+$/.test(b.d)) return send(400, { ok: false }); await S.set(k(i), { d: b.d, n }, { ttl: TTL }); const back = await S.get(k(i)); return send(back && back.d === b.d ? 200 : 503, { ok: !!back }); }
    if (b.a === 'get') { const v = i >= 0 && i < MOST ? await S.get(k(i)) : null; return v && v.d ? send(200, { ok: true, d: v.d, n: v.n }) : send(404, { ok: false }); }
    if (b.a === 'done') { const v = await S.get(k(0)); if (v) await Promise.all(Array.from({ length: Math.min(MOST, v.n) || 1 }, (_, j) => S.set(k(j), { d: '', n: 0 }, { ttl: 60 }))); return send(200, { ok: true }); }
    send(400, { ok: false });
  } catch (e) { send(503, { ok: false }); }
};
if (require.main === module) require('http').createServer(module.exports).listen(+process.argv[2] || 8793);
