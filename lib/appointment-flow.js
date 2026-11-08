const crypto = require('node:crypto');

function tokenFor(payload) {
  const secret = process.env.GROQ_API_KEY;
  if (!secret) throw new Error('The appointment flow signing key is not configured.');
  return crypto.createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex');
}

function safeEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string'
    || !/^[a-f0-9]{64}$/i.test(left) || !/^[a-f0-9]{64}$/i.test(right)) return false;
  return crypto.timingSafeEqual(Buffer.from(left, 'hex'), Buffer.from(right, 'hex'));
}

function flowPayload(flow) {
  const data = flow.data;
  return [
    'peggai-appointment-flow-v1', flow.step,
    data.full_name, data.email, data.phone, data.timezone, data.preferred_at, data.purpose
  ];
}

function signFlow(flow) {
  return { ...flow, token: tokenFor(flowPayload(flow)) };
}

function verifyFlow(flow) {
  if (!flow || typeof flow.token !== 'string') return false;
  return safeEqual(flow.token, tokenFor(flowPayload(flow)));
}

function confirmationPayload(draft, expiresAt) {
  return [
    'peggai-appointment-confirmation-v1',
    draft.full_name, draft.email, draft.phone || null,
    draft.preferred_at, draft.timezone, draft.purpose, expiresAt
  ];
}

function createAppointmentConfirmation(draft) {
  const expiresAt = Date.now() + 2 * 60 * 60 * 1000;
  return { token: tokenFor(confirmationPayload(draft, expiresAt)), expiresAt };
}

function verifyAppointmentConfirmation(draft, confirmation) {
  if (!confirmation || typeof confirmation.token !== 'string' || !Number.isSafeInteger(confirmation.expiresAt)) return false;
  if (confirmation.expiresAt <= Date.now() || confirmation.expiresAt > Date.now() + 2 * 60 * 60 * 1000) return false;
  return safeEqual(confirmation.token, tokenFor(confirmationPayload(draft, confirmation.expiresAt)));
}

module.exports = { signFlow, verifyFlow, createAppointmentConfirmation, verifyAppointmentConfirmation };
