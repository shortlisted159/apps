// Checks a Gumroad licence key for Grain for Two. Needs GUMROAD_PRODUCT_ID in Vercel's environment settings. No secret key is involved.
module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const id = process.env.GUMROAD_PRODUCT_ID, key = String((req.body && req.body.key) || '').trim();
  if (!id) return res.status(503).json({ ok: false, error: 'Payments are not set up yet' });
  if (!/^[A-Za-z0-9-]{8,64}$/.test(key)) return res.status(400).json({ ok: false, error: 'That does not look like a key' });
  try {
    const r = await fetch('https://api.gumroad.com/v2/licenses/verify', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ product_id: id, license_key: key, increment_uses_count: 'false' }) });
    const j = await r.json().catch(() => ({})), p = j.purchase || {};
    if (j.success && !p.refunded && !p.chargebacked) return res.status(200).json({ ok: true });
    return res.status(404).json({ ok: false, error: 'We could not find that key' });
  } catch (e) { return res.status(502).json({ ok: false, error: 'Could not check the key. Try again in a minute' }); }
};
