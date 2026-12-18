/* Soldier Charts: charts semanais, recordes, certificados, Year End e colagens a partir do Last.fm.
   Os dados ficam só neste aparelho (IndexedDB + localStorage). */
(() => {
'use strict';

const SEP = '\u0001';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('pt-BR');
const fmt = n => nf.format(n);
const low = s => String(s || '').trim().toLowerCase();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DEMO = new URLSearchParams(location.search).has('demo');
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const TYPE_NAME = { t: 'música', l: 'álbum', a: 'artista' };

/* ---------- ajustes e regras (localStorage) ---------- */
const NS = DEMO ? 'mc-demo:' : 'mc:';
const LS = {
  get(k, d) { try { const v = localStorage.getItem(NS + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } }
};
const DEF = { user: 'paineraser', weekStart: 5, size: 40, autoClean: true, cert: { t: [100, 200, 1000], l: [500, 1000, 5000] } };
const settings = { ...DEF, ...LS.get('settings', {}) };
settings.cert = { ...DEF.cert, ...(settings.cert || {}) };
const rules = { artist: {}, track: {}, album: {}, ...LS.get('rules', {}) };
const saveSettings = () => LS.set('settings', settings);
const saveRules = (fromCloud) => { LS.set('rules', rules); if (!fromCloud && !DEMO) { cloud.at = Date.now(); LS.set('rulesAt', cloud.at); cloudPushSoon(); } };

/* ---------- regras na nuvem (rules.json no GitHub) ---------- */
const REPO = 'marcotuliodequeiroz/meus-charts', RFILE = 'rules.json';
const GH = `https://api.github.com/repos/${REPO}`;
const cloud = { token: LS.get('ghToken', ''), sha: LS.get('ghSha', null), at: LS.get('rulesAt', 0), pulled: LS.get('ghPulled', 0), pushed: LS.get('ghPushed', 0), err: '', busy: false, timer: 0 };
const b64enc = str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
const b64dec = c => new TextDecoder().decode(Uint8Array.from(atob(c.replace(/\s/g, '')), ch => ch.charCodeAt(0)));
const ghHead = () => ({ Accept: 'application/vnd.github+json', ...(cloud.token ? { Authorization: 'Bearer ' + cloud.token } : {}) });
const cloudJson = () => JSON.stringify({ app: 'soldier-charts', version: 1, updatedAt: cloud.at, autoClean: settings.autoClean, rules }, null, 1);
async function cloudGet() {
  const r = await fetch(`${GH}/contents/${RFILE}?ref=main&t=${Date.now()}`, { headers: ghHead(), cache: 'no-store' });
  if (r.status === 404) return null;
  if (r.status === 401) throw new Error('auth');
  if (!r.ok) throw new Error('http ' + r.status);
  const j = await r.json();
  return { sha: j.sha, data: JSON.parse(b64dec(j.content || '')) };
}
async function cloudPull(quiet) {
  if (DEMO) return false;
  try {
    const got = await cloudGet();
    cloud.pulled = Date.now(); LS.set('ghPulled', cloud.pulled); cloud.err = '';
    if (!got) { if (cloud.token && countRules()) cloudPushSoon(0); return false; }
    cloud.sha = got.sha; LS.set('ghSha', got.sha);
    const d = got.data, rAt = +d.updatedAt || 0;
    if (rAt > cloud.at) {
      for (const kind of ['artist', 'track', 'album']) rules[kind] = { ...(d.rules?.[kind] || {}) };
      if (typeof d.autoClean === 'boolean') { settings.autoClean = d.autoClean; saveSettings(); }
      cloud.at = rAt; LS.set('rulesAt', rAt); saveRules(true);
      rebuild(); render(); if (!sheet.hidden) renderSheet();
      if (!quiet) toast('Regras atualizadas pelo GitHub.');
      return true;
    }
    if (rAt < cloud.at && cloud.token) cloudPushSoon(0);
    return false;
  } catch (e) {
    cloud.err = e.message === 'auth' ? 'A chave do GitHub não vale mais. Cole uma nova.' : 'Sem conexão com o GitHub agora.';
    return false;
  }
}
function cloudPushSoon(ms = 1500) { if (!cloud.token || DEMO) return; clearTimeout(cloud.timer); cloud.timer = setTimeout(cloudPush, ms); }
async function cloudPush(retry) {
  if (!cloud.token) return;
  if (cloud.busy) { cloudPushSoon(); return; }
  cloud.busy = true;
  try {
    const body = { message: 'Regras atualizadas pelo Soldier Charts', content: b64enc(cloudJson()), branch: 'main' };
    if (cloud.sha) body.sha = cloud.sha;
    const r = await fetch(`${GH}/contents/${RFILE}`, { method: 'PUT', headers: { ...ghHead(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if ((r.status === 409 || r.status === 422) && !retry) {
      const got = await cloudGet().catch(() => null); cloud.sha = got?.sha || null; cloud.busy = false; return cloudPush(true);
    }
    if (r.status === 401 || r.status === 403) throw new Error('auth');
    if (!r.ok) throw new Error('http ' + r.status);
    const j = await r.json();
    cloud.sha = j.content?.sha || null; LS.set('ghSha', cloud.sha);
    cloud.pushed = Date.now(); LS.set('ghPushed', cloud.pushed); cloud.err = '';
  } catch (e) {
    cloud.err = e.message === 'auth' ? 'O GitHub recusou a chave. Confira se ela pode editar o repositório meus-charts.' : 'Não deu para enviar as regras. Tento de novo na próxima mudança.';
    toast(cloud.err, true);
  } finally { cloud.busy = false; if (!sheet.hidden && st.sheet === 'regras') renderSheet(); }
}
async function cloudConnect(tok) {
  tok = (tok || '').trim(); if (!tok) { toast('Cole a chave primeiro.', true); return; }
  try {
    const r = await fetch(GH, { headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + tok }, cache: 'no-store' });
    if (!r.ok) throw new Error();
    const j = await r.json();
    if (!j.permissions?.push) { toast('Essa chave só lê. Ela precisa de Contents: Read and write.', true); return; }
  } catch { toast('O GitHub não aceitou essa chave.', true); return; }
  cloud.token = tok; LS.set('ghToken', tok); cloud.err = '';
  await cloudPull(true);
  await cloudPush();
  renderSheet(); toast('Conectado. As regras deste aparelho agora vão para o GitHub.');
}
function cloudCard() {
  const ago = t => t ? when(Math.floor(t / 1000)) : 'nunca';
  const err = cloud.err ? `<p class="note" style="color:var(--down)">${esc(cloud.err)}</p>` : '';
  if (cloud.token) return `<section class="card"><h2>GitHub<small>conectado</small></h2><p class="note">Cada regra criada ou apagada aqui vai sozinha para o GitHub. O iPhone recebe quando você abre o app.</p><p class="note">Último envio: ${esc(ago(cloud.pushed))}</p>${err}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="ghost" type="button" data-act="ghpush">Enviar agora</button><button class="ghost danger" type="button" data-act="ghoff">Desconectar</button></div></section>`;
  return `<section class="card"><h2>GitHub</h2><p class="note">Este aparelho recebe as regras do GitHub sozinho, toda vez que você abre o app. Última busca: ${esc(ago(cloud.pulled))}.</p>${err}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="ghost" type="button" data-act="ghpull">Buscar agora</button></div>
    <p class="note" style="margin-top:14px">Para criar regras neste aparelho e mandar para o GitHub, cole a sua chave:</p>
    <label class="field"><span>Chave do GitHub</span><input id="ghTok" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="github_pat_..."></label>
    <button class="primary" type="button" data-act="ghon">Conectar</button></section>`;
}
const st = { tab: 'charts', ctype: 't', week: null, rtype: 't', ctype2: 't', ytype: 't', year: null, recAll: false, certAll: false, col: { period: '30', kind: 'l', grid: 9, fmt: 'story', names: true, plays: false }, ...LS.get('ui', {}) };
if (![6, 9, 25, 50].includes(st.col.grid)) st.col.grid = st.col.grid === 5 ? 25 : 9;
const saveUi = () => { const { tab, ctype, cper, rtype, ctype2, ytype, year, col } = st; LS.set('ui', { tab, ctype, cper, rtype, ctype2, ytype, year, col }); };

/* ---------- banco local (IndexedDB) ---------- */
let RAW = [], ART = {}, MB = {}, COV = {}, INFO = {}, CUST = {};
let idbP = null;
function idb() {
  if (!idbP) idbP = new Promise(res => {
    try {
      const r = indexedDB.open('meuscharts', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('chunks', { autoIncrement: true }); r.result.createObjectStore('meta'); };
      r.onsuccess = () => res(r.result);
      r.onerror = () => res(null);
    } catch { res(null); }
  });
  return idbP;
}
async function txn(store, mode, fn) {
  const d = await idb();
  if (!d) return undefined;
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode);
    const r = fn(t.objectStore(store));
    t.oncomplete = () => res(r && r.result);
    t.onerror = t.onabort = () => rej(t.error);
  });
}
async function loadStore() {
  const chunks = await txn('chunks', 'readonly', s => s.getAll()) || [];
  RAW = chunks.flat();
  MB = await txn('meta', 'readonly', s => s.get('mb')) || {};
  COV = await txn('meta', 'readonly', s => s.get('cov')) || {};
  INFO = await txn('meta', 'readonly', s => s.get('info')) || {};
  CUST = await txn('meta', 'readonly', s => s.get('cust')) || {};
}
async function saveStore() {
  await txn('chunks', 'readwrite', s => { s.clear(); for (let i = 0; i < RAW.length; i += 5000) s.add(RAW.slice(i, i + 5000)); });
  await txn('meta', 'readwrite', s => { s.put(MB, 'mb'); s.put(COV, 'cov'); s.put(INFO, 'info'); });
}
const saveCust = () => DEMO ? Promise.resolve() : txn('meta', 'readwrite', s => s.put(CUST, 'cust')).catch(() => toast('Não deu para guardar a capa neste aparelho.', true));
let covT = 0;
const saveCov = () => { if (DEMO) return; clearTimeout(covT); covT = setTimeout(() => txn('meta', 'readwrite', s => s.put(COV, 'cov')).catch(() => {}), 1500); };

/* ---------- limpeza automática ---------- */
const TAG = String.raw`(?:\d{4}\s+)?(?:digital(?:ly)?\s+)?re-?master(?:ed)?(?:\s+(?:in\s+)?\d{4})?(?:\s+(?:version|edition|mix))?|r[aá]dio\s+(?:edit|version|mix)|single\s+(?:edit|version|mix)|album\s+(?:edit|version|mix)|original\s+(?:mix|version)|main\s+version|explicit(?:\s+version)?|clean(?:\s+version)?|edit|mono(?:\s+version)?|stereo(?:\s+version)?`;
const ATAG = TAG + String.raw`|(?:super\s+)?deluxe(?:\s+(?:edition|version))?|expanded(?:\s+edition)?|special\s+edition|bonus\s+tracks?(?:\s+version)?|\d+(?:th|st|nd|rd)\s+anniversary(?:\s+edition)?`;
const mkClean = tag => [new RegExp(String.raw`\s*[\(\[]\s*(?:${tag})\s*[\)\]]`, 'gi'), new RegExp(String.raw`\s+[-–—]\s+(?:${tag})\s*$`, 'i')];
const CT = mkClean(TAG), CA = mkClean(ATAG);
function clean(s, R) {
  let o = s;
  for (let k = 0; k < 3; k++) { const n = o.replace(R[0], '').replace(R[1], '').trim(); if (n === o) break; o = n; }
  return o || s;
}

/* ---------- regras ---------- */
function follow(map, name) {
  let n = name;
  for (let i = 0; i < 6; i++) { const r = map[low(n)]; if (!r || r.to === n) break; n = r.to; }
  return n;
}
function follow2(map, a, t) {
  let A = a, T = t;
  for (let i = 0; i < 6; i++) {
    const r = map[low(A) + SEP + low(T)];
    if (!r) break;
    const nA = r.a || A, nT = r.t || T;
    if (nA === A && nT === T) break;
    A = nA; T = nT;
  }
  return [A, T];
}

/* ---------- dados derivados ---------- */
let D = null;
const bump = (m, k, by = 1) => m.set(k, (m.get(k) || 0) + by);
const top1 = m => { let best = null, bc = -1; for (const [k, c] of m) if (c > bc) { best = k; bc = c; } return best; };
const dayNum = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const wkStart = day => day - ((day + 4 - settings.weekStart + 7) % 7);

function rebuild() {
  const ac = settings.autoClean, n = RAW.length;
  const T = [], L = [], A = [], tIdx = new Map(), lIdx = new Map(), aIdx = new Map();
  const ts = new Float64Array(n), ti = new Int32Array(n), li = new Int32Array(n), ai = new Int32Array(n), wi = new Int32Array(n), yr = new Int16Array(n);
  const memo = new Map();
  const get = (map, list, key, make) => { let i = map.get(key); if (i === undefined) { i = list.length; map.set(key, i); list.push(make(key)); } return i; };
  const mkItem = k => ({ k, names: new Map(), raw: new Map(), plays: 0 });
  for (let j = 0; j < n; j++) {
    const row = RAW[j], ra = row[1] || '', rt = row[2] || '', rl = row[3] || '';
    const mk = ra + SEP + rt + SEP + rl;
    let m = memo.get(mk);
    if (!m) {
      const a0 = follow(rules.artist, ra.trim());
      const [a1, t1] = follow2(rules.track, a0, ac ? clean(rt.trim(), CT) : rt.trim());
      const l0 = rl.trim() ? (ac ? clean(rl.trim(), CA) : rl.trim()) : '';
      const [la, l1] = l0 ? follow2(rules.album, a0, l0) : [a0, ''];
      const ak = low(a1);
      const aI = get(aIdx, A, ak, mkItem);
      const tI = get(tIdx, T, ak + SEP + low(t1), k => ({ ...mkItem(k), aI, albs: new Map() }));
      let lI = -1;
      if (l1) {
        lI = get(lIdx, L, low(la) + SEP + low(l1), k => ({ ...mkItem(k), a: la, art: '', mbid: '' }));
        const rk = low(ra) + SEP + low(rl), L0 = L[lI];
        if (!L0.art && ART[rk]) L0.art = ART[rk];
        if (!L0.mbid && MB[rk]) L0.mbid = MB[rk];
      }
      const tl = rt + (low(ra) !== low(a1) ? ' · ' + ra : '');
      m = { tI, lI, aI, a1, t1, l1, tl, ra, rl };
      memo.set(mk, m);
    }
    ts[j] = row[0]; ti[j] = m.tI; li[j] = m.lI; ai[j] = m.aI;
    const tt = T[m.tI]; tt.plays++; bump(tt.names, m.t1); bump(tt.raw, m.tl); if (m.lI >= 0) bump(tt.albs, m.lI);
    const aa = A[m.aI]; aa.plays++; bump(aa.names, m.a1); bump(aa.raw, m.ra);
    if (m.lI >= 0) { const ll = L[m.lI]; ll.plays++; bump(ll.names, m.l1); bump(ll.raw, m.rl); }
  }
  for (const it of [...T, ...L, ...A]) it.name = top1(it.names) || '';
  for (const t of T) t.alb = t.albs.size ? top1(t.albs) : -1;
  const byPlays = T.map((t, i) => i).sort((x, y) => T[y].plays - T[x].plays);
  for (const a of A) a.albI = -1;
  for (const i of byPlays) { const t = T[i], a = A[t.aI]; if (a.albI < 0 && t.alb >= 0) a.albI = t.alb; }
  if (!n) { D = { empty: true, n: 0, T, L, A, lIdx }; return; }

  const nowDay = dayNum(new Date()), w0 = wkStart(dayNum(new Date(ts[0] * 1000)));
  const mi = new Int32Array(n), d0 = new Date(ts[0] * 1000), mo0 = d0.getFullYear() * 12 + d0.getMonth();
  for (let j = 0; j < n; j++) { const d = new Date(ts[j] * 1000); wi[j] = (wkStart(dayNum(d)) - w0) / 7; yr[j] = d.getFullYear(); mi[j] = d.getFullYear() * 12 + d.getMonth() - mo0; }
  const nowW = wkStart(nowDay), nd = new Date(), nowMo = nd.getFullYear() * 12 + nd.getMonth();
  const W = Math.max(wi[n - 1], (nowW - w0) / 7) + 1;
  const M = Math.max(mi[n - 1], nowMo - mo0) + 1;
  const lists = { t: T, l: L, a: A };
  const idxOf = { t: ti, l: li, a: ai };
  const LIM = Math.max(100, settings.size), SZ = settings.size;
  function buildCharts(pi, P, mark) {
    const wc = { t: [], l: [], a: [] };
    for (let w = 0; w < P; w++) { wc.t.push(new Map()); wc.l.push(new Map()); wc.a.push(new Map()); }
    for (let j = 0; j < n; j++) { const w = pi[j]; bump(wc.t[w], ti[j]); if (li[j] >= 0) bump(wc.l[w], li[j]); bump(wc.a[w], ai[j]); }
    const total = wc.a.map(m => { let x = 0; for (const c of m.values()) x += c; return x; });
    const charts = {};
    for (const ty of ['t', 'l', 'a']) {
      const items = lists[ty], N = items.length;
      const pk = new Int32Array(N), wk = new Int32Array(N), n1 = new Int32Array(N), f1 = new Int32Array(N).fill(-1);
      let prev = new Map();
      const out = [];
      for (let w = 0; w < P; w++) {
        const arr = [...wc[ty][w].entries()].sort((x, y) => y[1] - x[1] || (prev.get(x[0]) || 1e9) - (prev.get(y[0]) || 1e9) || items[y[0]].plays - items[x[0]].plays);
        const cur = new Map();
        const rows = arr.slice(0, LIM).map(([i, c], k) => {
          const pos = k + 1, pp = prev.get(i) || 0;
          let st2, d = 0;
          if (pp) { d = pp - pos; st2 = d > 0 ? 'up' : d < 0 ? 'down' : 'same'; } else st2 = wk[i] ? 're' : 'new';
          if (pos <= SZ) {
            wk[i]++;
            if (!pk[i] || pos < pk[i]) pk[i] = pos;
            if (pos === 1) { n1[i]++; if (f1[i] < 0) f1[i] = w; }
          }
          cur.set(i, pos);
          return { i, c, pos, prev: pp, s: st2, d, peak: pk[i], wks: wk[i], w1: n1[i] };
        });
        out.push({ rows, uniq: wc[ty][w].size });
        prev = cur;
      }
      if (mark) items.forEach((it, i) => { it.peak = pk[i]; it.wks = wk[i]; it.w1 = n1[i]; it.firstNo1 = f1[i]; });
      charts[ty] = out;
    }
    return { charts, total };
  }
  const wkB = buildCharts(wi, W, true), moB = buildCharts(mi, M, false);
  const charts = wkB.charts, weekTotal = wkB.total;
  // últimos 30 dias, comparando com os 30 dias anteriores
  const nowS = Date.now() / 1000, c30 = nowS - 30 * 86400, c60 = nowS - 60 * 86400;
  const r30 = {}; let tot30 = 0;
  for (let j = 0; j < n; j++) if (ts[j] >= c30) tot30++;
  for (const ty of ['t', 'l', 'a']) {
    const cur = new Map(), old = new Map(), ix = idxOf[ty], items = lists[ty];
    for (let j = n - 1; j >= 0 && ts[j] >= c60; j--) { const i = ix[j]; if (i < 0) continue; bump(ts[j] >= c30 ? cur : old, i); }
    const oldRank = new Map([...old.entries()].sort((x, y) => y[1] - x[1]).slice(0, LIM).map(([i], k) => [i, k + 1]));
    const rows = [...cur.entries()].sort((x, y) => y[1] - x[1] || items[y[0]].plays - items[x[0]].plays).slice(0, LIM).map(([i, c], k) => {
      const pos = k + 1, pp = oldRank.get(i) || 0, d = pp ? pp - pos : 0;
      return { i, c, pos, prev: pp, d, s: pp ? (d > 0 ? 'up' : d < 0 ? 'down' : 'same') : (old.has(i) ? 're' : 'new') };
    });
    r30[ty] = { rows, uniq: cur.size };
  }

  const certEv = { t: [], l: [] };
  for (const ty of ['t', 'l']) {
    const th = settings.cert[ty], cnt = new Int32Array(lists[ty].length), idx = ty === 't' ? ti : li;
    for (let j = 0; j < n; j++) {
      const i = idx[j]; if (i < 0) continue;
      const lv = levelAt(++cnt[i], th);
      if (lv) certEv[ty].push({ i, t: ts[j], ...lv });
    }
  }
  const years = [...new Set(yr)].sort((a, b) => b - a);
  D = { n, ts, ti, li, ai, wi, yr, T, L, A, W, w0, nowW, charts, weekTotal, certEv, years, lIdx, M, mo0, mcharts: moB.charts, monthTotal: moB.total, r30, tot30 };
}

/* ---------- certificados ---------- */
function levelAt(c, [g, p, d]) {
  if (c % d === 0) return { lv: 'd', label: (c / d > 1 ? c / d + '× ' : '') + 'Diamante' };
  if (c < d && c % p === 0) return { lv: 'p', label: (c / p > 1 ? c / p + '× ' : '') + 'Platina' };
  if (c === g && g < p) return { lv: 'g', label: 'Ouro' };
  return null;
}
function certOf(p, [g, pl, d]) {
  if (p >= d) { const m = Math.floor(p / d); return { lv: 'd', label: (m > 1 ? m + '× ' : '') + 'Diamante', next: (m + 1) * d, nextLabel: (m + 1) + '× Diamante' }; }
  if (p >= pl) { const m = Math.floor(p / pl), nx = (m + 1) * pl; return nx >= d ? { lv: 'p', label: (m > 1 ? m + '× ' : '') + 'Platina', next: d, nextLabel: 'Diamante' } : { lv: 'p', label: (m > 1 ? m + '× ' : '') + 'Platina', next: nx, nextLabel: (m + 1) + '× Platina' }; }
  if (p >= g) return { lv: 'g', label: 'Ouro', next: pl, nextLabel: 'Platina' };
  return null;
}

/* ---------- auxiliares de exibição ---------- */
const LIST = ty => ty === 't' ? D.T : ty === 'l' ? D.L : D.A;
const albOf = (ty, i) => ty === 'l' ? i : ty === 't' ? D.T[i].alb : D.A[i].albI;
function albumCover(L0, big) {
  if (CUST[L0.k]) return CUST[L0.k];
  if (L0.art) return L0.art;
  const c = COV[L0.k];
  if (c && c !== '-') return big ? c.b : c.t;
  if (L0.mbid && COV['mb:' + L0.mbid] !== '-') return `https://coverartarchive.org/release/${L0.mbid}/front-${big ? 500 : 250}`;
  return '';
}
function artOf(ty, i, big) { const a = albOf(ty, i); return a >= 0 ? albumCover(D.L[a], big) : ''; }
function sub(ty, i) { return ty === 't' ? D.A[D.T[i].aI].name : ty === 'l' ? D.L[i].a : ''; }
function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const hue = s => `hsl(${hash(s) % 360} 42% 32%)`;
const initials = s => String(s).replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '♪';
function thumb(ty, i, cls = 'art') {
  const a = albOf(ty, i), url = a >= 0 ? albumCover(D.L[a]) : '', nm = LIST(ty)[i].name;
  return `<div class="${cls}" style="background:${hue(nm)}"${a >= 0 ? ` data-k="${esc(D.L[a].k)}"` : ''}><span class="ph">${esc(initials(nm))}</span>${url ? `<img src="${esc(url)}" alt="" loading="lazy" decoding="async">` : ''}</div>`;
}
/* busca de capas: Cover Art Archive pelo código da MusicBrainz; sem código, iTunes e depois MusicBrainz pelo nome */
const lookups = new Map(), lookQ = [];
let lookBusy = false;
async function getJSON(u) { const r = await fetch(u, { headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error(r.status); return r.json(); }
async function findCover(L0) {
  const term = `${L0.a} ${L0.name}`;
  try {
    const j = await getJSON('https://itunes.apple.com/search?' + new URLSearchParams({ term, entity: 'album', limit: '5', country: 'BR' }));
    const hit = (j.results || []).find(x => low(x.collectionName).startsWith(low(L0.name).slice(0, 12)) && low(x.artistName).includes(low(L0.a).slice(0, 8))) || (j.results || [])[0];
    if (hit && hit.artworkUrl100) return { t: hit.artworkUrl100.replace('100x100bb', '300x300bb'), b: hit.artworkUrl100.replace('100x100bb', '600x600bb') };
  } catch { /* tenta a MusicBrainz */ }
  try {
    const q = `releasegroup:"${L0.name.replace(/"/g, '')}" AND artist:"${L0.a.replace(/"/g, '')}"`;
    const j = await getJSON('https://musicbrainz.org/ws/2/release-group/?' + new URLSearchParams({ query: q, fmt: 'json', limit: '1' }));
    const id = j['release-groups']?.[0]?.id;
    if (id) return { t: `https://coverartarchive.org/release-group/${id}/front-250`, b: `https://coverartarchive.org/release-group/${id}/front-500` };
  } catch { /* sem capa */ }
  return null;
}
function lookup(k) {
  if (COV[k] || DEMO) return Promise.resolve();
  if (!lookups.has(k)) lookups.set(k, new Promise(res => { lookQ.push({ k, res }); pumpLook(); }));
  return lookups.get(k);
}
async function pumpLook() {
  if (lookBusy) return; lookBusy = true;
  while (lookQ.length) {
    const { k, res } = lookQ.shift();
    const i = D && D.lIdx ? D.lIdx.get(k) : undefined;
    if (i !== undefined && !COV[k]) {
      const c = await findCover(D.L[i]);
      COV[k] = c || '-'; saveCov();
      if (c) document.querySelectorAll(`.art[data-k="${CSS.escape(k)}"]`).forEach(el => { if (!el.querySelector('img')) el.insertAdjacentHTML('beforeend', `<img src="${esc(c.t)}" alt="" decoding="async">`); });
      await sleep(400);
    }
    res();
  }
  lookBusy = false;
}
function lookVisible() {
  document.querySelectorAll('.art[data-k]').forEach(el => { if (!el.querySelector('img')) lookup(el.dataset.k); });
}
document.addEventListener('error', e => {
  const im = e.target; if (!(im instanceof HTMLImageElement)) return;
  const box = im.closest('.art[data-k]'); if (!box) return;
  const m = im.src.match(/coverartarchive\.org\/release\/([0-9a-f-]{36})/);
  if (m) COV['mb:' + m[1]] = '-'; else COV[box.dataset.k] = '-';
  saveCov(); im.remove(); lookup(box.dataset.k);
}, true);
const ICON = {
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
  rule: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>'
};
const pen = (ty, i) => `<button class="pen" type="button" data-edit="${ty}:${i}" aria-label="Corrigir nome de ${esc(LIST(ty)[i].name)}">${ICON.pen}</button>`;
function mvHtml(r) {
  if (r.s === 'new') return '<span class="mv new">NOVO</span>';
  if (r.s === 're') return '<span class="mv re">RE</span>';
  if (r.s === 'up') return `<span class="mv up">▲${r.d}</span>`;
  if (r.s === 'down') return `<span class="mv down">▼${-r.d}</span>`;
  return '<span class="mv same">=</span>';
}
function dayDate(day) { return new Date(day * 864e5); }
function weekLabel(w) {
  const a = dayDate(D.w0 + w * 7), b = dayDate(D.w0 + w * 7 + 6);
  const [da, ma, ya, db, mb, yb] = [a.getUTCDate(), a.getUTCMonth(), a.getUTCFullYear(), b.getUTCDate(), b.getUTCMonth(), b.getUTCFullYear()];
  if (ma === mb) return `${da}–${db} ${MES[mb]} ${yb}`;
  return ya === yb ? `${da} ${MES[ma]} – ${db} ${MES[mb]} ${yb}` : `${da} ${MES[ma]} ${ya} – ${db} ${MES[mb]} ${yb}`;
}
const weekShort = w => { const a = dayDate(D.w0 + w * 7); return `${a.getUTCDate()} ${MES[a.getUTCMonth()]} ${a.getUTCFullYear()}`; };
const isLive = w => D.w0 + w * 7 === D.nowW;
const defaultWeek = () => (isLive(D.W - 1) && D.W > 1) ? D.W - 2 : D.W - 1;
function when(t) { const d = new Date(t * 1000); return `${d.getDate()} ${MES[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }
const seg = (name, cur, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button type="button" data-seg="${name}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>`;
const plays = n => n === 1 ? '1 play' : fmt(n) + ' plays';

/* ---------- telas ---------- */
const view = $('#view');
function render() {
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === st.tab ? 'page' : 'false'));
  $('#who').textContent = '@' + settings.user;
  $('#demoNote').hidden = !DEMO;
  if (!D || D.empty) { view.innerHTML = emptyState(); return; }
  view.innerHTML = ({ charts: vCharts, recordes: vRecordes, certificados: vCerts, yearend: vYear, colagem: vColagem })[st.tab]();
  if (st.tab === 'colagem') drawCollage();
  setTimeout(lookVisible, 300);
}

function emptyState() {
  return `<section class="empty"><h2>Vamos buscar seus scrobbles</h2>
  <p class="mut">São 3 passos. O app lê o arquivo do lastfmstats.com e monta charts, recordes, certificados e colagens aqui mesmo.</p></section>${stepsHtml()}`;
}

const MESF = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const moYM = m => { const x = D.mo0 + m; return [Math.floor(x / 12), x % 12]; };
const monthLabel = m => { const [y, mo] = moYM(m); return `${MESF[mo]} ${y}`; };
const monthDays = m => { const [y, mo] = moYM(m); const last = new Date(y, mo + 1, 0).getDate(); return `01–${last} ${MES[mo]}`; };
const fmtDay = d => `${String(d.getDate()).padStart(2, '0')} ${MES[d.getMonth()]}`;
function perInfo() {
  const per = st.cper || 'w';
  if (per === 'm') {
    const live = m => m === D.M - 1;
    const def = (D.M > 1) ? D.M - 2 : 0;
    let i = st.month ?? def; i = Math.max(0, Math.min(D.M - 1, i)); st.month = i;
    return { per, key: 'month', i, P: D.M, charts: D.mcharts, total: D.monthTotal[i], live: live(i), isLive: live,
      label: monthLabel, sub: monthDays(i), small: live(i) ? 'Mês atual' : 'Chart do mês', no1: live(i) ? 'até agora' : 'do mês',
      prev: 'Mês anterior', next: 'Próximo mês', pick: 'Escolher mês', w1: n => `<b>${n}º</b> mês em #1`, wks: n => `<b>${n}</b> ${n === 1 ? 'mês' : 'meses'} no chart`, em: r => `pico #${r.peak} · ${r.wks} ${r.wks === 1 ? 'mês' : 'meses'}` };
  }
  if (per === '30') {
    const a = new Date(Date.now() - 29 * 864e5), b = new Date();
    return { per, i: 0, P: 1, data: D.r30, total: D.tot30, live: true, label: () => 'Últimos 30 dias', sub: `${fmtDay(a)} – ${fmtDay(b)} ${b.getFullYear()}`, small: 'Até hoje', no1: 'dos últimos 30 dias', em: r => r.prev ? `antes #${r.prev}` : 'fora do top antes' };
  }
  let i = st.week ?? defaultWeek(); i = Math.max(0, Math.min(D.W - 1, i)); st.week = i;
  return { per: 'w', key: 'week', i, P: D.W, charts: D.charts, total: D.weekTotal[i], live: isLive(i), isLive, label: weekLabel, sub: '', small: isLive(i) ? 'Semana atual' : 'Chart da semana', no1: isLive(i) ? 'até agora' : 'da semana',
    prev: 'Semana anterior', next: 'Próxima semana', pick: 'Escolher semana', w1: n => `<b>${n}ª</b> semana em #1`, wks: n => `<b>${n}</b> sem. no chart`, em: r => `pico #${r.peak} · ${r.wks} sem.` };
}
function vCharts() {
  const ty = st.ctype, P = perInfo(), w = P.i, live = P.live;
  const wk = P.per === '30' ? P.data[ty] : P.charts[ty][w];
  let html = seg('cper', P.per, [['w', 'Semanal'], ['m', 'Mensal'], ['30', '30 dias']]);
  if (P.per === '30') {
    html += `<div class="week"><div class="wk"><small>${P.small}<span class="pill">AO VIVO</span></small><b>${P.label()}</b></div></div>`;
  } else {
    const opts = [];
    for (let k = P.P - 1; k >= 0; k--) opts.push(`<option value="${k}"${k === w ? ' selected' : ''}>${esc(P.label(k))}${P.isLive(k) ? ' (ao vivo)' : ''}</option>`);
    html += `<div class="week"><button class="arrow" type="button" data-act="wprev" aria-label="${P.prev}"${w <= 0 ? ' disabled' : ''}>${ICON.left}</button>
    <div class="wk"><small>${P.small}${live ? '<span class="pill">AO VIVO</span>' : ''}</small><b>${esc(P.label(w))}</b></div>
    <button class="arrow" type="button" data-act="wnext" aria-label="${P.next}"${w >= P.P - 1 ? ' disabled' : ''}>${ICON.right}</button></div>`;
    html += `<div class="jump"><select id="weekSel" aria-label="${P.pick}">${opts.join('')}</select>${P.isLive(P.P - 1) && !live ? '<button type="button" data-act="live">Ver ao vivo</button>' : ''}</div>`;
  }
  html += `<p class="weeksum">${P.sub ? esc(P.sub) + ' · ' : ''}${fmt(P.total)} reproduções · ${fmt(wk.uniq)} ${ty === 't' ? 'músicas' : ty === 'l' ? 'álbuns' : 'artistas'}</p>
    ${seg('ctype', ty, [['t', 'Músicas'], ['l', 'Álbuns'], ['a', 'Artistas']])}`;
  if (!wk.rows.length) return html + `<p class="weeksum" style="padding:30px 0">Nenhum scrobble ${P.per === 'm' ? 'neste mês' : P.per === '30' ? 'nesses 30 dias' : 'nesta semana'}.</p>`;
  const [first, ...rest] = wk.rows;
  const it = LIST(ty)[first.i];
  const meta = P.per === '30' ? `<span><b>${fmt(first.c)}</b> plays</span><span>${mvHtml(first)}</span><span>${first.prev ? `antes <b>#${first.prev}</b>` : 'vs. 30 dias anteriores'}</span>`
    : `<span><b>${fmt(first.c)}</b> plays</span><span>${mvHtml(first)}</span><span>${P.w1(first.w1)}</span><span>${P.wks(first.wks)}</span>`;
  html += `<article class="hero">${thumb(ty, first.i)}<div><div class="no">#1 ${P.no1}</div><h3>${esc(it.name)}</h3>${ty !== 'a' ? `<div class="by">${esc(sub(ty, first.i))}</div>` : ''}
    <div class="meta">${meta}</div></div>${pen(ty, first.i)}</article>`;
  const sz = settings.size, extra = wk.rows.length > sz;
  const em = r => r.pos > sz && !r.peak ? `fora do top ${sz} até aqui` : P.em(r);
  html += `<ol class="list">${rest.filter(r => st.more || r.pos <= sz).map(r => chartRow(ty, r, em)).join('')}</ol>`;
  if (extra) html += `<button class="more" type="button" data-act="cmore">${st.more ? `Ver só o top ${sz}` : `Ver mais (até o #${wk.rows.length})`}</button>`;
  return html;
}
function chartRow(ty, r, em = r2 => `pico #${r2.peak} · ${r2.wks} sem.`) {
  const it = LIST(ty)[r.i], s = ty !== 'a' ? sub(ty, r.i) : '';
  return `<li class="row"><div class="pos"><b>${r.pos}</b>${mvHtml(r)}</div>${thumb(ty, r.i)}<div class="tt"><b>${esc(it.name)}</b>${s ? `<span>${esc(s)}</span>` : ''}<em>${em(r)}</em></div><div class="num"><b>${fmt(r.c)}</b><small>plays</small></div>${pen(ty, r.i)}</li>`;
}
function simpleRow(n, ty, i, big, small, meta) {
  const s = ty !== 'a' ? sub(ty, i) : '';
  return `<li class="row rowsimple"><div class="pos"><b>${n}</b></div>${thumb(ty, i)}<div class="tt"><b>${esc(LIST(ty)[i].name)}</b>${s ? `<span>${esc(s)}</span>` : ''}${meta ? `<em>${meta}</em>` : ''}</div><div class="num"><b>${big}</b><small>${small}</small></div>${pen(ty, i)}</li>`;
}

function vRecordes() {
  const ty = st.rtype, items = LIST(ty);
  const idx = items.map((_, i) => i);
  const no1 = idx.filter(i => items[i].w1 > 0).sort((x, y) => items[y].firstNo1 - items[x].firstNo1);
  const charted = idx.filter(i => items[i].wks > 0).length;
  const totalW1 = no1.reduce((s, i) => s + items[i].w1, 0);
  const label = ty === 't' ? 'músicas' : ty === 'l' ? 'álbuns' : 'artistas';
  let html = `<div class="pagehead"><h1>Recordes</h1><p>De todas as ${fmt(D.W)} semanas do seu histórico.</p></div>
  ${seg('rtype', ty, [['t', 'Músicas'], ['l', 'Álbuns'], ['a', 'Artistas']])}
  <div class="stats"><div class="stat"><b>${fmt(no1.length)}</b><span>${label} #1</span></div><div class="stat"><b>${fmt(totalW1)}</b><span>semanas de #1</span></div><div class="stat"><b>${fmt(charted)}</b><span>${label} no chart</span></div></div>`;
  const shown = st.recAll ? no1 : no1.slice(0, 8);
  html += `<section class="card"><h2>Chegaram ao #1<small>${fmt(no1.length)}</small></h2><ol class="list">${shown.map(i => simpleRow('', ty, i, items[i].w1, items[i].w1 === 1 ? 'semana' : 'semanas', 'primeiro #1 em ' + esc(weekShort(items[i].firstNo1)))).join('').replace(/<div class="pos"><b><\/b><\/div>/g, '<div class="pos"><b>#1</b></div>')}</ol>
    ${no1.length > 8 ? `<button class="more" type="button" data-act="recall">${st.recAll ? 'Mostrar menos' : 'Ver todas as ' + fmt(no1.length)}</button>` : ''}</section>`;
  const mostW1 = [...no1].sort((x, y) => items[y].w1 - items[x].w1 || items[y].plays - items[x].plays).slice(0, 10);
  html += `<section class="card"><h2>Mais semanas em #1</h2><ol class="list">${mostW1.map((i, k) => simpleRow(k + 1, ty, i, items[i].w1, 'semanas', 'pico #1 · ' + items[i].wks + ' sem. no chart')).join('')}</ol></section>`;
  if (ty !== 'a') {
    const by = new Map();
    for (const i of no1) { const a = sub(ty, i); const o = by.get(low(a)) || { name: a, n: 0, w: 0, ai: ty === 't' ? items[i].aI : null }; o.n++; o.w += items[i].w1; by.set(low(a), o); }
    const arts = [...by.values()].sort((x, y) => y.n - x.n || y.w - x.w).slice(0, 10);
    html += `<section class="card"><h2>Artistas com mais #1</h2><ol class="list">${arts.map((o, k) => {
      const ai = D.A.findIndex(a => low(a.name) === low(o.name));
      return ai >= 0 ? simpleRow(k + 1, 'a', ai, o.n, o.n === 1 ? (ty === 't' ? 'música' : 'álbum') : (ty === 't' ? 'músicas' : 'álbuns'), `${o.w} semanas em #1 no total`) : '';
    }).join('')}</ol></section>`;
  }
  const mostPlays = [...idx].sort((x, y) => items[y].plays - items[x].plays).slice(0, 25);
  const max = mostPlays.length ? items[mostPlays[0]].plays : 1;
  html += `<section class="card"><h2>Mais reproduções de todos os tempos</h2><ol class="list">${mostPlays.map((i, k) => simpleRow(k + 1, ty, i, fmt(items[i].plays), 'plays', `<span class="bar" style="display:block"><i style="width:${(items[i].plays / max * 100).toFixed(1)}%"></i></span>`)).join('')}</ol></section>`;
  const mostWks = idx.filter(i => items[i].wks > 0).sort((x, y) => items[y].wks - items[x].wks || items[x].peak - items[y].peak).slice(0, 10);
  html += `<section class="card"><h2>Mais semanas no chart</h2><ol class="list">${mostWks.map((i, k) => simpleRow(k + 1, ty, i, items[i].wks, 'semanas', 'pico #' + items[i].peak)).join('')}</ol></section>`;
  return html;
}

function vCerts() {
  const ty = st.ctype2, items = LIST(ty), th = settings.cert[ty];
  const withCert = items.map((it, i) => [i, certOf(it.plays, th)]).filter(x => x[1]).sort((x, y) => items[y[0]].plays - items[x[0]].plays);
  const count = { g: 0, p: 0, d: 0 }; for (const [, c] of withCert) count[c.lv]++;
  const recent = D.certEv[ty].slice(-12).reverse();
  const shown = st.certAll ? withCert : withCert.slice(0, 30);
  const noun = ty === 't' ? 'músicas' : 'álbuns';
  return `<div class="pagehead"><h1>Certificados</h1><p>Ouro ${fmt(th[0])} · Platina ${fmt(th[1])} · Diamante ${fmt(th[2])} plays. Dá para mudar em Ajustes.</p></div>
  ${seg('ctype2', ty, [['t', 'Músicas'], ['l', 'Álbuns']])}
  <div class="stats"><div class="stat d"><b>${count.d}</b><span>${noun} diamante</span></div><div class="stat p"><b>${count.p}</b><span>${noun} platina</span></div><div class="stat g"><b>${count.g}</b><span>${noun} ouro</span></div></div>
  <section class="card"><h2>Certificados recentes</h2><ol class="list">${recent.map(e => {
    const s = ty !== 'a' ? sub(ty, e.i) : '';
    return `<li class="row rowsimple"><div class="pos"><span class="medal ${e.lv}"></span></div>${thumb(ty, e.i)}<div class="tt"><b>${esc(items[e.i].name)}</b><span>${esc(s)}</span><em>${esc(when(e.t))}</em></div><div class="num"><span class="badge ${e.lv}">${esc(e.label)}</span></div>${pen(ty, e.i)}</li>`;
  }).join('') || '<p class="mut">Nenhum certificado ainda.</p>'}</ol></section>
  <section class="card"><h2>Todos os certificados<small>${fmt(withCert.length)}</small></h2><ol class="list">${shown.map(([i, c], k) => {
    const p = items[i].plays, pct = Math.min(100, p / c.next * 100).toFixed(1);
    return `<li class="row rowsimple"><div class="pos"><b>${k + 1}</b></div>${thumb(ty, i)}<div class="tt"><b>${esc(items[i].name)}</b><span>${esc(sub(ty, i))}</span><em>${fmt(c.next - p)} para ${esc(c.nextLabel)}</em><span class="bar"><i style="width:${pct}%"></i></span></div><div class="num"><span class="badge ${c.lv}">${esc(c.label)}</span><small style="display:block;margin-top:4px">${fmt(p)} plays</small></div>${pen(ty, i)}</li>`;
  }).join('')}</ol>${withCert.length > 30 ? `<button class="more" type="button" data-act="certall">${st.certAll ? 'Mostrar menos' : 'Ver todos os ' + fmt(withCert.length)}</button>` : ''}</section>`;
}

function vYear() {
  const Y = st.year && D.years.includes(st.year) ? st.year : D.years[0]; st.year = Y;
  const ty = st.ytype;
  const cT = new Map(), cL = new Map(), cA = new Map(); let total = 0;
  for (let j = 0; j < D.n; j++) if (D.yr[j] === Y) { total++; bump(cT, D.ti[j]); if (D.li[j] >= 0) bump(cL, D.li[j]); bump(cA, D.ai[j]); }
  const sortM = m => [...m.entries()].sort((x, y) => y[1] - x[1]);
  const sT = sortM(cT), sL = sortM(cL), sA = sortM(cA);
  const no1 = new Set();
  for (let w = 0; w < D.W; w++) { if (dayDate(D.w0 + w * 7).getUTCFullYear() !== Y) continue; const r = D.charts.t[w].rows[0]; if (r) no1.add(r.i); }
  const cur = ty === 't' ? sT : ty === 'l' ? sL : sA;
  const yrs = D.years.map(y => `<button type="button" data-year="${y}" aria-pressed="${y === Y}">${y}</button>`).join('');
  const nm = (t, e) => e ? esc(LIST(t)[e[0]].name) : '–';
  return `<div class="pagehead"><h1>Year End</h1><p>O Top 100 do ano, contado pelas reproduções.</p></div>
  <div class="chips">${yrs}</div>
  <section class="wrapped"><h2>Seu ${Y}</h2>
    <div class="big"><div><b>${fmt(total)}</b><span>scrobbles</span></div><div><b>${fmt(Math.round(total * 3.5 / 60))}</b><span>horas (estimativa)</span></div><div><b>${fmt(cA.size)}</b><span>artistas</span></div><div><b>${fmt(no1.size)}</b><span>músicas chegaram ao #1</span></div></div>
    <div class="tops"><div><span>Artista do ano</span><b>${nm('a', sA[0])}</b></div><div><span>Música do ano</span><b>${nm('t', sT[0])}</b></div><div><span>Álbum do ano</span><b>${nm('l', sL[0])}</b></div></div>
    <small>As horas consideram 3,5 minutos por música.</small></section>
  ${seg('ytype', ty, [['t', 'Músicas'], ['l', 'Álbuns'], ['a', 'Artistas']])}
  <section class="card"><h2>Top 100 de ${Y}</h2><ol class="list">${cur.slice(0, 100).map(([i, c], k) => simpleRow(k + 1, ty, i, fmt(c), 'plays', '')).join('')}</ol></section>`;
}

/* ---------- colagem ---------- */
const FMT = { story: { w: 1080, h: 1920, gy: 470, label: 'Story 9:16' }, square: { w: 1080, h: 1080, gy: 0, label: 'Quadrado 1:1' }, portrait: { w: 1080, h: 1350, gy: 250, label: 'Retrato 4:5' } };
const PERIODS = [['7', 'Últimos 7 dias'], ['30', 'Último mês'], ['90', 'Últimos 3 meses'], ['180', 'Últimos 6 meses'], ['365', 'Últimos 12 meses'], ['all', 'Todo o período']];
function periodLabel(p) { if (p.startsWith('y')) return 'em ' + p.slice(1); const f = PERIODS.find(x => x[0] === p); return f ? f[1].toLowerCase() : ''; }
function collageItems() {
  const { period, kind, grid } = st.col, c = new Map();
  let from = 0, to = Infinity, Y = null;
  if (period.startsWith('y')) Y = +period.slice(1);
  else if (period !== 'all') { from = Date.now() / 1000 - (+period) * 86400; }
  const idx = kind === 't' ? D.ti : kind === 'l' ? D.li : D.ai;
  for (let j = 0; j < D.n; j++) {
    if (Y ? D.yr[j] !== Y : (D.ts[j] < from || D.ts[j] > to)) continue;
    const i = idx[j]; if (i >= 0) bump(c, i);
  }
  return [...c.entries()].sort((x, y) => y[1] - x[1]).slice(0, grid);
}
function vColagem() {
  const c = st.col;
  const popts = [...PERIODS, ...D.years.map(y => ['y' + y, 'Ano de ' + y])].map(([v, l]) => `<option value="${v}"${v === c.period ? ' selected' : ''}>${l}</option>`).join('');
  const its = collageItems();
  return `<div class="pagehead"><h1>Colagem</h1><p>Monte a grade de capas e salve para postar.</p></div>
  <div class="cview"><div class="frame"><img id="colImg" alt="Prévia da colagem"><div id="colLoad" class="loading">Montando…</div></div></div>
  <button class="primary" type="button" data-act="colsave">${ICON.save}Salvar imagem</button>
  <p class="note">No iPhone, toque em Salvar imagem e escolha <b>Salvar imagem</b> para mandar para a Fotos. Também dá para tocar e segurar na prévia.</p>
  <section class="card opts">
    <label class="opt"><span>Período</span><select id="colPeriod">${popts}</select></label>
    <div class="opt"><span>Conteúdo</span>${seg('colkind', c.kind, [['l', 'Álbuns'], ['t', 'Músicas'], ['a', 'Artistas']])}</div>
    <div class="opt"><span>Quantidade</span>${seg('colgrid', c.grid, COUNTS.map(n => [n, n + ' capas']))}</div>
    <div class="opt"><span>Formato</span>${seg('colfmt', c.fmt, [['story', 'Story 9:16'], ['square', '1:1'], ['portrait', '4:5']])}</div>
    <div class="toggles"><label class="tog"><input type="checkbox" id="colNames"${c.names ? ' checked' : ''}>Mostrar nomes</label><label class="tog"><input type="checkbox" id="colPlays"${c.plays ? ' checked' : ''}>Mostrar plays</label></div>
  </section>
  <section class="card"><h2>Na colagem<small>corrija antes de postar</small></h2><ol class="list">${its.map(([i, n], k) => simpleRow(k + 1, c.kind, i, fmt(n), 'plays', '')).join('') || '<p class="mut">Nada nesse período.</p>'}</ol></section>`;
}
const imgCache = new Map();
function loadImg(src) {
  if (!src) return Promise.resolve(null);
  if (!imgCache.has(src)) imgCache.set(src, new Promise(res => {
    const im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async';
    im.onload = () => res(im); im.onerror = () => res(null); im.src = src;
  }));
  return imgCache.get(src);
}
async function coverImg(kind, i) {
  const a = albOf(kind, i); if (a < 0) return null;
  const L0 = D.L[a];
  let u = albumCover(L0, true), im = u ? await loadImg(u) : null;
  if (!im && !L0.art && !CUST[L0.k]) {
    const m = u.match(/coverartarchive\.org\/release\/([0-9a-f-]{36})/); if (m) COV['mb:' + m[1]] = '-';
    if (u && !m) COV[L0.k] = '-';
    if (!COV[L0.k]) { await lookup(L0.k); u = albumCover(L0, true); if (u) im = await loadImg(u); }
  }
  return im;
}
function fitText(g, s, max) {
  if (g.measureText(s).width <= max) return s;
  let t = s; while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1);
  return t.trimEnd() + '…';
}
let colTok = 0, colBlob = null, colUrl = '';
const COUNTS = [6, 9, 25, 50];
function layout(fk, N) {
  const F = FMT[fk], foot = fk === 'story' ? 220 : 0, pairs = [];
  for (let c = 1; c <= N; c++) if (N % c === 0) pairs.push([c, N / c]);
  const fit = h => { const A = F.h - h - foot; let best = null; for (const [c, r] of pairs) { const t = Math.floor(Math.min(F.w / c, A / r)); if (!best || t >= best.t) best = { c, r, t }; } return best; };
  let h = F.gy, L = fit(h);
  if (fk === 'square' && F.h - L.r * L.t >= 200) { h = 200; L = fit(h); }
  return { ...L, head: h, foot, gx: Math.round((F.w - L.c * L.t) / 2), gy: Math.round(h + (F.h - h - foot - L.r * L.t) / 2) };
}
async function drawCollage() {
  const tok = ++colTok, c = st.col, F = FMT[c.fmt], kind = c.kind;
  const items = collageItems(), N = c.grid, Ly = layout(c.fmt, N);
  const cv = document.createElement('canvas'); cv.width = F.w; cv.height = F.h;
  const g = cv.getContext('2d');
  try { await Promise.all([document.fonts.load('800 60px "Inter Tight"'), document.fonts.load('600 30px "Inter"')]); } catch { /* fonte do sistema */ }
  const ld0 = $('#colLoad'); if (ld0) { ld0.hidden = false; ld0.textContent = 'Buscando capas…'; }
  const imgs = await Promise.all(items.map(([i]) => coverImg(kind, i)));
  if (tok !== colTok) return;
  g.fillStyle = '#0e1222'; g.fillRect(0, 0, F.w, F.h);
  g.textBaseline = 'alphabetic';
  const what = kind === 't' ? 'músicas' : kind === 'l' ? 'álbuns' : 'artistas';
  if (Ly.head) {
    const P = Ly.head >= 400 ? [34, 250, 76, 340, 36, 400] : Ly.head >= 250 ? [28, 92, 58, 160, 28, 210] : [24, 60, 48, 120, 24, 166];
    g.fillStyle = '#f0a5bb'; g.font = `800 ${P[0]}px "Inter Tight", sans-serif`;
    g.fillText(`TOP ${N} ${what.toUpperCase()}`, 60, P[1]);
    g.fillStyle = '#eef0f8'; g.font = `800 ${P[2]}px "Inter Tight", sans-serif`;
    g.fillText(fitText(g, periodLabel(c.period).replace(/^./, m => m.toUpperCase()), F.w - 120), 60, P[3]);
    g.fillStyle = '#9ea5c2'; g.font = `600 ${P[4]}px "Inter", sans-serif`;
    g.fillText('@' + settings.user, 60, P[5]);
  }
  const tile = Ly.t;
  items.forEach(([i, cnt], k) => {
    const x = Ly.gx + (k % Ly.c) * tile, y = Ly.gy + Math.floor(k / Ly.c) * tile, im = imgs[k], it = LIST(kind)[i];
    if (im) {
      const s = Math.min(im.naturalWidth, im.naturalHeight);
      g.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, x, y, tile, tile);
    } else {
      g.fillStyle = hue(it.name); g.fillRect(x, y, tile, tile);
      g.fillStyle = 'rgba(255,255,255,.9)'; g.font = `800 ${Math.max(12, Math.round(tile * 0.11))}px "Inter Tight", sans-serif`;
      const words = it.name.split(/\s+/); const lines = []; let line = '';
      for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > tile * 0.82 && line) { lines.push(line); line = wd; } else line = t; }
      if (line) lines.push(line);
      lines.slice(0, 3).forEach((l, q) => g.fillText(fitText(g, l, tile * 0.84), x + tile * 0.08, y + tile * 0.22 + q * tile * 0.13));
    }
    if (c.names || c.plays) {
      const small = tile < 150, fs = Math.max(13, Math.round(tile * 0.068));
      const gr = g.createLinearGradient(0, y + tile * 0.45, 0, y + tile);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.85)');
      g.fillStyle = gr; g.fillRect(x, y + tile * 0.45, tile, tile * 0.55);
      const pad = Math.max(6, tile * 0.06); let by = y + tile - pad;
      const second = [kind !== 'a' && c.names && !small ? sub(kind, i) : '', c.plays ? (small ? fmt(cnt) : plays(cnt)) : ''].filter(Boolean).join(' · ');
      if (second) { g.fillStyle = 'rgba(255,255,255,.8)'; g.font = `500 ${Math.max(12, Math.round(fs * 0.85))}px "Inter", sans-serif`; g.fillText(fitText(g, second, tile - pad * 2), x + pad, by); by -= fs * 1.15; }
      if (c.names) { g.fillStyle = '#fff'; g.font = `700 ${fs}px "Inter Tight", sans-serif`; g.fillText(fitText(g, it.name, tile - pad * 2), x + pad, by); }
    }
  });
  if (!items.length) { g.fillStyle = '#9ea5c2'; g.font = '600 40px "Inter", sans-serif'; g.fillText('Nada nesse período', 60, Ly.gy + 120); }
  if (c.fmt === 'story') { g.fillStyle = '#6f7696'; g.font = '600 30px "Inter", sans-serif'; g.fillText('Soldier Charts · dados do Last.fm', 60, Math.min(F.h - 150, Ly.gy + Ly.r * tile + 80)); }
  let blob = null;
  try { blob = await new Promise(r => cv.toBlob(r, 'image/png')); } catch { blob = null; }
  if (tok !== colTok) return;
  const img = $('#colImg'), ld = $('#colLoad');
  if (!img) return;
  if (!blob) { ld.textContent = 'As capas não deixaram salvar a imagem. Tente de novo mais tarde.'; return; }
  if (colUrl) URL.revokeObjectURL(colUrl);
  colBlob = blob; colUrl = URL.createObjectURL(blob);
  img.src = colUrl; ld.hidden = true;
  const miss = imgs.filter((im, k) => !im && albOf(kind, items[k][0]) >= 0).length;
  if (miss) toast(`${miss} capa${miss > 1 ? 's' : ''} não ${miss > 1 ? 'foram encontradas' : 'foi encontrada'}. Entrou o nome no lugar.`);
}
async function saveCollage() {
  if (!colBlob) return;
  const name = `colagem-${st.col.fmt}-${st.col.grid}-capas.png`;
  const file = new File([colBlob], name, { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = colUrl; a.download = name; document.body.appendChild(a); a.click(); a.remove();
}

/* ---------- edição (lápis) e regras ---------- */
const modal = $('#modal');
let editCtx = null;
function variantsHtml(it) {
  const v = [...it.raw.entries()].sort((x, y) => y[1] - x[1]);
  if (!v.length) return '';
  return `<div class="variants">Vem do Last.fm como:<br>${v.slice(0, 8).map(([nm, c]) => `<b>${esc(nm || '(sem nome)')}</b> · ${plays(c)}`).join('<br>')}${v.length > 8 ? `<br>e mais ${v.length - 8}` : ''}</div>`;
}
function openEdit(ty, i) {
  const it = LIST(ty)[i];
  const artist = ty === 't' ? D.A[it.aI].name : ty === 'l' ? it.a : '';
  editCtx = { kind: ty, i, name: it.name, artist };
  const fields = ty === 'a' ? [['eName', 'Nome do artista', it.name]] : [['eName', ty === 't' ? 'Nome da música' : 'Nome do álbum', it.name], ['eArtist', ty === 't' ? 'Artista' : 'Artista do álbum', artist]];
  modal.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-labelledby="eTitle"><h3 id="eTitle">Corrigir ${TYPE_NAME[ty]}</h3>
    <p class="from">Agora: <b>${esc(it.name)}</b>${artist ? ' · ' + esc(artist) : ''} · ${plays(it.plays)}</p>${variantsHtml(it)}
    ${fields.map(([id, l, v]) => `<label class="field"><span>${l}</span><input id="${id}" value="${esc(v)}" autocomplete="off" autocapitalize="sentences"></label>`).join('')}
    ${coverBox(ty, i)}
    <p class="hint">Isso vira uma regra: toda vez que ${ty === 't' ? 'essa música' : ty === 'l' ? 'esse álbum' : 'esse artista'} vier do Last.fm, entra com o nome corrigido. Se o nome novo já existir, as reproduções se juntam.</p>
    <div class="btns"><button class="ghost" type="button" data-act="mclose">Cancelar</button><button class="primary" type="button" data-act="msave">Salvar regra</button></div></div>`;
  modal.hidden = false;
  setTimeout(() => $('#eName')?.focus(), 50);
}
function openScrobbleEdit(j) {
  const r = RAW[j]; if (!r) return;
  const tI = D.ti[j], lI = D.li[j];
  const t = D.T[tI], a = D.A[t.aI].name, l = lI >= 0 ? D.L[lI] : null;
  editCtx = { kind: 's', j, tI, lI, name: t.name, artist: a, album: l ? l.name : '', albumArtist: l ? l.a : a };
  modal.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-labelledby="eTitle"><h3 id="eTitle">Corrigir scrobble</h3>
    <p class="from">Do Last.fm: <b>${esc(r[2])}</b> · ${esc(r[1])}${r[3] ? ' · ' + esc(r[3]) : ''}<br>${esc(when(r[0]))}</p>
    <label class="field"><span>Música</span><input id="eName" value="${esc(t.name)}" autocomplete="off"></label>
    <label class="field"><span>Artista</span><input id="eArtist" value="${esc(a)}" autocomplete="off"></label>
    <label class="field"><span>Álbum</span><input id="eAlbum" value="${esc(l ? l.name : '')}" autocomplete="off"></label>
    <p class="hint">Vira regra para todos os scrobbles dessa música e desse álbum. Mudar o artista aqui vale só para esta música; para corrigir o artista em tudo, use o lápis do artista.</p>
    <div class="btns"><button class="ghost" type="button" data-act="mclose">Cancelar</button><button class="primary" type="button" data-act="msave">Salvar regra</button></div></div>`;
  modal.hidden = false;
}
function coverBox(ty, i) {
  const a = ty === 'l' ? i : ty === 't' ? D.T[i].alb : -1; if (a < 0) return '';
  const L0 = D.L[a], mine = !!CUST[L0.k];
  return `<div class="covedit">${thumb('l', a)}<div><b>${ty === 'l' ? 'Capa' : 'Capa do álbum'}</b><span>${ty === 't' ? esc(L0.name) + ' · ' : ''}${mine ? 'foto sua' : 'automática'}</span>
    <div class="cvbtns"><button class="ghost" type="button" data-act="covsearch" data-k="${esc(L0.k)}">Buscar na internet</button><label class="ghost">Foto do celular<input type="file" id="covFile" data-k="${esc(L0.k)}" accept="image/*" hidden></label>${mine ? `<button class="ghost" type="button" data-act="covreset" data-k="${esc(L0.k)}">Voltar à automática</button>` : ''}</div></div></div>
    <div id="covRes" hidden></div>`;
}
function covSearchBox(k) {
  const L0 = D.L[D.lIdx.get(k)], q = `${L0.a} ${L0.name}`;
  const box = $('#covRes'); if (!box) return;
  box.hidden = false;
  box.innerHTML = `<div class="covq"><input id="covQ" type="search" value="${esc(q)}" autocomplete="off" aria-label="Buscar capa"><button class="ghost" type="button" data-act="covgo" data-k="${esc(k)}">Buscar</button></div><div id="covGrid" class="covgrid"></div>
    <a class="covg" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q + ' album cover')}" target="_blank" rel="noopener">Não achou? Abrir no Google Imagens</a>`;
  covRun(k, q);
}
async function covRun(k, q) {
  const grid = $('#covGrid'); if (!grid) return;
  grid.innerHTML = '<p class="mut">Buscando capas…</p>';
  const out = [], seen = new Set();
  const add = (u, b, t) => { if (u && !seen.has(u)) { seen.add(u); out.push({ u, b, t }); } };
  const tasks = [
    getJSON('https://itunes.apple.com/search?' + new URLSearchParams({ term: q, entity: 'album', limit: '15', country: 'BR' })).then(j => (j.results || []).forEach(x => x.artworkUrl100 && add(x.artworkUrl100.replace('100x100bb', '300x300bb'), x.artworkUrl100.replace('100x100bb', '600x600bb'), `${x.collectionName} · ${(x.releaseDate || '').slice(0, 4)}`))).catch(() => {}),
    getJSON('https://musicbrainz.org/ws/2/release-group/?' + new URLSearchParams({ query: q, fmt: 'json', limit: '6' })).then(j => (j['release-groups'] || []).forEach(g => add(`https://coverartarchive.org/release-group/${g.id}/front-250`, `https://coverartarchive.org/release-group/${g.id}/front-500`, `${g.title} · ${(g['first-release-date'] || '').slice(0, 4)}`))).catch(() => {})
  ];
  await Promise.all(tasks);
  if (!$('#covGrid')) return;
  $('#covGrid').innerHTML = out.length ? out.map(o => `<button type="button" class="covpick" data-act="covpick" data-k="${esc(k)}" data-u="${esc(o.b)}" aria-label="Usar capa ${esc(o.t)}"><img src="${esc(o.u)}" alt="" loading="lazy" onerror="this.parentNode.remove()"><span>${esc(o.t)}</span></button>`).join('')
    : '<p class="mut">Nenhuma capa encontrada. Mude o texto e busque de novo, ou use o Google Imagens.</p>';
}
function squareJpeg(file, size = 600) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const s0 = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'); c.width = c.height = size;
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
      g.drawImage(im, (im.naturalWidth - s0) / 2, (im.naturalHeight - s0) / 2, s0, s0, 0, 0, size, size);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.86));
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); };
    im.src = url;
  });
}
async function setCover(k, file) {
  try { CUST[k] = await squareJpeg(file); } catch { toast('Não deu para abrir essa imagem.', true); return; }
  await saveCust(); refreshEdit(); toast('Capa trocada.');
}
function refreshEdit() {
  const c = editCtx; render(); if (st.sheet) renderSheet();
  if (c && c.kind !== 's') openEdit(c.kind, c.i);
}
function closeModal() { modal.hidden = true; modal.innerHTML = ''; editCtx = null; }
function moveArtistKeys(oldName, newName) {
  const o = low(oldName) + SEP, nn = low(newName) + SEP;
  for (const map of [rules.track, rules.album]) for (const k of Object.keys(map)) if (k.startsWith(o)) { map[nn + k.slice(o.length)] = map[k]; delete map[k]; }
}
function saveEdit() {
  const c = editCtx; if (!c) return;
  const nm = ($('#eName')?.value || '').trim(), ar = ($('#eArtist')?.value || '').trim(), al = ($('#eAlbum')?.value || '').trim();
  if (!nm) { toast('O nome não pode ficar vazio', true); return; }
  let changed = false, target = nm;
  const now = Date.now();
  if (c.kind === 'a') {
    if (nm !== c.name) { rules.artist[low(c.name)] = { to: nm, from: c.name, at: now }; moveArtistKeys(c.name, nm); changed = true; }
  } else if (c.kind === 't' || (c.kind === 's')) {
    const A2 = ar || c.artist;
    if (nm !== c.name || A2 !== c.artist) { rules.track[low(c.artist) + SEP + low(c.name)] = { a: A2, t: nm, from: { a: c.artist, t: c.name }, at: now }; changed = true; }
    if (c.kind === 's' && al && c.album && al !== c.album) { rules.album[low(c.albumArtist) + SEP + low(c.album)] = { a: c.albumArtist, t: al, from: { a: c.albumArtist, t: c.album }, at: now }; changed = true; }
  } else if (c.kind === 'l') {
    const A2 = ar || c.artist;
    if (nm !== c.name || A2 !== c.artist) { rules.album[low(c.artist) + SEP + low(c.name)] = { a: A2, t: nm, from: { a: c.artist, t: c.name }, at: now }; changed = true; }
  }
  closeModal();
  if (!changed) return;
  saveRules(); rebuild(); render(); if (st.sheet) renderSheet();
  const list = c.kind === 'a' ? D.A : c.kind === 'l' ? D.L : D.T;
  const hit = list.find(x => x.name === target);
  toast(`Regra salva${hit ? `: ${fmt(hit.plays)} reproduções em “${target}”` : ''}.`);
}

/* ---------- menu, scrobbles, regras, ajustes ---------- */
const sheet = $('#sheet');
function openSheet(p) { st.sheet = p; renderSheet(); sheet.hidden = false; sheet.scrollTop = 0; document.body.style.overflow = 'hidden'; }
function closeSheet() { st.sheet = null; sheet.hidden = true; sheet.innerHTML = ''; document.body.style.overflow = ''; }
function head(title, back) { return `<div class="bar2">${back ? `<button class="icon" type="button" data-act="sback" aria-label="Voltar">${ICON.left}</button>` : ''}<h1>${title}</h1><button class="icon" type="button" data-act="sclose" aria-label="Fechar">${ICON.close}</button></div>`; }
function renderSheet() {
  const p = st.sheet;
  if (p === 'sync') {
    sheet.innerHTML = head('Sincronizar') + `<p class="mut">${esc(lastSyncText())}</p>${stepsHtml()}`;
  } else if (p === 'menu') {
    sheet.innerHTML = head('Menu') + `<p class="mut">${esc(lastSyncText())}</p>
    <div class="menu"><button type="button" data-act="sync">${ICON.list}<div><b>Sincronizar</b><span>Os 3 passos para trazer seus scrobbles do lastfmstats.com</span></div></button><button type="button" data-act="scrobbles">${ICON.list}<div><b>Scrobbles</b><span>Tudo o que veio do Last.fm, com lápis em cada um</span></div></button>
    <button type="button" data-act="regras">${ICON.rule}<div><b>Regras de correção</b><span>${countRules()} regras · limpeza automática ${settings.autoClean ? 'ligada' : 'desligada'}</span></div></button>
    <button type="button" data-act="ajustes">${ICON.gear}<div><b>Ajustes</b><span>Usuário, semana, tamanho do chart e certificados</span></div></button></div>`;
  } else if (p === 'scrobbles') {
    sheet.innerHTML = head('Scrobbles', true) + `<input id="sq" class="search" type="search" placeholder="Buscar música, artista ou álbum" value="${esc(st.sq || '')}" autocomplete="off"><div id="slist"></div>`;
    fillScrobbles();
  } else if (p === 'regras') {
    const grp = (title, map, fmtFrom, fmtTo, kind) => {
      const ks = Object.keys(map).sort((x, y) => (map[y].at || 0) - (map[x].at || 0));
      return `<section class="card"><h2>${title}<small>${ks.length}</small></h2>${ks.map(k => `<div class="rule"><div><div class="f">${esc(fmtFrom(map[k], k))}</div><div class="t">${esc(fmtTo(map[k]))}</div></div><button class="pen" type="button" data-redit="${kind}" data-k="${esc(k)}" aria-label="Editar regra">${ICON.pen}</button><button class="pen danger" type="button" data-rdel="${kind}" data-k="${esc(k)}" aria-label="Apagar regra">${ICON.trash}</button></div>`).join('') || '<p class="mut">Nenhuma ainda. Use o lápis em qualquer lista.</p>'}</section>`;
    };
    sheet.innerHTML = head('Regras de correção', true) + `<section class="card"><label class="tog"><input type="checkbox" id="acToggle"${settings.autoClean ? ' checked' : ''}><b>Limpeza automática</b></label>
      <p class="note">Tira dos nomes: (Radio Edit), (Single Version), (Album Version), (Remastered 2011) e “- Remastered”, (Explicit), (Clean), (Mono), (Stereo), (Edit). Nos álbuns, também (Deluxe), (Expanded Edition), (Special Edition) e (Bonus Track Version). Mantém (Live), (Acoustic), (Remix) e (feat.).</p></section>
      ${grp('Artistas', rules.artist, r => r.from, r => r.to, 'artist')}
      ${grp('Músicas', rules.track, r => `${r.from?.t ?? ''} · ${r.from?.a ?? ''}`, r => `${r.t} · ${r.a}`, 'track')}
      ${grp('Álbuns', rules.album, r => `${r.from?.t ?? ''} · ${r.from?.a ?? ''}`, r => `${r.t} · ${r.a}`, 'album')}
      ${cloudCard()}
      <section class="card"><h2>Backup das regras</h2><p class="note">Uma cópia em arquivo, se quiser guardar.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="ghost" type="button" data-act="rexport">Baixar backup</button><button class="ghost" type="button" data-act="rcopy">Copiar</button><label class="ghost" style="display:inline-flex;align-items:center;cursor:pointer">Importar<input id="rimport" type="file" accept="application/json,.json" hidden></label></div></section>`;
  } else if (p === 'ajustes') {
    const th = settings.cert;
    const info = INFO.total ? `${fmt(INFO.total)} scrobbles salvos neste aparelho.` : 'Nenhum scrobble salvo ainda.';
    sheet.innerHTML = head('Ajustes', true) + `<section class="card"><h2>Last.fm</h2>
      <label class="field"><span>Usuário</span><input id="sUser" value="${esc(settings.user)}" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
      <p class="note">É o perfil que o Passo 1 abre no lastfmstats.com.</p></section>
      <section class="card"><h2>Charts</h2>
      <label class="field"><span>A semana começa na</span><select id="sWeek">${[[5, 'Sexta-feira'], [0, 'Domingo'], [1, 'Segunda-feira']].map(([v, l]) => `<option value="${v}"${settings.weekStart === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="field"><span>Tamanho do chart</span><select id="sSize">${[20, 30, 40, 50, 100].map(v => `<option value="${v}"${settings.size === v ? ' selected' : ''}>Top ${v}</option>`).join('')}</select></label></section>
      <section class="card"><h2>Certificados (plays)</h2>
      <p class="note">Músicas</p><div class="three">${['Ouro', 'Platina', 'Diamante'].map((l, k) => `<label class="field"><span>${l}</span><input id="cT${k}" type="number" inputmode="numeric" min="1" value="${th.t[k]}"></label>`).join('')}</div>
      <p class="note">Álbuns</p><div class="three">${['Ouro', 'Platina', 'Diamante'].map((l, k) => `<label class="field"><span>${l}</span><input id="cL${k}" type="number" inputmode="numeric" min="1" value="${th.l[k]}"></label>`).join('')}</div></section>
      <button class="primary" type="button" data-act="ssave">Salvar ajustes</button>
      <section class="card"><h2>Dados</h2><p class="note">${info}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><label class="ghost" style="display:inline-flex;align-items:center;cursor:pointer">Importar arquivo<input type="file" id="impFile2" accept=".json,.csv,application/json,text/csv,text/plain" hidden></label><button class="ghost danger" type="button" data-act="wipe">${st.wipeAsk ? 'Toque de novo para apagar' : 'Apagar dados deste aparelho'}</button></div></section>`;
  }
}
const countRules = () => Object.keys(rules.artist).length + Object.keys(rules.track).length + Object.keys(rules.album).length;
function fillScrobbles() {
  const box = $('#slist'); if (!box) return;
  if (!D || !D.n) { box.innerHTML = '<p class="mut">Nenhum scrobble ainda.</p>'; return; }
  const q = low(st.sq || '');
  const out = [];
  for (let j = D.n - 1; j >= 0 && out.length < 200; j--) {
    const t = D.T[D.ti[j]], a = D.A[t.aI], l = D.li[j] >= 0 ? D.L[D.li[j]] : null, r = RAW[j];
    if (q && !(low(t.name).includes(q) || low(a.name).includes(q) || (l && low(l.name).includes(q)) || low(r[2]).includes(q))) continue;
    const fixed = r[2] !== t.name || r[1] !== a.name || (l && r[3] !== l.name);
    out.push(`<div class="srow">${thumb('t', D.ti[j])}<div class="tt"><b>${esc(t.name)}${fixed ? '<span class="fixed">corrigido</span>' : ''}</b><span>${esc(a.name)}${l ? ' · ' + esc(l.name) : ''}</span><em>${esc(when(r[0]))}</em></div><button class="pen" type="button" data-sedit="${j}" aria-label="Corrigir scrobble ${esc(t.name)}">${ICON.pen}</button></div>`);
  }
  box.innerHTML = out.join('') || '<p class="mut">Nada encontrado.</p>';
}
function openRuleEdit(kind, k) {
  const map = rules[kind], r = map[k]; if (!r) return;
  editCtx = { kind: 'rule', rk: kind, k };
  const f = kind === 'artist' ? [['eName', 'Nome correto', r.to]] : [['eName', kind === 'track' ? 'Música' : 'Álbum', r.t], ['eArtist', 'Artista', r.a]];
  modal.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-labelledby="eTitle"><h3 id="eTitle">Editar regra</h3><p class="from">Quando vier: <b>${esc(kind === 'artist' ? r.from : r.from?.t)}</b>${kind !== 'artist' ? ' · ' + esc(r.from?.a) : ''}</p>
  ${f.map(([id, l, v]) => `<label class="field"><span>${l}</span><input id="${id}" value="${esc(v)}" autocomplete="off"></label>`).join('')}
  <div class="btns"><button class="ghost" type="button" data-act="mclose">Cancelar</button><button class="primary" type="button" data-act="rsave">Salvar</button></div></div>`;
  modal.hidden = false;
}
function saveRuleEdit() {
  const c = editCtx, r = rules[c.rk][c.k]; if (!r) return closeModal();
  const nm = ($('#eName')?.value || '').trim(), ar = ($('#eArtist')?.value || '').trim();
  if (!nm) { toast('O nome não pode ficar vazio', true); return; }
  if (c.rk === 'artist') r.to = nm; else { r.t = nm; if (ar) r.a = ar; }
  r.at = Date.now();
  closeModal(); saveRules(); rebuild(); render(); renderSheet(); toast('Regra atualizada.');
}
function exportRules() { return JSON.stringify({ app: 'soldier-charts', version: 1, exported: new Date().toISOString(), autoClean: settings.autoClean, rules, covers: CUST }, null, 2); }
function importRules(text) {
  let j; try { j = JSON.parse(text); } catch { toast('Arquivo inválido', true); return; }
  const r = j.rules || j; let n = 0;
  const full = j.app === 'soldier-charts' && j.rules;
  if (full) { for (const kind of ['artist', 'track', 'album']) rules[kind] = {}; if (typeof j.autoClean === 'boolean') { settings.autoClean = j.autoClean; saveSettings(); } }
  for (const kind of ['artist', 'track', 'album']) for (const [k, v] of Object.entries(r[kind] || {})) { if (v && typeof v === 'object') { rules[kind][k] = v; n++; } }
  let nc = 0; if (j.covers && typeof j.covers === 'object') { for (const [k, v] of Object.entries(j.covers)) if (typeof v === 'string' && /^(data:image\/|https:\/\/)/.test(v) && !CUST[k]) { CUST[k] = v; nc++; } if (nc) saveCust(); }
  saveRules(); rebuild(); render(); renderSheet(); toast(full ? `Regras trocadas pelas do backup: ${fmt(n)}.` : `${fmt(n)} regras importadas.`);
}

/* ---------- importação do arquivo do lastfmstats.com ---------- */
let syncing = false;
function bar(p, text) { $('#syncBar').hidden = false; $('#syncText').textContent = text; $('#syncFill').style.width = Math.round(p * 100) + '%'; }
const statsUrl = () => 'https://lastfmstats.com/user/' + encodeURIComponent(settings.user);
const MON = { jan: 0, feb: 1, fev: 1, mar: 2, apr: 3, abr: 3, may: 4, mai: 4, jun: 5, jul: 6, aug: 7, ago: 7, sep: 8, set: 8, oct: 9, out: 9, nov: 10, dec: 11, dez: 11 };
function toSec(v) {
  if (v == null || v === '') return 0;
  if (typeof v === 'object') v = v.uts ?? v['#text'] ?? '';
  if (typeof v === 'number' || /^\d+(\.\d+)?$/.test(String(v).trim())) { const n = +v; return Math.round(n > 1e11 ? n / 1000 : n); }
  const str = String(v).trim();
  const m = str.match(/^(\d{1,2})\s+([A-Za-zçÇ]{3})[a-z]*\.?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})/);
  if (m && MON[low(m[2])] !== undefined) return Math.round(Date.UTC(+m[3], MON[low(m[2])], +m[1], +m[4], +m[5]) / 1000);
  const d = Date.parse(str); return isNaN(d) ? 0 : Math.round(d / 1000);
}
function pushRow(out, mbs, t, a, r, l, mb) {
  t = toSec(t); a = String(a ?? '').trim(); r = String(r ?? '').trim(); l = String(l ?? '').trim();
  if (!t || !a || !r) return;
  out.push([t, a, r, l]);
  if (mb && l) mbs[low(a) + SEP + low(l)] = String(mb);
}
function parseJSON(text, mbs) {
  const j = JSON.parse(text), out = [];
  const list = Array.isArray(j) ? j : (j.scrobbles || j.tracks || j.data || j.recenttracks?.track || []);
  for (const x of list) {
    const a = x.artist?.['#text'] ?? x.artist?.name ?? x.artist, l = x.album?.['#text'] ?? x.album?.name ?? x.album;
    pushRow(out, mbs, x.date ?? x.timestamp ?? x.time ?? x.uts, a, x.track ?? x.name ?? x.title, typeof l === 'string' ? l : '', x.albumId ?? x.album?.mbid ?? x.albumMbid);
  }
  return out;
}
function csvRows(text, d) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === d) { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; if (row.some(x => x !== '')) rows.push(row); row = []; }
    else f += c;
  }
  row.push(f); if (row.some(x => x !== '')) rows.push(row);
  return rows;
}
function parseCSV(text, mbs) {
  const first = text.slice(0, Math.max(0, text.indexOf('\n')) || 400);
  const d = first.split(';').length > first.split(',').length ? ';' : first.includes('\t') && !first.includes(',') ? '\t' : ',';
  const rows = csvRows(text.replace(/^\uFEFF/, ''), d), out = [];
  if (!rows.length) return out;
  const h = rows[0].map(x => low(x).replace(/[^a-z]/g, ''));
  const find = (...n) => h.findIndex(x => n.includes(x));
  let ia = find('artist', 'artistname'), il = find('album', 'albumname'), it = find('track', 'title', 'name', 'trackname', 'song'), id = find('date', 'time', 'timestamp', 'uts', 'datetime', 'utctime', 'playedat'), im = find('albumid', 'albummbid', 'mbid'), start = 1;
  if (ia < 0 || it < 0) { ia = 0; il = 1; it = 2; id = 3; im = -1; start = 0; }
  for (let k = start; k < rows.length; k++) { const r = rows[k]; pushRow(out, mbs, r[id], r[ia], r[it], il >= 0 ? r[il] : '', im >= 0 ? r[im] : ''); }
  return out;
}
async function importFile(file) {
  if (!file || syncing) return;
  if (DEMO) { toast('Este é o modo de exemplo. Abra o app sem “?demo” para importar seus dados.'); return; }
  syncing = true; $('#syncBtn').classList.add('on');
  try {
    bar(0.1, 'Lendo o arquivo…');
    const text = await file.text();
    bar(0.35, 'Organizando os scrobbles…'); await sleep(40);
    const mbs = {};
    let rows;
    try { rows = /^\s*[[{]/.test(text) ? parseJSON(text, mbs) : parseCSV(text, mbs); }
    catch { throw new Error('Não reconheci esse arquivo. Use o JSON ou o CSV baixado no lastfmstats.com.'); }
    if (!rows.length) throw new Error('Não achei scrobbles nesse arquivo. Confira se é o JSON ou o CSV do lastfmstats.com.');
    bar(0.6, `Juntando ${fmt(rows.length)} scrobbles…`); await sleep(40);
    const key = r => r[0] + SEP + r[1] + SEP + r[2];
    const seen = new Set(RAW.map(key)), before = RAW.length;
    for (const r of rows) { const k = key(r); if (!seen.has(k)) { seen.add(k); RAW.push(r); } }
    RAW.sort((x, y) => x[0] - y[0]);
    Object.assign(MB, mbs);
    const added = RAW.length - before;
    INFO = { lastSync: Date.now(), total: RAW.length, added, file: file.name };
    bar(0.85, 'Salvando neste aparelho…');
    await saveStore();
    rebuild(); st.week = null; closeSheet(); render();
    cloudPull(true); toast(added ? `${fmt(added)} scrobbles novos. Regras aplicadas.` : 'Tudo em dia. Nenhum scrobble novo nesse arquivo.');
  } catch (e) {
    toast(e.message || 'Não deu para importar o arquivo.', true);
  } finally {
    syncing = false; $('#syncBtn').classList.remove('on'); $('#syncBar').hidden = true;
  }
}
function lastSyncText() {
  if (DEMO) return 'Modo de exemplo.';
  if (!INFO.lastSync) return 'Ainda não sincronizado.';
  const d = new Date(INFO.lastSync);
  return `Última importação: ${d.getDate()} ${MES[d.getMonth()]}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} · ${fmt(INFO.total || 0)} scrobbles`;
}
function stepsHtml() {
  const u = esc(settings.user);
  return `<ol class="steps">
    <li class="${st.s1 ? 'done' : ''}"><span class="n">${st.s1 ? '✓' : '1'}</span><div><b>Passo 1 · Sincronizar</b>
      <p>Abre o lastfmstats.com no seu perfil, e ele busca tudo no Last.fm. Na primeira vez leva uns 10 minutos; depois, só os scrobbles novos.</p>
      <a class="primary" href="${esc(statsUrl())}" target="_blank" rel="noopener" data-act="s1">Abrir lastfmstats.com</a></div></li>
    <li><span class="n">2</span><div><b>Passo 2 · Baixar</b>
      <p>Quando a barra de carregamento chegar ao fim, toque em <b>Browser</b> (deixa a próxima vez mais rápida) e depois em <b>JSON</b>. No iPhone, confirme em <b>Baixar</b>.</p></div></li>
    <li><span class="n">✓</span><div><b>Passo final · Importar</b>
      <p>Volte para cá e escolha o arquivo <b>lastfmstats-${u}.json</b>. O mais recente aparece no topo.</p>
      <label class="primary">Importar arquivo<input type="file" id="impFile" accept=".json,.csv,application/json,text/csv,text/plain" hidden></label></div></li>
  </ol>`;
}

/* ---------- avisos ---------- */
let toastT = 0;
function toast(msg, err) { const t = $('#toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, err ? 6000 : 3800); }

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button, [data-act]'); if (!b) return;
  if (b.dataset.tab) { st.tab = b.dataset.tab; saveUi(); location.hash = st.tab; render(); window.scrollTo(0, 0); return; }
  if (b.dataset.seg) {
    const v = b.dataset.v, s = b.dataset.seg;
    if (s === 'colkind') st.col.kind = v; else if (s === 'colgrid') st.col.grid = +v; else if (s === 'colfmt') st.col.fmt = v; else st[s] = v;
    saveUi(); render(); return;
  }
  if (b.dataset.year) { st.year = +b.dataset.year; render(); return; }
  if (b.dataset.edit) { const [ty, i] = b.dataset.edit.split(':'); openEdit(ty, +i); return; }
  if (b.dataset.sedit) { openScrobbleEdit(+b.dataset.sedit); return; }
  if (b.dataset.redit) { openRuleEdit(b.dataset.redit, b.dataset.k); return; }
  if (b.dataset.rdel) {
    if (b.dataset.ask !== '1') { b.dataset.ask = '1'; b.style.background = 'var(--down)'; b.style.color = '#fff'; b.setAttribute('aria-label', 'Toque de novo para apagar'); toast('Toque de novo para apagar a regra.'); return; }
    delete rules[b.dataset.rdel][b.dataset.k]; saveRules(); rebuild(); render(); renderSheet(); toast('Regra apagada.'); return;
  }
  switch (b.dataset.act) {
    case 'wprev': { const P = perInfo(); if (P.key) st[P.key] = Math.max(0, P.i - 1); render(); break; }
    case 'wnext': { const P = perInfo(); if (P.key) st[P.key] = Math.min(P.P - 1, P.i + 1); render(); break; }
    case 'live': { const P = perInfo(); if (P.key) st[P.key] = P.P - 1; render(); break; }
    case 'cmore': { const y = window.scrollY; st.more = !st.more; render(); if (!st.more) window.scrollTo(0, 0); else window.scrollTo(0, y); break; }
    case 'recall': st.recAll = !st.recAll; render(); break;
    case 'certall': st.certAll = !st.certAll; render(); break;
    case 'colsave': saveCollage(); break;
    case 'mclose': closeModal(); break;
    case 'msave': saveEdit(); break;
    case 'rsave': saveRuleEdit(); break;
    case 'covsearch': covSearchBox(b.dataset.k); setTimeout(() => $('#covRes')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); break;
    case 'covgo': covRun(b.dataset.k, ($('#covQ')?.value || '').trim()); break;
    case 'covpick': CUST[b.dataset.k] = b.dataset.u; saveCust().then(() => { refreshEdit(); toast('Capa trocada.'); }); break;
    case 'covreset': delete CUST[b.dataset.k]; saveCust().then(() => { refreshEdit(); toast('Capa automática de volta.'); }); break;
    case 'sclose': closeSheet(); break;
    case 'sback': openSheet('menu'); break;
    case 'scrobbles': case 'regras': case 'ajustes': openSheet(b.dataset.act); break;
    case 'ssave': {
      const user = ($('#sUser').value || '').trim();
      const userChanged = user && user !== settings.user;
      settings.user = user || settings.user;
      settings.weekStart = +$('#sWeek').value; settings.size = +$('#sSize').value;
      const rd = p => [0, 1, 2].map(k => Math.max(1, Math.round(+$('#' + p + k).value || 1)));
      const t = rd('cT'), l = rd('cL');
      if (t[0] <= t[1] && t[1] <= t[2]) settings.cert.t = t;
      if (l[0] <= l[1] && l[1] <= l[2]) settings.cert.l = l;
      saveSettings(); rebuild(); st.week = null; render(); closeSheet();
      toast(userChanged ? 'Ajustes salvos. Para trazer o histórico do novo usuário, apague os dados deste aparelho e importe o arquivo dele.' : 'Ajustes salvos.');
      break;
    }
    case 'sync': openSheet('sync'); break;
    case 's1': st.s1 = true; setTimeout(renderSheet, 400); break;
    case 'wipe':
      if (!st.wipeAsk) { st.wipeAsk = true; renderSheet(); break; }
      st.wipeAsk = false; RAW = []; MB = {}; INFO = {};
      txn('chunks', 'readwrite', s => s.clear()).then(() => txn('meta', 'readwrite', s => { s.clear(); s.put(CUST, 'cust'); })).catch(() => {});
      rebuild(); render(); closeSheet(); toast('Scrobbles apagados deste aparelho. As regras continuam salvas.');
      break;
    case 'rexport': { const blob = new Blob([exportRules()], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'soldier-charts-regras.json'; document.body.appendChild(a); a.click(); a.remove(); break; }
    case 'ghon': cloudConnect($('#ghTok')?.value); break;
    case 'ghoff': cloud.token = ''; LS.set('ghToken', ''); renderSheet(); toast('Desconectado. Este aparelho volta a só receber as regras.'); break;
    case 'ghpush': cloudPush().then(() => !cloud.err && toast('Regras enviadas.')); break;
    case 'ghpull': cloudPull().then(ch => { if (!ch && !cloud.err) toast('As regras já estão em dia.'); renderSheet(); }); break;
    case 'rcopy': navigator.clipboard?.writeText(exportRules()).then(() => toast('Regras copiadas.'), () => toast('Não deu para copiar.', true)); break;
  }
});
$('#syncBtn').addEventListener('click', () => openSheet('sync'));
$('#menuBtn').addEventListener('click', () => openSheet('menu'));
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!modal.hidden) closeModal(); else if (!sheet.hidden) closeSheet(); }
  if (e.key === 'Enter' && e.target.id === 'covQ') { e.preventDefault(); const g = $('[data-act=covgo]'); if (g) g.click(); return; }
  if (e.key === 'Enter' && !modal.hidden && e.target.tagName === 'INPUT') { editCtx?.kind === 'rule' ? saveRuleEdit() : saveEdit(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'weekSel') { const P = perInfo(); if (P.key) st[P.key] = +t.value; render(); }
  else if (t.id === 'colPeriod') { st.col.period = t.value; saveUi(); render(); }
  else if (t.id === 'colNames') { st.col.names = t.checked; saveUi(); drawCollage(); }
  else if (t.id === 'colPlays') { st.col.plays = t.checked; saveUi(); drawCollage(); }
  else if (t.id === 'acToggle') { settings.autoClean = t.checked; saveSettings(); saveRules(); rebuild(); render(); renderSheet(); toast(t.checked ? 'Limpeza automática ligada.' : 'Limpeza automática desligada.'); }
  else if (t.id === 'covFile' && t.files?.[0]) { setCover(t.dataset.k, t.files[0]); }
  else if (t.id === 'rimport' && t.files?.[0]) { t.files[0].text().then(importRules); }
  else if ((t.id === 'impFile' || t.id === 'impFile2') && t.files?.[0]) { importFile(t.files[0]); t.value = ''; }
});
document.addEventListener('input', e => { if (e.target.id === 'sq') { st.sq = e.target.value; fillScrobbles(); } });
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (['charts', 'recordes', 'certificados', 'yearend', 'colagem'].includes(h) && h !== st.tab) { st.tab = h; render(); } });

/* ---------- dados de exemplo (?demo) ---------- */
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function demoCover(title, artist) {
  const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d');
  const h = hash(title + artist) % 360, h2 = (h + 40 + hash(artist) % 120) % 360;
  g.fillStyle = `hsl(${h} 55% 28%)`; g.fillRect(0, 0, 300, 300);
  g.fillStyle = `hsl(${h2} 70% 62%)`;
  const shape = hash(title) % 3;
  if (shape === 0) { g.beginPath(); g.arc(210, 110, 90, 0, Math.PI * 2); g.fill(); }
  else if (shape === 1) { g.fillRect(0, 150, 300, 60); g.fillStyle = `hsl(${h2} 70% 75%)`; g.fillRect(0, 215, 300, 16); }
  else { g.beginPath(); g.moveTo(0, 300); g.lineTo(300, 60); g.lineTo(300, 300); g.closePath(); g.fill(); }
  return c.toDataURL('image/jpeg', 0.86);
}
function makeDemo() {
  const R = mulberry32(20261218), day = s => Math.floor(Date.parse(s + 'T12:00:00Z') / 864e5);
  const tail = (names, w = 0.5) => names.map((t, k) => [t, w * (1 - k * 0.06)]);
  const C = [
    ['Britney Spears', 'In the Zone', [['Everytime', 2.6], ['Toxic', 2.4], ['Breathe on Me', 1.2], ...tail(['Me Against the Music', 'Outrageous', 'Showdown'])], '2003-11-12', 0, 1],
    ['Britney Spears', 'Blackout', [['Piece of Me', 1.8], ['Gimme More', 1.8], ['Radar', 1.2], ...tail(['Break the Ice', 'Heaven on Earth', 'Get Naked (I Got a Plan)'])], '2007-10-25', 0, 1],
    ['Britney Spears', 'Circus', [['Womanizer', 1.2], ['Circus', 1.2], ...tail(['If U Seek Amy', 'Unusual You'])], '2008-12-02', 0, 1],
    ['Lady Gaga', 'Mayhem', [['Disease', 2, '2024-10-25', 30], ['Abracadabra', 2.4, '2025-02-03', 44], ['Garden Of Eden', 1.2, '', 20], ['Vanish Into You', 1.2, '', 18], ['Zombieboy', 0.8, '', 14], ...tail(['Perfect Celebrity', 'Killah', 'How Bad Do U Want Me', 'LoveDrug', 'Shadow of a Man', 'Blade of Grass'], 0.4)], '2025-03-07', 0, 60],
    ['Dua Lipa', 'Radical Optimism', [['Houdini', 1.6], ['Training Season', 1.6], ['Illusion', 1.2], ...tail(['End of an Era', 'These Walls', 'Whatcha Doing', 'French Exit'])], '2024-05-03', 0, 1],
    ['Sabrina Carpenter', "Short n' Sweet", [['Espresso', 1.8], ['Please Please Please', 1.8], ['Taste', 1.2], ...tail(['Bed Chem', 'Juno', 'Good Graces', 'Coincidence'])], '2024-08-23', 0, 1],
    ['Sabrina Carpenter', "Man's Best Friend", [['Manchild', 2, '2025-06-05', 40], ['Tears', 1.2, '', 28], ['My Man on Willpower', 0.6, '', 12]], '2025-08-29', 0, 50],
    ['Chappell Roan', 'The Rise and Fall of a Midwest Princess', [['Pink Pony Club', 1.8], ['HOT TO GO!', 1.2], ['Femininomenon', 1.2], ...tail(['Casual', 'Red Wine Supernova', 'Naked in Manhattan', 'Super Graphic Ultra Modern Girl'])], '2023-09-22', 0, 1],
    ['Chappell Roan', 'Good Luck, Babe!', [['Good Luck, Babe!', 1.8]], '2024-04-05', 0, 1],
    ['Chappell Roan', 'The Subway', [['The Subway', 1.2, '', 34]], '2025-07-31', 0, 45],
    ['Charli xcx', 'BRAT', [['360', 1.2], ['Apple', 1.2], ['Von dutch', 1.2], ...tail(['Club classics', 'Sympathy is a knife', 'Talk talk', '365', 'B2b'])], '2024-06-07', 0, 1],
    ['Taylor Swift', 'The Life of a Showgirl', [['The Fate of Ophelia', 1.8, '', 50], ['Opalite', 1.2, '', 28], ['Elizabeth Taylor', 1.2, '', 22], ['Father Figure', 0.8, '', 16], ...tail(['Wood', 'Actually Romantic', 'Ruin the Friendship', 'Eldest Daughter', 'Cancelled!', 'Honey'], 0.35)], '2025-10-03', 0, 40],
    ['Kylie Minogue', 'Tension', [['Padam Padam', 1.8], ['Tension', 1.2], ...tail(['Hold On to Now', 'Hands', 'One More Time'])], '2023-09-22', 0, 1],
    ['Ariana Grande', 'eternal sunshine', [['we can\'t be friends (wait for your love)', 1.2], ['yes, and?', 1.2], ...tail(['bye', 'the boy is mine', 'supernatural', 'true story'])], '2024-03-08', 0, 1],
    ['Beyoncé', 'COWBOY CARTER', [["TEXAS HOLD 'EM", 1.2], ['II MOST WANTED', 0.8], ...tail(['BODYGUARD', 'YA YA', '16 CARRIAGES'])], '2024-03-29', 0, 1],
    ['Anitta', 'Funk Generation', [['Funk Rave', 1.2], ['Joga Pra Lua', 0.6]], '2024-04-26', 0, 1]
  ];
  const tracks = [];
  for (const [a, l, ts, rel, , tau] of C) for (const [t, base, r2, hype] of ts) tracks.push({ a, l, t, base, rel: day(r2 || rel), hype: hype || 0, tau: tau || 1 });
  const start = day('2025-01-03'), now = Date.now() / 1000, end = Math.floor(now / 86400);
  const rows = [], noise = new Map();
  for (let d = start; d <= end; d++) {
    const wk = Math.floor(d / 7);
    const ws = tracks.map((tr, k) => {
      if (d < tr.rel) return 0;
      const key = wk * 100 + k; if (!noise.has(key)) noise.set(key, 0.45 + R() * 1.1);
      return (tr.base + tr.hype * Math.exp(-(d - tr.rel) / tr.tau)) * noise.get(key);
    });
    const sum = ws.reduce((s, x) => s + x, 0);
    const dow = new Date(d * 864e5).getUTCDay();
    const count = Math.round(26 + R() * 30 + (dow === 0 || dow === 6 ? 14 : 0));
    for (let q = 0; q < count; q++) {
      let x = R() * sum, k = 0; while (k < ws.length - 1 && (x -= ws[k]) > 0) k++;
      const tr = tracks[k];
      const t = d * 86400 + 11 * 3600 + Math.floor(R() * 15 * 3600);
      if (t > now) continue;
      let name = tr.t, album = tr.l;
      if (tr.t === 'Everytime' && R() < 0.35) name = 'Everytime (Radio Edit)';
      if (tr.t === 'Toxic' && R() < 0.2) name = 'Toxic - Remastered 2004';
      if (tr.l === 'In the Zone' && R() < 0.3) album = 'In The Zone';
      if (tr.t === 'Padam Padam' && R() < 0.25) name = 'Padam Padam (Extended Mix)';
      const artist = tr.a === 'Beyoncé' && R() < 0.3 ? 'Beyonce' : tr.a;
      rows.push([t, artist, name, album]);
    }
  }
  rows.sort((x, y) => x[0] - y[0]);
  RAW = rows;
  for (const [a, l] of C) { ART[low(a) + SEP + low(l)] = demoCover(l, a); if (a === 'Beyoncé') ART['beyonce' + SEP + low(l)] = ART[low(a) + SEP + low(l)]; }
  if (!countRules()) {
    rules.artist.beyonce = { to: 'Beyoncé', from: 'Beyonce', at: Date.now() - 2e5 };
    rules.track['kylie minogue' + SEP + 'padam padam (extended mix)'] = { a: 'Kylie Minogue', t: 'Padam Padam', from: { a: 'Kylie Minogue', t: 'Padam Padam (Extended Mix)' }, at: Date.now() - 1e5 };
    saveRules();
  }
  INFO = { lastSync: Date.now(), maxT: rows.length ? rows[rows.length - 1][0] : 0, total: rows.length };
}

/* ---------- início ---------- */
(async () => {
  const h = location.hash.slice(1);
  if (['charts', 'recordes', 'certificados', 'yearend', 'colagem'].includes(h)) st.tab = h;
  if (DEMO) { try { await document.fonts.load('700 24px "Inter Tight"'); } catch { /* ok */ } makeDemo(); }
  else { try { await loadStore(); } catch { RAW = []; } }
  rebuild(); render();
  if (!DEMO) { cloudPull(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - cloud.pulled > 30000) cloudPull(); }); }
})();
})();
