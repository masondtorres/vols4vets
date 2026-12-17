const { createHmac } = require('node:crypto');

const home = 'https://www.vols4vets.com';
const pdf = home + '/downloads/vols4vets-quick-help.pdf?v=field-guide';
const origins = new Set([home, 'https://vols4vets.com']);
const hostnames = new Set(['www.vols4vets.com', 'vols4vets.com']);
const address = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9.-]{0,188}[A-Za-z0-9])?\.[A-Za-z]{2,63}$/;
const action = 'free_guide';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const { FREE_GUIDE_ENABLED, TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY, RESEND_API_KEY, FREE_GUIDE_FROM } = process.env;
  const enabled = FREE_GUIDE_ENABLED === 'true' && !!(TURNSTILE_SITE_KEY && TURNSTILE_SECRET_KEY && RESEND_API_KEY && FREE_GUIDE_FROM);
  if (req.method === 'GET') return res.status(200).json(enabled ? { enabled, siteKey: TURNSTILE_SITE_KEY } : { enabled: false });
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  }
  if (!enabled) return res.status(503).json({ error: 'unavailable' });
  if (!origins.has(req.headers.origin)) return res.status(403).json({ error: 'origin' });
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return res.status(415).json({ error: 'type' });
  if (!Number.isFinite(Number(req.headers['content-length'])) || Number(req.headers['content-length']) > 3200) {
    return res.status(413).json({ error: 'size' });
  }
  const { name, email, token } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.length > 100 || /[\u0000-\u001f\u007f]/.test(name) ||
      typeof email !== 'string' || email.length > 254 || !address.test(email.trim()) ||
      typeof token !== 'string' || !token || token.length > 2048) return res.status(400).json({ error: 'field' });

  try {
    const challenge = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: TURNSTILE_SECRET_KEY, response: token }),
      signal: AbortSignal.timeout(4500)
    });
    if (!challenge.ok) return res.status(503).json({ error: 'unavailable' });
    const verdict = await challenge.json();
    if (!verdict.success || !hostnames.has(verdict.hostname) || verdict.action !== action) {
      return res.status(403).json({ error: 'challenge' });
    }

    const recipient = email.trim();
    const key = createHmac('sha256', TURNSTILE_SECRET_KEY)
      .update(recipient.toLowerCase() + '|' + new Date().toISOString().slice(0, 10)).digest('hex');
    const send = (keyPrefix, message) => fetch('https://api.resend.com/emails', {
      method: 'POST', headers: {
        'Authorization': 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json',
        'Idempotency-Key': keyPrefix + '/' + key
      }, body: JSON.stringify({ from: FREE_GUIDE_FROM, ...message }), signal: AbortSignal.timeout(4500)
    });
    const sent = await send('vols4vets-guide', {
        to: [recipient], reply_to: 'vols4vets@gmail.com',
        subject: 'Your Vols4Vets quick-help guide',
        text: 'Hi ' + name.trim() + ',\n\nHere is the free guide you requested. It is attached, and you can also download it at ' + pdf +
              '\n\nYou can forward the guide to someone who needs it. You have not been signed up for a mailing list.\n\nVols4Vets',
        attachments: [{ filename: 'vols4vets-quick-help.pdf', path: pdf }]
    });
    if (!sent.ok || !(await sent.json()).id) return res.status(503).json({ error: 'unavailable' });
    try {
      const receipt = await send('vols4vets-guide-request', {
      to: ['vols4vets@gmail.com'], subject: 'Vols4Vets free resource request',
      text: 'Name: ' + name.trim() + '\nEmail: ' + recipient +
        '\n\nThis visitor requested the free PDF. No newsletter consent was collected.'
    });
    // Delivery was accepted first: do not claim the visitor copy failed if the internal record failed.
      if (!receipt.ok || !(await receipt.json()).id) console.warn('Free guide record unavailable');
    } catch {
      console.warn('Free guide record unavailable');
    }
    return res.status(200).json({ accepted: true });
  } catch {
    return res.status(503).json({ error: 'unavailable' });
  }
};
