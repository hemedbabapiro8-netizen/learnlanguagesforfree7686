// POST /.netlify/functions/check-password  { password }
// Netlify → Site configuration → Environment variables → SITE_PASSWORD = şifrəniz
const crypto = require('crypto');

exports.handler = async (event) => {
  const headers = { 'Content-Type': 'application/json' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: JSON.stringify({ ok: false, error: 'method' }) };
  const want = process.env.SITE_PASSWORD;
  if (!want) return { statusCode: 500, headers, body: JSON.stringify({ ok: false, error: 'no_password_set' }) };
  let body = event.body;
  try { body = JSON.parse(body || '{}'); } catch (e) { body = {}; }
  const got = String((body && body.password) || '');
  const a = Buffer.from(got), b = Buffer.from(want);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  return { statusCode: ok ? 200 : 401, headers, body: JSON.stringify({ ok }) };
};
