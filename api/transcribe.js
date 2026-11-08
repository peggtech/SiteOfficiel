const { sendJson, isAllowedOrigin, parseBody } = require('../lib/api-utils');

module.exports = async function transcribe(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Méthode non autorisée.' });
  if (!isAllowedOrigin(req)) return sendJson(res, 403, { error: 'Origine non autorisée.' });

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return sendJson(res, 503, { error: 'La reconnaissance vocale n’est pas encore configurée.' });

  const body = parseBody(req);
  const encoded = typeof body?.audio === 'string' ? body.audio : '';
  if (!encoded || encoded.length > 2_500_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    return sendJson(res, 400, { error: 'Enregistrement audio invalide ou trop long (maximum 25 secondes).' });
  }

  const mimeType = typeof body.mimeType === 'string' ? body.mimeType.split(';')[0].toLowerCase() : '';
  const supportedTypes = new Set(['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/mpeg']);
  if (!supportedTypes.has(mimeType)) return sendJson(res, 415, { error: 'Format audio non pris en charge sur cet appareil.' });

  try {
    const bytes = Buffer.from(encoded, 'base64');
    const extension = mimeType === 'audio/mp4' ? 'mp4' : mimeType === 'audio/ogg' ? 'ogg' : mimeType === 'audio/wav' ? 'wav' : mimeType === 'audio/mpeg' ? 'mp3' : 'webm';
    const form = new FormData();
    form.append('file', new Blob([bytes], { type: mimeType }), `message.${extension}`);
    form.append('model', 'whisper-large-v3-turbo');
    form.append('language', 'fr');
    form.append('prompt', 'PeggTech, hébergement web, développement web, intelligence artificielle, Brazzaville, rendez-vous.');

    const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: AbortSignal.timeout(30000)
    });
    if (!response.ok) {
      console.error('Groq transcription failed with status', response.status);
      return sendJson(res, 502, { error: 'La transcription audio a échoué.' });
    }
    const result = await response.json();
    const transcript = typeof result.text === 'string' ? result.text.trim().slice(0, 3000) : '';
    if (!transcript) return sendJson(res, 422, { error: 'Aucune parole claire n’a été détectée. Réessaie ou écris ton message.' });
    return sendJson(res, 200, { transcript });
  } catch (error) {
    console.error('Groq transcription failed:', error?.name || 'UnknownError');
    return sendJson(res, 502, { error: 'Je n’arrive pas à transcrire cet enregistrement.' });
  }
};
