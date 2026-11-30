// English For Free — Netlify Functions backend (Kod.gs-in Node.js versiyası)
// Məlumat Netlify Blob-da saxlanılır (Google Cədvəl əvəzinə).
// Dəyişənlər Netlify → Site configuration → Environment variables bölməsində:
//   PANEL_PASSWORD  — müəllim panelinin şifrəsi
//   APP_KEY         — istəyə görə sabit açar; boş qalsa avtomatik yaradılır

const { getStore } = require('@netlify/blobs');

const SH = { users: 'users', fb: 'fb', prog: 'prog', cfg: 'cfg', gone: 'gone' };
const U_COLS = ['tel','ad','soyad','yas','rol','sayt','qeyd','son','blok','ab','elaqe','prem','tg','nm','tel2','dv','dvl'];
const F_COLS = ['id','at','tel','ad','soyad','rol','x','st','rep','rat','hid'];

function store() { return getStore('eff-data'); }
async function read_(name, def) {
  try { const v = await store().get(name, { type: 'json' }); return v == null ? def : v; }
  catch (e) { return def; }
}
async function write_(name, val) { await store().setJSON(name, val); }

function truthy_(v) { return v === true || v === 'TRUE' || v === 'true' || v === 1 || v === '1'; }
function normTel_(t) { let d = String(t || '').replace(/\D/g, ''); if (d.length > 9 && d.indexOf('994') === 0) d = d.slice(3); if (d.length === 10 && d[0] === '0') d = d.slice(1); return d; }

// ---------- açar / şifrə ----------
async function key_() {
  let K = process.env.APP_KEY;
  if (!K) { K = process.env.APP_KEY = Math.random().toString(36).slice(2) + Date.now().toString(36); }
  return K;
}
async function checkKey_(k) { return String(k || '') === await key_(); }

const fails = {}; // sadə yaddaş: { count, until }
function login_(p) {
  const pass = process.env.PANEL_PASSWORD;
  if (!pass || pass === 'BURAYA_SIFRENI_YAZ') return { error: 'nopass' };
  const f = fails.__t || { count: 0, until: 0 };
  if (Date.now() < f.until) return { error: 'wait' };
  if (String(p || '') !== pass) {
    f.count++;
    if (f.count >= 5) { f.until = Date.now() + 15 * 60 * 1000; f.count = 0; }
    fails.__t = f;
    return { error: 'pass' };
  }
  delete fails.__t;
  return { ok: true, key: process.env.APP_KEY || '' };
}

// ---------- istifadəçilər ----------
async function users_() {
  const rows = await read_(SH.users, []);
  return rows.filter(r => r.tel !== '' && r.tel != null).map(r => ({
    ...r,
    tel: normTel_(r.tel),
    blok: truthy_(r.blok),
    prem: truthy_(r.prem),
    dvl: Array.isArray(r.dvl) ? r.dvl : []
  }));
}
async function userRow_(tel) {
  tel = normTel_(tel); if (!tel) return null;
  const rows = await read_(SH.users, []);
  const i = rows.findIndex(r => normTel_(r.tel) === tel);
  return i >= 0 ? { rows, i, obj: rows[i] } : { rows, i: -1, obj: null };
}
async function writeUser_(rows, i, obj) {
  if (i >= 0) rows[i] = obj; else rows.push(obj);
  await write_(SH.users, rows);
}
async function uSet_(tel, patch) {
  const u = await userRow_(tel);
  if (!u.obj) return { error: 'tel' };
  Object.assign(u.obj, patch);
  await writeUser_(u.rows, u.i, u.obj);
  return { ok: true };
}
async function ping_(o) {
  const tel = normTel_(o.tel);
  if (!tel) return { ok: true };
  const gone = await read_(SH.gone, []);
  if (gone.some(g => normTel_(g.tel) === tel)) return { ok: true, gone: true };
  const u = await userRow_(tel), now = Date.now();
  const obj = u.obj || { tel: tel, qeyd: o.qeyd || now };
  ['ad','soyad','yas','rol','sayt'].forEach(k => { if (o[k] !== undefined && o[k] !== '') obj[k] = o[k]; });
  obj.tel = tel; obj.son = now;
  let dvl = []; try { dvl = Array.isArray(obj.dvl) ? obj.dvl : JSON.parse(obj.dvl || '[]'); } catch (x) {}
  if (o.dev) {
    const d = dvl.find(x => x.id === o.dev);
    if (d) { d.l = now; d.n = o.dn || d.n; } else dvl.push({ id: o.dev, n: o.dn || '', f: now, l: now });
    dvl = dvl.slice(-20); obj.dvl = dvl; obj.dv = dvl.length;
  }
  await writeUser_(u.rows, u.i, obj);
  return { ok: true, blok: truthy_(obj.blok), tg: obj.tg || '' };
}
async function uDel_(tel) {
  tel = normTel_(tel);
  const u = await userRow_(tel);
  if (u.i >= 0) { u.rows.splice(u.i, 1); await write_(SH.users, u.rows); }
  const gone = await read_(SH.gone, []);
  gone.push({ tel: tel, at: Date.now() });
  await write_(SH.gone, gone);
  const prog = await read_(SH.prog, []);
  await write_(SH.prog, prog.filter(p => normTel_(p.tel) !== tel));
  return { ok: true };
}

// ---------- rəylər ----------
async function fbAdd_(o) {
  const rows = await read_(SH.fb, []);
  rows.push({
    id: Math.random().toString(36).slice(2, 10),
    at: o.at || Date.now(),
    tel: normTel_(o.tel), ad: o.ad || '', soyad: o.soyad || '', rol: o.rol || '',
    x: String(o.x || '').slice(0, 5000), st: 'Yeni', rep: '', rat: '', hid: false
  });
  await write_(SH.fb, rows);
  return { ok: true };
}
async function fbAll_() {
  const rows = await read_(SH.fb, []);
  return rows.filter(r => r.id).map(r => ({ ...r, hid: truthy_(r.hid), tel: normTel_(r.tel) }));
}
async function fbMine_(tel) {
  tel = normTel_(tel); if (!tel) return [];
  return (await fbAll_()).filter(f => f.tel === tel && !f.hid)
    .map(f => ({ id: f.id, at: f.at, x: f.x, rep: f.rep, rat: f.rat }));
}
async function fbFind_(id) {
  const rows = await read_(SH.fb, []);
  const i = rows.findIndex(r => String(r.id) === String(id));
  return i >= 0 ? { rows, i, f: rows[i] } : null;
}
async function fbHide_(tel, id) {
  const x = await fbFind_(id);
  if (x && normTel_(x.f.tel) === normTel_(tel)) { x.f.hid = true; await write_(SH.fb, x.rows); }
  return { ok: true };
}
async function fbSet_(o) {
  const x = await fbFind_(o.id); if (!x) return { error: 'id' };
  if (o.del) { x.rows.splice(x.i, 1); await write_(SH.fb, x.rows); return { ok: true }; }
  if ('rep' in o) { x.f.rep = o.rep || ''; x.f.st = o.rep ? 'Cavablandı' : 'Oxundu'; x.f.rat = o.rep ? Date.now() : ''; }
  else if (o.st) x.f.st = o.st;
  await write_(SH.fb, x.rows);
  return { ok: true };
}

// ---------- irəliləyiş ----------
async function pGet_(tel) {
  tel = normTel_(tel); const d = {}; if (!tel) return d;
  const rows = await read_(SH.prog, []);
  rows.forEach(r => { if (normTel_(r.tel) === tel) d[r.k] = { v: r.v || '', t: +r.t || 0 }; });
  return d;
}
async function pSet_(tel, d) {
  tel = normTel_(tel); const t = {}; if (!tel || !d) return t;
  const rows = await read_(SH.prog, []);
  const now = Date.now();
  for (const k of Object.keys(d)) {
    const v = d[k] && typeof d[k].v === 'string' ? d[k].v : null; if (v === null) continue;
    const i = rows.findIndex(r => normTel_(r.tel) === tel && r.k === k);
    const rec = { tel: tel, k: k, t: now, v: v };
    if (i >= 0) rows[i] = rec; else rows.push(rec);
    t[k] = now;
  }
  await write_(SH.prog, rows);
  return t;
}

// ---------- config ----------
async function cfgAll_() { return await read_(SH.cfg, {}); }
async function cfgSet_(g, state) {
  if (!g) throw new Error('g');
  const st = await read_(SH.cfg, {});
  st[g] = state === undefined ? null : state;
  await write_(SH.cfg, st);
}

// ---------- router (doGet/doPost əvəzi) ----------
async function route(o) {
  const A = o.a;
  // açıq (şagird) sorğuları
  if (A === 'ping')   return await ping_(o);
  if (A === 'tlogin') return login_(o.p);
  if (A === 'fb')     return await fbAdd_(o);
  if (A === 'fbmine') return { ok: true, rows: await fbMine_(o.tel) };
  if (A === 'fbhide') return await fbHide_(o.tel, o.id);
  if (A === 'pget')   return { ok: true, d: await pGet_(o.tel) };
  if (A === 'pset')   return { ok: true, t: await pSet_(o.tel, o.d) };
  // müəllim sorğuları
  if (!await checkKey_(o.key)) return { error: 'key' };
  if (A === 'cfg')     { await cfgSet_(o.g, o.state); return { ok: true }; }
  if (A === 'block')   return await uSet_(o.tel, { blok: !!o.v, ab: '' });
  if (A === 'premium') return await uSet_(o.tel, { prem: !!o.v });
  if (A === 'tag')     return await uSet_(o.tel, { tg: o.v || '' });
  if (A === 'ren')     return await uSet_(o.tel, { nm: o.v || '', tel2: o.t2 || '' });
  if (A === 'elaqe') {
    const u = await userRow_(o.tel); const wasBlok = u.obj && truthy_(u.obj.blok);
    const t = o.v ? Date.now() : '';
    const r = await uSet_(o.tel, o.v ? { elaqe: t, blok: false, ab: '' } : { elaqe: '' });
    if (!r.ok) return r;
    return { ok: true, t: t, unb: !!(o.v && wasBlok) };
  }
  if (A === 'udel')  return await uDel_(o.tel);
  if (A === 'fbset') return await fbSet_(o);
  return { error: 'a' };
}

async function routeGet(q) {
  switch (q.a) {
    case 'cfg':   return { ok: true, state: await cfgAll_() };
    case 'users': if (!await checkKey_(q.key)) return { error: 'key' }; return { ok: true, rows: await users_() };
    case 'fbs':   if (!await checkKey_(q.key)) return { error: 'key' }; return { ok: true, rows: await fbAll_() };
    case 'plist': if (!await checkKey_(q.key)) return { error: 'key' }; return { ok: true, tels: [] };
    default:      return { ok: true, app: 'English For Free' };
  }
}

module.exports = { route, routeGet, key_ };
