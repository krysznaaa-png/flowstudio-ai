'use strict';

const nonempty = value => typeof value === 'string' && !!value.trim();
const boundedText = (value, limit) => nonempty(value) && value.length <= limit;

function validAiInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
    JSON.stringify(input).length > 18000 ||
    !Array.isArray(input.steps) || input.steps.length < 1 || input.steps.length > 12) return false;
  if (!Array.isArray(input.existingPriorities) || input.existingPriorities.length > 3 ||
    !input.existingPriorities.every(title => boundedText(title, 120))) return false;
  if (Object.hasOwn(input, 'profile') &&
    (!input.profile || typeof input.profile !== 'object' || Array.isArray(input.profile))) return false;

  const ids = new Set();
  for (const step of input.steps) {
    if (!step || !nonempty(step.id) || !/^[a-zA-Z0-9_-]{1,160}$/.test(step.id) ||
      ids.has(step.id) || !boundedText(step.name, 120)) return false;
    ids.add(step.id);
  }
  if (!Array.isArray(input.tools) || input.tools.length < 1 || input.tools.length > 12 ||
    !input.tools.every(tool => boundedText(tool, 100))) return false;
  if (!['process', 'problems', 'goal', 'context'].every(key => typeof input[key] === 'string')) return false;
  const { followUp } = input;
  return !!followUp && typeof followUp.completed === 'boolean' &&
    Array.isArray(followUp.questions) && Array.isArray(followUp.answers);
}

function createAiGuard(validInput, { requiresOpenAi = true } = {}) {
  const attempts = new Map();
  const windowMs = 15 * 60 * 1000;

  function allowAttempt(req, now = Date.now()) {
    const ip = String(req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
      .trim().replace(/[\x00-\x1f\x7f]/g, ' ').slice(0, 100);
    if (attempts.size > 2000) {
      for (const [key, entry] of attempts) {
        if (entry.until <= now) attempts.delete(key);
      }
      if (attempts.size >= 2500 && !attempts.has(ip)) return false;
    }
    const entry = attempts.get(ip);
    if (entry?.until > now) {
      if (entry.count >= 5) return false;
      entry.count++;
    } else {
      attempts.set(ip, { count: 1, until: now + windowMs });
    }
    return true;
  }

  return function readAiInput(req, res) {
    function reject(code, message) {
      res.status(code).json({ message });
      return null;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return reject(405, 'Wymagana metoda POST.');
    }

    let origin;
    const originError = 'Wymagana ta sama witryna.';
    try { origin = new URL(String(req.headers.origin || '')); }
    catch { return reject(403, originError); }
    if (origin.protocol !== 'https:' || origin.host.toLowerCase() !== String(req.headers.host || '').toLowerCase() ||
      origin.pathname !== '/' || origin.search || origin.hash ||
      req.headers['x-flowstudio-request'] !== '1') return reject(403, originError);
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
      return reject(415, 'Wymagany JSON.');
    }

    const maxBytes = 25000;
    let body = req.body;
    if (Number(req.headers['content-length'] || 0) > maxBytes ||
      Buffer.byteLength(typeof body === 'string' ? body : JSON.stringify(body ?? null)) > maxBytes) {
      return reject(413, 'Za dużo danych.');
    }
    if (typeof body === 'string') {
      try { body = JSON.parse(body); }
      catch { return reject(400, 'Nieprawidłowy JSON.'); }
    }
    if (!body || body.consent !== true || !validInput(body.input)) {
      return reject(400, 'Potwierdź zgodę i sprawdź opis procesu.');
    }
    if (requiresOpenAi && !process.env.OPENAI_API_KEY) return reject(503, 'Nie skonfigurowano OpenAI.');
    if (!allowAttempt(req)) return reject(429, 'Za dużo prób. Spróbuj ponownie za kwadrans.');
    return body.input;
  };
}

module.exports = { createAiGuard, validAiInput, nonempty, boundedText };
