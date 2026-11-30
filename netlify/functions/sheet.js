// POST/GET /.netlify/functions/sheet — Kod.gs-in doGet/doPost əvəzi
const { route, routeGet } = require('./_lib');

exports.handler = async (event) => {
  const headers = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };
  try {
    if (event.httpMethod === 'GET') {
      const q = event.queryStringParameters || {};
      return { statusCode: 200, headers, body: JSON.stringify(await routeGet(q)) };
    }
    if (event.httpMethod === 'POST') {
      let o = {};
      try { o = JSON.parse(event.body || '{}'); } catch (e) { return { statusCode: 200, headers, body: JSON.stringify({ error: 'json' }) }; }
      return { statusCode: 200, headers, body: JSON.stringify(await route(o)) };
    }
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'method' }) };
  } catch (err) {
    return { statusCode: 200, headers, body: JSON.stringify({ error: String(err && err.message || err) }) };
  }
};
