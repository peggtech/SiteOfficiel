function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.end(JSON.stringify(payload));
}

function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;

  try {
    const originHost = new URL(origin).hostname.toLowerCase();
    const requestHost = String(req.headers.host || '').split(':')[0].toLowerCase();
    return originHost === requestHost
      || originHost === 'peggtech.com'
      || originHost.endsWith('.peggtech.com')
      || originHost === 'localhost'
      || originHost === '127.0.0.1';
  } catch {
    return false;
  }
}

function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return null; }
  }
  return null;
}

function normalizeText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.replace(/\\u0000/g, '').trim().slice(0, maxLength);
}

module.exports = { sendJson, isAllowedOrigin, parseBody, normalizeText };
