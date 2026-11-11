'use strict';

const { sendJson, isAllowedOrigin, parseBody, normalizeText } = require('../lib/api-utils');
const { renderContactAcknowledgement, renderContactNotification } = require('./email-templates');

function getSender() {
  const configured = (process.env.RESEND_FROM_EMAIL || 'PeggTech <contact@peggtech.com>').trim();
  const wrappedAddress = configured.match(/^<([^<>]+)>$/);
  if (wrappedAddress) return `PeggTech <${wrappedAddress[1].trim()}>`;
  if (/^[^\s<>]+@[^\s<>]+$/.test(configured)) return `PeggTech <${configured}>`;
  return configured;
}

async function sendEmail(apiKey, sender, recipients, email, replyTo) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: sender,
      to: recipients,
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject: email.subject,
      text: email.text,
      html: email.html
    }),
    signal: AbortSignal.timeout(12000)
  });

  if (!response.ok) {
    console.error('Resend contact email failed with status', response.status);
    throw new Error('L’envoi du courriel a échoué.');
  }
}

module.exports = async function submitContact(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Méthode non autorisée.' });
  if (!isAllowedOrigin(req)) return sendJson(res, 403, { error: 'Origine non autorisée.' });

  const body = parseBody(req);
  if (!body) return sendJson(res, 400, { error: 'Le formulaire est incomplet.' });
  if (normalizeText(body.website, 200)) return sendJson(res, 200, { ok: true });

  const name = normalizeText(body.name, 160);
  const email = normalizeText(body.email, 254).toLowerCase();
  const phone = normalizeText(body.phone, 60);
  const subject = normalizeText(body.subject, 200);
  const message = normalizeText(body.message, 6000);

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || subject.length < 2 || message.length < 10) {
    return sendJson(res, 400, { error: 'Vérifiez votre nom, votre adresse e-mail, l’objet et le contenu du message.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return sendJson(res, 503, { error: 'Le service d’envoi est temporairement indisponible. Écrivez à contact@peggtech.com.' });

  const notification = renderContactNotification({ name, email, subject, message, phone });
  const acknowledgement = renderContactAcknowledgement({ name, subject });
  const recipient = process.env.CONTACT_NOTIFICATION_EMAIL || 'contact@peggtech.com';

  try {
    await Promise.all([
      sendEmail(apiKey, getSender(), [recipient], notification, email),
      sendEmail(apiKey, getSender(), [email], acknowledgement, 'contact@peggtech.com')
    ]);
    return sendJson(res, 200, { ok: true, message: 'Votre message est envoyé.' });
  } catch {
    return sendJson(res, 502, { error: 'Nous n’avons pas pu confirmer l’envoi des deux courriels. Réessayez ou écrivez à contact@peggtech.com.' });
  }
};
