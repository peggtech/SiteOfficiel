const { sendJson, isAllowedOrigin, parseBody, normalizeText } = require('../lib/api-utils');
const { verifyAppointmentConfirmation } = require('../lib/appointment-flow');

async function notifyPeggTech() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('Resend appointment notification skipped: API key is not configured.');
    return false;
  }

  const recipient = process.env.APPOINTMENT_NOTIFICATION_EMAIL || 'contact@peggtech.com';
  const configuredSender = (process.env.RESEND_FROM_EMAIL || 'PeggTech <contact@peggtech.com>').trim();
  const senderWithoutName = configuredSender.match(/^<([^<>]+)>$/);
  const sender = senderWithoutName
    ? `PeggTech <${senderWithoutName[1].trim()}>`
    : /^[^\s<>]+@[^\s<>]+$/.test(configuredSender)
      ? `PeggTech <${configuredSender}>`
      : configuredSender;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: sender,
      to: [recipient],
      subject: 'Nouvelle demande de rendez-vous PeggTech',
      text: 'Une nouvelle demande de rendez-vous est en attente dans Supabase. Consultez la table peggtech_appointments pour voir les détails et confirmer le créneau.',
      html: '<h2>Nouvelle demande de rendez-vous</h2><p>Une nouvelle demande est en attente dans Supabase.</p><p>Consultez la table <code>peggtech_appointments</code> pour voir les détails et confirmer le créneau.</p>'
    }),
    signal: AbortSignal.timeout(12000)
  });

  if (!response.ok) {
    console.error('Resend appointment notification failed with status', response.status);
    return false;
  }
  return true;
}

module.exports = async function createAppointment(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Méthode non autorisée.' });
  if (!isAllowedOrigin(req)) return sendJson(res, 403, { error: 'Origine non autorisée.' });

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const groqApiKey = process.env.GROQ_API_KEY;
  if (!supabaseUrl || !serviceRoleKey || !groqApiKey) {
    return sendJson(res, 503, { error: 'L’enregistrement des demandes n’est pas encore configuré.' });
  }

  const body = parseBody(req);
  const full_name = normalizeText(body?.full_name, 160);
  const email = normalizeText(body?.email, 254).toLowerCase();
  const phone = normalizeText(body?.phone, 40);
  const preferredAt = new Date(body?.preferred_at);
  const timezone = normalizeText(body?.timezone, 80) || 'Africa/Brazzaville';
  const purpose = normalizeText(body?.purpose, 2000);
  const consent = body?.consent === true;

  if (full_name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !purpose || !consent) {
    return sendJson(res, 400, { error: 'Vérifie les coordonnées et coche le consentement avant l’envoi.' });
  }
  if (!Number.isFinite(preferredAt.getTime()) || preferredAt.getTime() <= Date.now() || preferredAt.getTime() > Date.now() + 366 * 24 * 60 * 60 * 1000) {
    return sendJson(res, 400, { error: 'Le créneau doit être dans le futur et dans les douze prochains mois.' });
  }
  try { new Intl.DateTimeFormat('fr-FR', { timeZone: timezone }); } catch {
    return sendJson(res, 400, { error: 'Fuseau horaire invalide.' });
  }

  const appointment = {
    full_name,
    email,
    phone: phone || null,
    preferred_at: preferredAt.toISOString(),
    timezone,
    purpose
  };
  if (!verifyAppointmentConfirmation(appointment, body?.confirmation)) {
    return sendJson(res, 400, { error: 'Le récapitulatif a expiré ou ne correspond plus. Recommencez les étapes de la demande.' });
  }

  let endpoint;
  try {
    endpoint = new URL('/rest/v1/peggtech_appointments', supabaseUrl);
  } catch {
    return sendJson(res, 500, { error: 'La connexion à la base de données est mal configurée.' });
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        full_name,
        email,
        phone: phone || null,
        preferred_at: preferredAt.toISOString(),
        timezone,
        message: purpose,
        consented_at: new Date().toISOString()
      }),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) {
      console.error('Supabase appointment insert failed with status', response.status);
      return sendJson(res, 502, { error: 'La demande n’a pas pu être enregistrée. Réessaie ou contacte PeggTech directement.' });
    }
    let notificationSent = false;
    try {
      notificationSent = await notifyPeggTech();
    } catch (error) {
      console.error('Resend appointment notification failed:', error?.name || 'UnknownError');
    }
    return sendJson(res, 201, { ok: true, status: 'pending', notificationSent });
  } catch (error) {
    console.error('Supabase appointment insert failed:', error?.name || 'UnknownError');
    return sendJson(res, 502, { error: 'La base de données est momentanément inaccessible.' });
  }
};
