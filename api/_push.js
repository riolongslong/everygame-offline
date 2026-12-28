// Sends one notification to one phone (Web Push), for api/friends.js. No library: the message is encrypted for that phone alone (RFC 8291, aes128gcm), so Apple's, Google's or Mozilla's push
// service passes it on without being able to read it. Each phone makes its own signing key (VAPID, RFC 8292), good for writing to that phone and nothing else, so there is no secret of ours to keep.
//   pu: {e: the push service's address for the phone, p, a: the phone's own public key and secret, x, y, d: its signing key}, all but e in base64url
const crypto = require('crypto');
const b64 = b => Buffer.from(b).toString('base64url'), un = s => Buffer.from(String(s), 'base64url');
const OK = /^(web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)$/;
// only ever talk to a real push service, whatever a phone says its address is
function allowed(e) { try { const u = new URL(e); return u.protocol === 'https:' && !u.port && OK.test(u.hostname) || !!process.env.EGPUSHTEST && u.origin === process.env.EGPUSHTEST; } catch (x) { return false; } }
function clean(p) {
  if (!p || typeof p !== 'object' || typeof p.e !== 'string' || p.e.length > 800 || !allowed(p.e)) return null; const o = { e: p.e };
  for (const [k, n] of [['p', 65], ['a', 16], ['x', 32], ['y', 32], ['d', 32]]) { if (typeof p[k] !== 'string' || !/^[A-Za-z0-9_-]{20,90}$/.test(p[k]) || un(p[k]).length !== n) return null; o[k] = p[k]; }
  return o;
}
const hkdf = (salt, ikm, info, n) => Buffer.from(crypto.hkdfSync('sha256', ikm, salt, info, n));
function seal(pu, text) {
  const ec = crypto.createECDH('prime256v1'), mine = ec.generateKeys(), theirs = un(pu.p), salt = crypto.randomBytes(16);
  const ikm = hkdf(un(pu.a), ec.computeSecret(theirs), Buffer.concat([Buffer.from('WebPush: info\0'), theirs, mine]), 32);
  const key = hkdf(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16), iv = hkdf(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12);
  const c = crypto.createCipheriv('aes-128-gcm', key, iv), body = Buffer.concat([c.update(Buffer.from(text)), c.update(Buffer.from([2])), c.final(), c.getAuthTag()]);
  const head = Buffer.alloc(21); salt.copy(head); head.writeUInt32BE(4096, 16); head[20] = mine.length; return Buffer.concat([head, mine, body]);
}
function sign(pu) {
  const j = b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64(JSON.stringify({ aud: new URL(pu.e).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://everygame-offline.vercel.app' }));
  const s = crypto.sign('sha256', Buffer.from(j), { key: crypto.createPrivateKey({ key: { kty: 'EC', crv: 'P-256', x: pu.x, y: pu.y, d: pu.d }, format: 'jwk' }), dsaEncoding: 'ieee-p1363' });
  return `vapid t=${j}.${b64(s)}, k=${b64(Buffer.concat([Buffer.from([4]), un(pu.x), un(pu.y)]))}`;
}
// true if the push service took it. ttl: how long it is worth delivering, in seconds
async function push(pu, msg, ttl) {
  try { const r = await fetch(pu.e, { method: 'POST', headers: { Authorization: sign(pu), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(ttl), Urgency: 'high' }, body: seal(pu, JSON.stringify(msg)), signal: AbortSignal.timeout(4000), redirect: 'error' }); return r.status >= 200 && r.status < 300; } catch (e) { return false; }
}
module.exports = { push, clean, seal, sign, allowed };
