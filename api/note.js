// Notes from players to the developer. Each note becomes an issue in a private
// GitHub repository. Needs two environment variables on Vercel:
//   NOTES_TOKEN  a fine-grained GitHub token with Issues: read and write on that repository only
//   NOTES_REPO   owner/name of the private repository (default riolongslong/everygame-notes)
const seen = new Map(); // light rate limit per address while this instance is warm

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ ok: false }); return; }
  const token = process.env.NOTES_TOKEN, repo = process.env.NOTES_REPO || 'riolongslong/everygame-notes';
  if (!token) { res.status(503).json({ ok: false, reason: 'not-set-up' }); return; }

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  if (b.website) { res.status(200).json({ ok: true }); return; } // honeypot: bots fill every field

  const text = String(b.text || '').trim().slice(0, 2000);
  const name = String(b.name || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  const page = String(b.page || '').slice(0, 120);
  if (text.length < 3) { res.status(400).json({ ok: false, reason: 'too-short' }); return; }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now(), recent = (seen.get(ip) || []).filter(t => now - t < 3600e3);
  if (recent.length >= 8) { res.status(429).json({ ok: false, reason: 'slow-down' }); return; }
  recent.push(now); seen.set(ip, recent);

  const title = (name ? name + ': ' : '') + text.replace(/\s+/g, ' ').slice(0, 72) + (text.length > 72 ? '…' : '');
  const body = `${text}\n\n---\n**From:** ${name || 'Anonymous'}\n**Page:** ${page || 'unknown'}\n**Sent:** ${new Date().toISOString()}`;
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/issues`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'everygame-notes', 'X-GitHub-Api-Version': '2022-11-28' },
      body: JSON.stringify({ title, body })
    });
    res.status(r.ok ? 200 : 502).json({ ok: r.ok });
  } catch (e) { res.status(502).json({ ok: false }); }
};
