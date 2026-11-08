const { sendJson, isAllowedOrigin, parseBody, normalizeText } = require('../lib/api-utils');
const { signFlow, verifyFlow, createAppointmentConfirmation } = require('../lib/appointment-flow');

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'openai/gpt-oss-120b';
const DEFAULT_TIMEZONE = 'Africa/Brazzaville';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const APPOINTMENT_STEPS = ['name', 'email', 'phone', 'timezone', 'dateTime', 'purpose'];

const systemPrompt = `Tu es PeggAI, l'assistant de PeggTech, entreprise numérique basée à Brazzaville, en République du Congo.
Réponds en français, chaleureusement, clairement et avec des réponses concises. Tu peux aider sur des sujets généraux, mais n'invente jamais les informations propres à PeggTech. Ses services connus sont le développement web et mobile, l'intelligence artificielle, l'hébergement et la maintenance. Pour une information d'entreprise inconnue, propose contact@peggtech.com ou WhatsApp au +242 06 129 54 50.
La prise de rendez-vous est gérée par un parcours séparé qui pose une seule question à la fois. Ne demande jamais plusieurs renseignements de rendez-vous dans une même réponse. Ne prétends jamais qu'une demande est enregistrée ou qu'un créneau est réservé.
Tu peux employer du Markdown simple (gras, italique et listes) pour rendre les réponses lisibles. Ne répète pas les caractères de balisage et n'entoure jamais le texte de blocs de code.
Ne demande jamais de mot de passe, de clé API, de données bancaires ou de document d'identité.`;

function isAppointmentIntent(text) {
  return /\b(rendez[ -]?vous|rdv|prendre un rendez|planifier (?:un )?(?:appel|échange|rendez)|réserver un créneau|rencontrer l'équipe|parler à l'équipe)\b/i.test(text);
}

function isTimezone(value) {
  try {
    new Intl.DateTimeFormat('fr-FR', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

function localDateTimeToIso(text, timezone) {
  const match = text.match(/^\s*(\d{1,2})[/-](\d{1,2})[/-](\d{4})\s*(?:à|a)?\s*(\d{1,2})[:h](\d{2})\s*$/i);
  if (!match) return null;
  const [, dayText, monthText, yearText, hourText, minuteText] = match;
  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const desiredUtc = Date.UTC(year, month - 1, day, hour, minute);
  const desired = new Date(desiredUtc);
  if (desired.getUTCFullYear() !== year || desired.getUTCMonth() !== month - 1 || desired.getUTCDate() !== day
    || hour > 23 || minute > 59 || !isTimezone(timezone)) return null;

  let timestamp = desiredUtc;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date(timestamp));
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    const representedUtc = Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day), Number(values.hour), Number(values.minute));
    timestamp += desiredUtc - representedUtc;
  }

  const checkParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date(timestamp));
  const check = Object.fromEntries(checkParts.map(part => [part.type, part.value]));
  if (Number(check.year) !== year || Number(check.month) !== month || Number(check.day) !== day
    || Number(check.hour) !== hour || Number(check.minute) !== minute) return null;
  if (timestamp <= Date.now() || timestamp > Date.now() + 366 * 24 * 60 * 60 * 1000) return null;
  return new Date(timestamp).toISOString();
}

function cleanFlow(candidate) {
  if (!candidate || candidate.active !== true || !APPOINTMENT_STEPS.includes(candidate.step)) return null;
  const raw = candidate.data && typeof candidate.data === 'object' ? candidate.data : {};
  const data = {
    full_name: normalizeText(raw.full_name, 160),
    email: normalizeText(raw.email, 254).toLowerCase(),
    phone: raw.phone === null ? null : normalizeText(raw.phone, 40),
    timezone: normalizeText(raw.timezone, 80),
    preferred_at: normalizeText(raw.preferred_at, 40),
    purpose: normalizeText(raw.purpose, 2000)
  };
  const flow = { active: true, step: candidate.step, data };
  return verifyFlow({ ...flow, token: candidate.token }) ? flow : null;
}

function flowReply(flow, reply) {
  return { reply, appointmentFlow: flow ? signFlow(flow) : null };
}

function startAppointmentFlow() {
  const flow = {
    active: true,
    step: 'name',
    data: { full_name: '', email: '', phone: null, timezone: '', preferred_at: '', purpose: '' }
  };
  return flowReply(flow, 'Bien sûr. Je vais vous poser une question à la fois. Vous pourrez écrire « annuler » à tout moment.\n\nQuel est votre nom complet ?');
}

function advanceAppointmentFlow(flow, answer) {
  if (/\b(annuler|annule|stop|abandonner)\b/i.test(answer)) {
    return {
      ...flowReply(null, 'D’accord, j’annule la préparation du rendez-vous. Aucune demande n’a été enregistrée. Que puis-je faire d’autre pour vous ?'),
      clearSensitiveHistory: true
    };
  }

  const data = { ...flow.data };
  switch (flow.step) {
    case 'name':
      data.full_name = normalizeText(answer, 160);
      if (data.full_name.length < 2 || EMAIL_PATTERN.test(data.full_name)) {
        return flowReply(flow, 'Je n’ai pas réussi à reconnaître votre nom complet. Pouvez-vous me le redonner ?');
      }
      return flowReply({ active: true, step: 'email', data }, 'Merci. Quelle adresse e-mail souhaitez-vous utiliser pour le suivi ?');
    case 'email':
      data.email = normalizeText(answer, 254).toLowerCase();
      if (!EMAIL_PATTERN.test(data.email)) {
        return flowReply(flow, 'Cette adresse e-mail ne semble pas valide. Pouvez-vous la vérifier et me la redonner ?');
      }
      return flowReply({ active: true, step: 'phone', data }, 'Quel numéro de téléphone pouvons-nous utiliser ? Vous pouvez répondre « passer » si vous préférez ne pas le donner.');
    case 'phone': {
      const skipPhone = /^(passer|non|aucun|aucune|je préfère ne pas(?: le donner)?|je prefere ne pas(?: le donner)?)$/i.test(answer.trim());
      const phone = normalizeText(answer, 40);
      if (!skipPhone && phone.replace(/\D/g, '').length < 7) {
        return flowReply(flow, 'Le numéro semble incomplet. Redonnez-le avec l’indicatif du pays, ou répondez « passer ».');
      }
      data.phone = skipPhone ? null : phone;
      return flowReply({ active: true, step: 'timezone', data }, 'Quel fuseau horaire faut-il utiliser ? Répondez « oui » pour Africa/Brazzaville, ou indiquez un fuseau comme Europe/Paris.');
    }
    case 'timezone': {
      const answerIsDefault = /^(oui|oui c'est bon|c'est bon|par défaut|par defaut|brazzaville|africa\/brazzaville)$/i.test(answer.trim());
      const timezone = answerIsDefault ? DEFAULT_TIMEZONE : normalizeText(answer, 80);
      if (!isTimezone(timezone)) {
        return flowReply(flow, 'Je ne reconnais pas ce fuseau horaire. Indiquez son nom, par exemple Africa/Brazzaville ou Europe/Paris, ou répondez « oui » pour garder le fuseau par défaut.');
      }
      data.timezone = timezone;
      return flowReply({ active: true, step: 'dateTime', data }, 'Quelle date et quelle heure souhaitez-vous ? Répondez au format JJ/MM/AAAA à HH:MM, dans le fuseau choisi.');
    }
    case 'dateTime': {
      const preferredAt = localDateTimeToIso(answer, data.timezone);
      if (!preferredAt) {
        return flowReply(flow, 'Je n’ai pas pu valider cette date. Indiquez une date future au format JJ/MM/AAAA à HH:MM, par exemple 24/12/2026 à 14:30.');
      }
      data.preferred_at = preferredAt;
      return flowReply({ active: true, step: 'purpose', data }, 'Dernière question : quel est le motif du rendez-vous ?');
    }
    case 'purpose': {
      data.purpose = normalizeText(answer, 2000);
      if (data.purpose.length < 4) return flowReply(flow, 'Pouvez-vous préciser brièvement le motif du rendez-vous ?');
      const appointmentDraft = {
        full_name: data.full_name,
        email: data.email,
        phone: data.phone,
        preferred_at: data.preferred_at,
        timezone: data.timezone,
        purpose: data.purpose
      };
      return {
        reply: 'Merci, toutes les informations sont réunies. Vérifiez le récapitulatif ci-dessous. La demande ne sera enregistrée que si vous cochez la case et confirmez son envoi ; le créneau restera à confirmer par PeggTech.',
        appointmentFlow: null,
        clearSensitiveHistory: true,
        appointmentDraft,
        appointmentConfirmation: createAppointmentConfirmation(appointmentDraft)
      };
    }
    default:
      return startAppointmentFlow();
  }
}

module.exports = async function assistant(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Méthode non autorisée.' });
  if (!isAllowedOrigin(req)) return sendJson(res, 403, { error: 'Origine non autorisée.' });

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return sendJson(res, 503, { error: 'PeggAI n’est pas encore configurée.' });

  const body = parseBody(req);
  if (!Array.isArray(body?.messages) || body.messages.length === 0 || body.messages.length > 24) {
    return sendJson(res, 400, { error: 'Conversation invalide.' });
  }

  const messages = body.messages.slice(-16).map(message => {
    if (!message || !['user', 'assistant'].includes(message.role)) return null;
    const content = normalizeText(message.content, 4000);
    return content ? { role: message.role, content } : null;
  }).filter(Boolean);
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return sendJson(res, 400, { error: 'Ajoutez un message avant de continuer.' });
  }

  const lastMessage = messages[messages.length - 1].content;
  const appointmentFlow = cleanFlow(body.appointmentFlow);
  if (body.appointmentFlow?.active === true && !appointmentFlow) {
    return sendJson(res, 200, { ...startAppointmentFlow(), clearSensitiveHistory: true });
  }
  if (appointmentFlow) return sendJson(res, 200, advanceAppointmentFlow(appointmentFlow, lastMessage));
  if (isAppointmentIntent(lastMessage)) return sendJson(res, 200, startAppointmentFlow());

  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        temperature: 0.35,
        max_tokens: 650
      })
    });

    if (!response.ok) {
      console.error('PeggAI request failed with status', response.status);
      return sendJson(res, 502, { error: 'PeggAI est momentanément indisponible.' });
    }

    const result = await response.json();
    const message = result.choices?.[0]?.message;
    return sendJson(res, 200, { reply: normalizeText(message?.content, 5000) || 'Je n’ai pas réussi à formuler une réponse. Pouvez-vous reformuler ?' });
  } catch (error) {
    console.error('PeggAI request failed:', error?.name || 'UnknownError');
    return sendJson(res, 502, { error: 'Je n’arrive pas à joindre PeggAI pour le moment.' });
  }
};
