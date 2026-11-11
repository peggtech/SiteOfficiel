'use strict';

const { sendJson, isAllowedOrigin, parseBody, normalizeText } = require('../lib/api-utils');
const { renderNewsletterWelcome } = require('./email-templates');

function getSender() {
  const configured = (process.env.RESEND_FROM_EMAIL || 'PeggTech <contact@peggtech.com>').trim();
  const wrappedAddress = configured.match(/^<([^<>]+)>$/);
  if (wrappedAddress) return `PeggTech <${wrappedAddress[1].trim()}>`;
  if (/^[^\s<>]+@[^\s<>]+$/.test(configured)) return `PeggTech <${configured}>`;
  return configured;
}

module.exports = async function subscribeNewsletter(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Méthode non autorisée.' });
  if (!isAllowedOrigin(req)) return sendJson(res, 403, { error: 'Origine non autorisée.' });

  const body = parseBody(req);
  if (!body) return sendJson(res, 400, { error: 'Saisissez une adresse e-mail valide.' });
  if (normalizeText(body.website, 200)) return sendJson(res, 200, { ok: true });

  const email = normalizeText(body.email, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return sendJson(res, 400, { error: 'Saisissez une adresse e-mail valide.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!apiKey || !supabaseUrl || !serviceRoleKey) {
    return sendJson(res, 503, { error: 'La newsletter est temporairement indisponible. Réessayez plus tard.' });
  }

  try {
    const databaseResponse = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/peggtech_newsletter_subscribers?on_conflict=email`, {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify({ email, source: 'site-principal', consented_at: new Date().toISOString() }),
      signal: AbortSignal.timeout(10000)
    });
    if (!databaseResponse.ok) {
      console.error('Supabase newsletter signup failed with status', databaseResponse.status);
      return sendJson(res, 502, { error: 'Votre inscription n’a pas pu être enregistrée. Réessayez dans un instant.' });
    }

    const welcome = renderNewsletterWelcome();
    const mailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: getSender(), to: [email], subject: welcome.subject, text: welcome.text, html: welcome.html }),
      signal: AbortSignal.timeout(12000)
    });
    if (!mailResponse.ok) {
      console.error('Resend newsletter confirmation failed with status', mailResponse.status);
      return sendJson(res, 502, { error: 'Votre inscription est enregistrée, mais le courriel de confirmation n’a pas pu être envoyé. Réessayez plus tard.' });
    }

    return sendJson(res, 200, { ok: true, message: 'Inscription confirmée. Un courriel de bienvenue vient de vous être envoyé.' });
  } catch (error) {
    console.error('Newsletter signup failed:', error?.name || 'UnknownError');
    return sendJson(res, 502, { error: 'Votre inscription n’a pas pu être confirmée. Réessayez dans un instant.' });
  }
};
