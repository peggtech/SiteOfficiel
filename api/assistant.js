const { sendJson, isAllowedOrigin, parseBody, normalizeText } = require('../lib/api-utils');

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'openai/gpt-oss-120b';

const systemPrompt = `Tu es l'assistant PeggTech, disponible sur le site de PeggTech, entreprise numérique basée à Brazzaville, en République du Congo.
Réponds en français, avec un ton chaleureux, clair et concis. Tu peux répondre aux questions générales, mais n'invente jamais les informations propres à PeggTech. Les services connus sont le développement web et mobile, l'intelligence artificielle, l'hébergement et la maintenance. Pour une information d'entreprise que tu ne connais pas, dis-le et propose contact@peggtech.com ou WhatsApp au +242 06 129 54 50.
Tu ne peux pas vérifier les disponibilités d'un calendrier. Tu peux préparer une demande de rendez-vous seulement lorsque la personne le demande et que tu as recueilli son nom complet, son adresse e-mail, une date et une heure futures, le fuseau horaire (utilise Africa/Brazzaville par défaut) et le motif. Avant d'appeler l'outil, résume ces détails et demande confirmation. La demande ne réserve pas le créneau : l'équipe PeggTech confirmera le rendez-vous.
Ne demande jamais de mot de passe, de clé API, de données bancaires ou de document d'identité. Ne prétends pas qu'une demande est enregistrée ou confirmée avant que le visiteur ait validé la fiche de confirmation.`;

const tools = [{
  type: 'function',
  function: {
    name: 'prepare_appointment_request',
    description: 'Prépare une fiche de demande de rendez-vous après que le visiteur a fourni ses coordonnées, un créneau souhaité et le motif. Le visiteur confirmera la fiche dans l’interface avant tout enregistrement.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        full_name: { type: 'string', description: 'Nom complet du visiteur' },
        email: { type: 'string', description: 'Adresse e-mail de contact' },
        phone: { type: 'string', description: 'Numéro de téléphone, si fourni' },
        preferred_at: { type: 'string', description: 'Date et heure futures en ISO 8601 avec décalage horaire' },
        timezone: { type: 'string', description: 'Fuseau horaire IANA, par défaut Africa/Brazzaville' },
        purpose: { type: 'string', description: 'Motif concis du rendez-vous' }
      },
      required: ['full_name', 'email', 'preferred_at', 'timezone', 'purpose']
    }
  }
}];

function validAppointmentDraft(args) {
  if (!args || typeof args !== 'object') return null;
  const full_name = normalizeText(args.full_name, 160);
  const email = normalizeText(args.email, 254).toLowerCase();
  const phone = normalizeText(args.phone, 40);
  const preferredAt = new Date(args.preferred_at);
  const timezone = normalizeText(args.timezone, 80) || 'Africa/Brazzaville';
  const purpose = normalizeText(args.purpose, 2000);
  if (full_name.length < 2 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return null;
  if (!Number.isFinite(preferredAt.getTime()) || preferredAt.getTime() <= Date.now()) return null;
  if (preferredAt.getTime() > Date.now() + 366 * 24 * 60 * 60 * 1000) return null;
  if (!purpose) return null;
  try { new Intl.DateTimeFormat('fr-FR', { timeZone: timezone }); } catch { return null; }
  return { full_name, email, phone: phone || null, preferred_at: preferredAt.toISOString(), timezone, purpose };
}

module.exports = async function assistant(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Méthode non autorisée.' });
  if (!isAllowedOrigin(req)) return sendJson(res, 403, { error: 'Origine non autorisée.' });

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return sendJson(res, 503, { error: 'L’assistant n’est pas encore configuré.' });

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
    return sendJson(res, 400, { error: 'Ajoute un message avant de continuer.' });
  }

  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        tools,
        tool_choice: 'auto',
        temperature: 0.35,
        max_tokens: 650
      })
    });

    if (!response.ok) {
      console.error('Groq assistant request failed with status', response.status);
      return sendJson(res, 502, { error: 'L’assistant est momentanément indisponible.' });
    }

    const result = await response.json();
    const message = result.choices?.[0]?.message;
    const toolCall = message?.tool_calls?.find(call => call.function?.name === 'prepare_appointment_request');
    if (toolCall) {
      let args;
      try { args = JSON.parse(toolCall.function.arguments || '{}'); } catch { args = null; }
      const appointmentDraft = validAppointmentDraft(args);
      if (appointmentDraft) {
        return sendJson(res, 200, {
          reply: 'Vérifie cette demande. Elle sera envoyée à PeggTech après ta confirmation et le créneau restera à confirmer par notre équipe.',
          appointmentDraft
        });
      }
      return sendJson(res, 200, {
        reply: 'Il me manque une information ou le créneau proposé n’est pas valide. Donne-moi ton nom, ton adresse e-mail, le motif ainsi qu’une date et une heure futures.'
      });
    }

    return sendJson(res, 200, { reply: normalizeText(message?.content, 5000) || 'Je n’ai pas réussi à formuler une réponse. Peux-tu reformuler ?' });
  } catch (error) {
    console.error('Groq assistant request failed:', error?.name || 'UnknownError');
    return sendJson(res, 502, { error: 'Je n’arrive pas à joindre l’assistant pour le moment.' });
  }
};
