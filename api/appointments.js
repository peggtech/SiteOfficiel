const { sendJson, isAllowedOrigin, parseBody, normalizeText } = require('../lib/api-utils');
const { verifyAppointmentConfirmation } = require('../lib/appointment-flow');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function formatAppointmentDate(value, timezone) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timezone
  }).format(new Date(value));
}

async function notifyPeggTech(appointment) {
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
  const appointmentDate = formatAppointmentDate(appointment.preferred_at, appointment.timezone);
  const phone = appointment.phone || 'Non renseigné';
  const text = [
    'Nouvelle demande de rendez-vous PeggTech',
    '',
    `Nom : ${appointment.full_name}`,
    `E-mail : ${appointment.email}`,
    `Téléphone : ${phone}`,
    `Créneau souhaité : ${appointmentDate}`,
    `Fuseau horaire : ${appointment.timezone}`,
    '',
    'Motif :',
    appointment.purpose,
    '',
    'Statut : en attente de confirmation par PeggTech.'
  ].join('\n');
  const html = `<!doctype html>
<html lang="fr">
  <body style="margin:0;padding:28px 12px;background:#f3f5f6;font-family:Arial,Helvetica,sans-serif;color:#25313a;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e4e8eb;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:28px 32px;background:#1d252b;border-bottom:4px solid #c85716;">
          <div style="font-size:12px;font-weight:700;letter-spacing:2px;color:#ff9a55;text-transform:uppercase;">PeggTech · Rendez-vous</div>
          <h1 style="margin:12px 0 0;font-size:24px;line-height:1.25;color:#ffffff;">Nouvelle demande à confirmer</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px 8px;">
          <p style="margin:0 0 20px;color:#64727c;font-size:15px;line-height:1.6;">Une demande de rendez-vous vient d’être enregistrée. Voici les informations communiquées :</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:separate;border-spacing:0 8px;">
            <tr><td style="width:155px;padding:12px 14px;background:#f5f7f8;border-radius:8px 0 0 8px;font-size:13px;font-weight:700;color:#64727c;">Nom complet</td><td style="padding:12px 14px;background:#f5f7f8;border-radius:0 8px 8px 0;font-size:14px;color:#25313a;">${escapeHtml(appointment.full_name)}</td></tr>
            <tr><td style="width:155px;padding:12px 14px;background:#f5f7f8;border-radius:8px 0 0 8px;font-size:13px;font-weight:700;color:#64727c;">E-mail</td><td style="padding:12px 14px;background:#f5f7f8;border-radius:0 8px 8px 0;font-size:14px;"><a href="mailto:${escapeHtml(appointment.email)}" style="color:#c85716;text-decoration:none;">${escapeHtml(appointment.email)}</a></td></tr>
            <tr><td style="width:155px;padding:12px 14px;background:#f5f7f8;border-radius:8px 0 0 8px;font-size:13px;font-weight:700;color:#64727c;">Téléphone</td><td style="padding:12px 14px;background:#f5f7f8;border-radius:0 8px 8px 0;font-size:14px;color:#25313a;">${escapeHtml(phone)}</td></tr>
            <tr><td style="width:155px;padding:12px 14px;background:#f5f7f8;border-radius:8px 0 0 8px;font-size:13px;font-weight:700;color:#64727c;">Créneau souhaité</td><td style="padding:12px 14px;background:#f5f7f8;border-radius:0 8px 8px 0;font-size:14px;color:#25313a;">${escapeHtml(appointmentDate)}</td></tr>
            <tr><td style="width:155px;padding:12px 14px;background:#f5f7f8;border-radius:8px 0 0 8px;font-size:13px;font-weight:700;color:#64727c;">Fuseau horaire</td><td style="padding:12px 14px;background:#f5f7f8;border-radius:0 8px 8px 0;font-size:14px;color:#25313a;">${escapeHtml(appointment.timezone)}</td></tr>
          </table>
          <div style="margin:18px 0 20px;padding:18px 20px;background:#fff8f3;border-left:4px solid #c85716;border-radius:8px;">
            <div style="margin-bottom:8px;font-size:12px;font-weight:700;letter-spacing:1px;color:#a64713;text-transform:uppercase;">Motif du rendez-vous</div>
            <div style="font-size:14px;line-height:1.65;color:#25313a;white-space:pre-wrap;">${escapeHtml(appointment.purpose)}</div>
          </div>
          <p style="margin:0 0 24px;font-size:13px;line-height:1.6;color:#64727c;">Cette demande est en attente : le créneau ne sera confirmé qu’après votre réponse.</p>
          <a href="mailto:${escapeHtml(appointment.email)}" style="display:inline-block;padding:13px 20px;background:#c85716;border-radius:8px;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">Répondre à la demande</a>
        </td>
      </tr>
      <tr><td style="padding:22px 32px 26px;color:#87929a;font-size:12px;line-height:1.5;">Notification automatique de PeggAI · PeggTech</td></tr>
    </table>
  </body>
</html>`;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: sender,
      to: [recipient],
      reply_to: appointment.email,
      subject: 'Nouvelle demande de rendez-vous PeggTech',
      text,
      html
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
      notificationSent = await notifyPeggTech(appointment);
    } catch (error) {
      console.error('Resend appointment notification failed:', error?.name || 'UnknownError');
    }
    return sendJson(res, 201, { ok: true, status: 'pending', notificationSent });
  } catch (error) {
    console.error('Supabase appointment insert failed:', error?.name || 'UnknownError');
    return sendJson(res, 502, { error: 'La base de données est momentanément inaccessible.' });
  }
};
