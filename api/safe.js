// Automatic backup, for shared/backup.js (EGBack.safe). Keeps one locked copy of somebody's saves until they delete it.
// The phone locks it with a key that lives in the person's own passkey (iCloud Keychain, Google Password Manager). What arrives here is unreadable, and is filed under a number worked out from that key: no names, no accounts, no way to say whose it is.
//   GET -> {ok, store}: is storage switched on? · POST with headers x-id (64 hex), x-do:
//   put   x-w (which phone, 16 hex), x-force 1; body = the locked copy. 409 if another phone wrote last and force isn't set
//   get   -> the locked copy, x-w, x-t · del
// Storage is a Vercel Blob store joined to the project in Vercel's dashboard (nothing secret is kept in this repository). Its protocol is what the @vercel/blob library speaks.
const crypto = require('crypto'), MOST = 4000000, API = 'https://vercel.com/api/blob';
function blob(req) {
  const E = process.env, oidc = req.headers['x-vercel-oidc-token'] || E.VERCEL_OIDC_TOKEN, sid = E.BLOB_STORE_ID, rw = E.BLOB_READ_WRITE_TOKEN;
  const tok = oidc && sid ? oidc : rw, id = (oidc && sid ? sid : rw ? rw.split('_')[3] || '' : '').replace(/^store_/, ''); if (!tok || !id) return null;
  const h = { authorization: 'Bearer ' + tok, 'x-vercel-blob-store-id': id, 'x-api-version': '13' }, api = (p, o) => fetch(API + p, { ...o, headers: { ...h, ...o.headers }, signal: AbortSignal.timeout(20000) });
  const url = (k, a) => `https://${id}.${a}.blob.vercel-storage.com/${k}`;
  return {
    get: async k => { const r = await fetch(url(k, 'private') + '?cache=0', { headers: { authorization: h.authorization }, signal: AbortSignal.timeout(20000) }); if (r.status === 404) return null; if (!r.ok) throw new Error('store ' + r.status); return Buffer.from(await r.arrayBuffer()); },
    set: async (k, v) => { const r = await api('/?' + new URLSearchParams({ pathname: k }), { method: 'PUT', body: v, headers: { 'x-vercel-blob-access': 'private', 'x-allow-overwrite': '1', 'x-add-random-suffix': '0', 'x-content-type': 'application/octet-stream', 'x-cache-control-max-age': '60' } }); if (!r.ok) throw new Error('store ' + r.status); },
    del: async k => { const r = await api('/delete', { method: 'POST', body: JSON.stringify({ urls: [url(k, 'private')] }), headers: { 'content-type': 'application/json' } }); if (!r.ok) throw new Error('store ' + r.status); }
  };
}
const seen = new Map();
function busy(ip, now) { const s = seen.get(ip); if (!s || now - s.t > 60000) { if (seen.size > 5000) seen.clear(); seen.set(ip, { t: now, n: 1 }); return false; } return ++s.n > 20; }
async function body(req) { let b = req.body; if (b === undefined) { const L = []; let n = 0; for await (const c of req) { n += c.length; if (n > MOST) throw new Error('big'); L.push(c); } b = Buffer.concat(L); } if (!Buffer.isBuffer(b) || b.length < 40 || b.length > MOST) throw new Error('bad'); return b; }
// what is stored: 16 letters for the phone that wrote it, 13 digits for when, then the locked copy
const open = b => b && b.length > 29 ? { w: b.subarray(0, 16).toString(), t: +b.subarray(16, 29).toString(), d: b.subarray(29) } : null;
module.exports = async (req, res) => {
  const say = (s, o) => { res.statusCode = s; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(o)); }, S = module.exports.store || blob(req);
  if (req.method !== 'POST') return say(200, { ok: true, store: !!S });
  if (busy(String(req.headers['x-forwarded-for'] || '').split(',')[0].slice(0, 60), Date.now())) return say(429, { ok: false });
  if (!S) return say(503, { ok: false });
  const id = String(req.headers['x-id'] || ''), w = String(req.headers['x-w'] || ''), what = req.headers['x-do']; if (!/^[0-9a-f]{64}$/.test(id)) return say(400, { ok: false });
  const k = 'safe/' + crypto.createHash('sha256').update('eg-safe:' + id).digest('hex');
  try {
    if (what === 'put') { if (!/^[0-9a-f]{16}$/.test(w)) return say(400, { ok: false }); let b; try { b = await body(req); } catch (e) { return say(e.message === 'big' ? 413 : 400, { ok: false }); }
      if (req.headers['x-force'] !== '1') { const was = open(await S.get(k)); if (was && was.w !== w) return say(409, { ok: false, t: was.t }); }
      const t = Date.now(); await S.set(k, Buffer.concat([Buffer.from(w + String(t).padStart(13, '0')), b])); return say(200, { ok: true, t }); }
    if (what === 'get') { const o = open(await S.get(k)); if (!o) return say(404, { ok: false }); res.statusCode = 200; res.setHeader('Content-Type', 'application/octet-stream'); res.setHeader('Cache-Control', 'no-store'); res.setHeader('x-w', o.w); res.setHeader('x-t', String(o.t)); return res.end(o.d); }
    if (what === 'del') { await S.del(k); return say(200, { ok: true }); }
    say(400, { ok: false });
  } catch (e) { console.error('safe', e.message); say(503, { ok: false }); }
};
