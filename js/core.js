/* =====================================================================
   RAPIDE & CURIEUX — noyau : outils, bibliothèque de cartes, synchro,
   navigation et écrans d'accueil.
   ===================================================================== */

/* ---------- outils ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const clone = o => JSON.parse(JSON.stringify(o));
function rid(n) { const a = 'abcdefghijkmnpqrstuvwxyz23456789'; let s = ''; const r = crypto.getRandomValues(new Uint8Array(n)); for (const x of r) s += a[x % a.length]; return s; }
function code4() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let s = ''; const r = crypto.getRandomValues(new Uint8Array(4)); for (const x of r) s += a[x % a.length]; return s; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2800); }
let actx = null;
function beep(f, d, type) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.type = type || 'square'; o.frequency.value = f; g.gain.setValueAtTime(.07, actx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + d); o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + d); } catch (e) {} }
function buzz(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }
let wl = null;
async function wake() { try { if ('wakeLock' in navigator) wl = await navigator.wakeLock.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (inGame()) wake(); Sync.pull(); } });
function confetti(n) {
  const fx = $('#fx'), cols = ['#ffd02b', '#1d4fd8', '#ff4122', '#ffffff', '#111111'];
  for (let i = 0; i < (n || 80); i++) { const e = document.createElement('i'); e.style.left = Math.random() * 100 + 'vw'; e.style.background = cols[i % cols.length]; e.style.borderRadius = i % 3 === 0 ? '50%' : '0'; e.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; e.style.animationDelay = Math.random() * .5 + 's'; fx.appendChild(e); setTimeout(() => e.remove(), 4200); }
}
function countdown(after) {
  const o = document.createElement('div'); o.className = 'cd'; document.body.appendChild(o);
  ['3', '2', '1'].forEach((n, i) => setTimeout(() => { o.innerHTML = `<span>${n}</span>`; beep(400 + i * 120, .12); buzz(30); }, i * 620));
  setTimeout(() => { o.remove(); beep(990, .25, 'triangle'); buzz([60, 40, 60]); after && after(); }, 3 * 620);
}
const COLOR_NAMES = {y: 'Jaune', r: 'Rouge', b: 'Bleu', w: 'Blanc'};
const PATH_NAMES = {potes: 'Entre potes', date: 'Partie'};

/* ---------- identité ---------- */
let tabId = null; try { tabId = sessionStorage.getItem('rc_id'); if (!tabId) { tabId = rid(10); sessionStorage.setItem('rc_id', tabId); } } catch (e) { tabId = rid(10); }
const me = {id: tabId, name: store.get('rc_name', '')};
function readName(optional) {
  const i = $('#name'); const n = (i ? i.value : me.name || '').trim().slice(0, 16);
  if (!n) { if (!optional) { toast('Entre ton prénom'); i && i.focus(); } return null; }
  me.name = n; store.set('rc_name', n); return n;
}

/* =====================================================================
   BIBLIOTHÈQUE : catégories, cartes, parties préparées
   ===================================================================== */
const Lib = {
  d: null,
  load() {
    let x = store.get('rc_lib', null);
    if (!x || !Array.isArray(x.cats) || !Array.isArray(x.cards)) { x = clone(window.RC_DEFAULT); x.upd = 0; }
    if (!Array.isArray(x.preps)) x.preps = [];
    this.d = x;
    this.migre();
  },
  migre() { let ch = false; for (const c of this.d.cats) if (c.id === 'date' && c.name === 'Date') { c.name = 'Partie'; ch = true; } for (const p of this.d.preps) if (/^Date n°/.test(p.name)) { p.name = p.name.replace(/^Date/, 'Partie'); ch = true; } if (ch) this.save(); },
  save() { this.d.upd = Date.now(); store.set('rc_lib', this.d); Sync.later(); },
  replace(data, upd) { if (!data || !Array.isArray(data.cats) || !Array.isArray(data.cards)) return false; if (!Array.isArray(data.preps)) data.preps = []; data.upd = upd || data.upd || Date.now(); this.d = data; store.set('rc_lib', this.d); this.migre(); return true; },
  cat(id) { return this.d.cats.find(c => c.id === id) || null; },
  cards(catId) { return this.d.cards.filter(c => (c.cat || '') === (catId || '')); },
  card(id) { return this.d.cards.find(c => c.id === id) || null; },
  count(catId) { let n = 0; for (const c of this.d.cards) if ((c.cat || '') === (catId || '')) n++; return n; },
  forPath(path) { return this.d.cats.filter(c => (c.paths || []).includes(path)); },
  addCat(o) { const c = {id: 'u' + rid(7), name: o.name || 'Nouvelle catégorie', color: o.color || 'y', kind: o.kind || 'choix', paths: o.paths || ['potes', 'date']}; this.d.cats.push(c); this.save(); return c; },
  updCat(id, o) { const c = this.cat(id); if (!c) return; Object.assign(c, o); this.save(); },
  delCat(id) { for (const c of this.d.cards) if (c.cat === id) c.cat = ''; this.d.cats = this.d.cats.filter(c => c.id !== id); this.save(); },
  addCard(o) { const c = {id: 'u' + rid(8), cat: o.cat || '', q: o.q || '', a: o.a || '', b: o.b || ''}; this.d.cards.push(c); this.save(); return c; },
  updCard(id, o) { const c = this.card(id); if (!c) return; Object.assign(c, o); this.save(); },
  delCard(id) { this.d.cards = this.d.cards.filter(c => c.id !== id); for (const p of this.d.preps) { p.cards = p.cards.filter(x => x !== id); if (p.ans) delete p.ans[id]; } this.save(); },
  kindOf(card) { const c = this.cat(card.cat); return c ? c.kind : (card.a === 'OUI' && card.b === 'NON' ? 'possible' : 'choix'); },
  /* carte transmise au jeu (autonome : les autres téléphones n'ont pas besoin de la bibliothèque) */
  game(card) {
    const c = this.cat(card.cat) || {name: 'À classer', color: 'w', kind: 'choix'};
    const k = c.kind === 'possible' ? 'possible' : 'choix';
    return {id: card.id, k, q: card.q || '', a: k === 'possible' ? 'OUI' : card.a, b: k === 'possible' ? 'NON' : card.b, col: c.color || 'y', cn: c.name};
  },
  /* tirage : cartes encore jamais vues en premier */
  deck(catIds, nb) {
    const used = new Set(store.get('rc_used', []));
    const fresh = [], old = [];
    for (const c of this.d.cards) if (catIds.includes(c.cat) && c.a && c.b) (used.has(c.id) ? old : fresh).push(c);
    let d = shuffle(fresh).concat(shuffle(old));
    if (nb) d = d.slice(0, nb);
    return d.map(c => this.game(c));
  },
  markUsed(id) { const u = store.get('rc_used', []); u.push(id); store.set('rc_used', u.slice(-600)); },
  prep(id) { return this.d.preps.find(p => p.id === id) || null; },
  prepDeck(p) { return p.cards.map(id => this.card(id)).filter(Boolean).map(c => this.game(c)); },
  resetDefault() {
    const def = clone(window.RC_DEFAULT);
    const mine = this.d.cards.filter(c => c.id[0] === 'u');
    const myCats = this.d.cats.filter(c => c.id[0] === 'u');
    def.cats = def.cats.concat(myCats); def.cards = def.cards.concat(mine); def.preps = this.d.preps;
    this.d = def; this.save();
  }
};

/* =====================================================================
   SYNCHRO EN LIGNE (Supabase) — optionnelle
   Sans configuration, tout reste enregistré sur le téléphone.
   ===================================================================== */
const Sync = {
  state: 'off', msg: '', t: null, busy: false,
  cfg() { const c = window.RC_SUPABASE || {}; return c.url && c.key ? c : null; },
  code() { let c = store.get('rc_libcode', ''); if (!c) { c = rid(4) + '-' + rid(4); store.set('rc_libcode', c); } return c; },
  setCode(c) { store.set('rc_libcode', c); },
  h() { const c = this.cfg(); return {'apikey': c.key, 'Authorization': 'Bearer ' + c.key, 'Content-Type': 'application/json'}; },
  url(q) { return this.cfg().url.replace(/\/$/, '') + '/rest/v1/rc_bibliotheque' + (q || ''); },
  set(s, m) { this.state = s; this.msg = m || ''; const e = $('#syncst'); if (e) e.outerHTML = syncBadge(); },
  async pull(force) {
    if (!this.cfg() || this.busy || !navigator.onLine) { if (!this.cfg()) this.state = 'off'; return; }
    this.busy = true; this.set('busy', 'Synchro…');
    try {
      const r = await fetch(this.url('?id=eq.' + encodeURIComponent(this.code()) + '&select=data,updated'), {headers: this.h()});
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const rows = await r.json();
      const row = rows && rows[0];
      if (row && row.data && (force || +row.updated > +(Lib.d.upd || 0))) {
        Lib.replace(row.data, +row.updated); this.busy = false; this.set('ok', 'À jour');
        if (!inGame()) render(true);
        return;
      }
      this.busy = false;
      if (!row || +row.updated < +(Lib.d.upd || 0)) await this.push(); else this.set('ok', 'À jour');
    } catch (e) { this.busy = false; this.set('ko', 'Hors ligne — enregistré sur le téléphone'); }
  },
  later() { if (!this.cfg()) return; clearTimeout(this.t); this.t = setTimeout(() => this.push(), 1200); },
  async push() {
    if (!this.cfg() || !navigator.onLine) return;
    this.set('busy', 'Envoi…');
    try {
      const r = await fetch(this.url('?on_conflict=id'), {method: 'POST', headers: Object.assign(this.h(), {'Prefer': 'resolution=merge-duplicates,return=minimal'}), body: JSON.stringify({id: this.code(), data: Lib.d, updated: Lib.d.upd || Date.now()})});
      if (!r.ok) throw new Error('HTTP ' + r.status);
      this.set('ok', 'Enregistré en ligne');
    } catch (e) { this.set('ko', 'Pas envoyé — réessai plus tard'); }
  }
};
window.addEventListener('online', () => Sync.pull());
setInterval(() => { if (!inGame()) Sync.pull(); }, 60000);
function syncBadge() {
  if (!Sync.cfg()) return `<span id="syncst" class="sync"><span class="d"></span>Enregistré sur ce téléphone</span>`;
  return `<span id="syncst" class="sync"><span class="d ${Sync.state === 'ok' ? 'ok' : Sync.state === 'ko' ? 'ko' : Sync.state === 'busy' ? 'busy' : ''}"></span>${esc(Sync.msg || 'Synchro en ligne')}</span>`;
}

/* =====================================================================
   NAVIGATION
   ===================================================================== */
const V = {};          // écrans hors partie : V.nom(params) -> html
const act = {};        // actions : data-a="nom" data-v="valeur"
let nav = {v: 'home', p: {}};
let lastHtml = '';
function go(v, p) { nav = {v, p: p || {}}; lastHtml = ''; render(); window.scrollTo(0, 0); }
function inGame() { return !!(window.role || window.Loc); }
function render(force) {
  if (force) lastHtml = '';
  let html;
  document.body.classList.toggle('full', !!(window.Loc && Loc.mirror && Loc.phase !== 'setup'));
  if (window.role) html = onlineView();
  else if (window.Loc) html = localView();
  else html = (V[nav.v] || V.home)(nav.p);
  const sig = html.replace(/ pop| st"|flip/g, '');
  if (sig === lastHtml) return;
  lastHtml = sig;
  const keep = keepInputs();
  $('#app').innerHTML = html;
  restoreInputs(keep);
  $('#quit').innerHTML = inGame() ? `<button class="qbtn" data-a="quit">Quitter</button>` : (nav.v !== 'home' ? `<button class="qbtn" data-a="home">Accueil</button>` : '');
  if (window.Net) Net.upd();
  afterRender();
}
/* garde le texte tapé et le focus quand l'écran se redessine */
function keepInputs() {
  const k = {}; document.querySelectorAll('#app input[id], #app textarea[id], #app select[id]').forEach(e => { k[e.id] = e.value; });
  const a = document.activeElement; return {v: k, f: a && a.id ? a.id : null};
}
function restoreInputs(k) {
  for (const id in k.v) { const e = document.getElementById(id); if (e && e.dataset.keep !== 'no' && e.value === '' && k.v[id] !== '') e.value = k.v[id]; }
  if (k.f) { const e = document.getElementById(k.f); if (e) { e.focus(); try { const l = e.value.length; e.setSelectionRange && e.setSelectionRange(l, l); } catch (x) {} } }
}
const afterHooks = [];
function afterRender() { for (const f of afterHooks) try { f(); } catch (e) { console.error(e); } }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  if (actx && actx.state === 'suspended') actx.resume();
  const f = act[b.dataset.a]; if (f) { e.preventDefault(); f(b.dataset.v, b, e); }
});
document.addEventListener('change', e => {
  const b = e.target.closest('[data-c]'); if (!b) return;
  const f = act[b.dataset.c]; if (f) f(b.value, b, e);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.dataset) return;
  const f = act[e.target.dataset.enter]; if (f) { e.preventDefault(); f(e.target.value, e.target); }
});

act.home = () => go('home');
act.back = v => go(v || 'home');
act.go = v => go(v);

/* ---------- formes décoratives ---------- */
function shapes(seed) {
  return `
  <div class="deco circle" style="width:150px;height:150px;background:var(--r);top:-6px;right:-34px"></div>
  <div class="deco" style="width:120px;height:170px;background:var(--b);top:70px;left:-40px;transform:rotate(-12deg)"></div>
  <div class="deco tri" style="border-left:46px solid transparent;border-right:46px solid transparent;border-bottom:78px solid var(--y);bottom:-6px;right:24px;transform:rotate(14deg)"></div>
  <svg class="deco" style="left:52%;top:4px;width:120px;height:44px" viewBox="0 0 120 44"><path d="M4 30 Q19 4 34 24 T64 22 T94 20 T118 14" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>`;
}
function logo(small) {
  return `<div class="poster" style="${small ? 'padding:14px 0 4px;margin-bottom:10px' : ''}">${small ? '' : shapes()}
    <div class="logo"><span class="l1" style="${small ? 'font-size:48px' : ''}">RAPIDE</span><span class="amp" style="${small ? 'font-size:46px' : ''}">&amp;</span> <span class="l2" style="${small ? 'font-size:44px' : ''}">curieux</span></div></div>`;
}

/* ---------- accueil ---------- */
function urlRoom() { const m = location.search.match(/[?&]room=([A-Za-z]{4})/) || location.hash.match(/^#([A-Za-z]{4})$/); return m ? m[1].toUpperCase() : null; }
V.home = () => {
  const room = urlRoom();
  if (room) return `${logo()}
    <p class="tag">On t'invite à une partie. <i>Prêt(e) ?</i></p>
    <label class="f" for="name">Ton prénom</label><input id="name" placeholder="Ton prénom" maxlength="16" value="${esc(me.name)}" autocomplete="off">
    <input id="code" type="hidden" value="${room}">
    <button class="btn big y" data-a="join">Rejoindre la partie ${room}</button>
    <button class="btn ghost" data-a="clearRoom">Non merci, aller à l'accueil</button>`;
  const h = store.get('rc_host'), l = store.get('rc_last'), lc = store.get('rc_local');
  const canResume = h && Date.now() - h.t < 8 * 3600e3 && h.S && h.S.phase !== 'end';
  const canRejoin = l && Date.now() - l.t < 8 * 3600e3;
  const canLocal = lc && Date.now() - lc.t < 12 * 3600e3 && lc.L && lc.L.phase !== 'end';
  return `${logo()}
  <p class="tag">Deux choix. Une seule réponse. <i>Pas le temps de réfléchir !</i></p>
  <label class="f" for="name">Ton prénom</label>
  <input id="name" placeholder="Ton prénom" maxlength="16" value="${esc(me.name)}" autocomplete="off">
  <div class="paths">
    <button class="path potes" data-a="pathPotes">
      <div class="shape" style="width:110px;height:110px;border-radius:50%;background:var(--r);top:-30px;right:-30px"></div>
      <div class="shape" style="width:0;height:0;border-left:30px solid transparent;border-right:30px solid transparent;border-bottom:52px solid var(--b);top:18px;left:12px;transform:rotate(-16deg)"></div>
      <b>ENTRE<br><i>potes</i></b><span>Chacun son téléphone, tout le monde joue.</span></button>
    <button class="path date" data-a="pathDate">
      <div class="shape" style="width:120px;height:58px;background:var(--y);top:10px;right:-24px;transform:rotate(18deg)"></div>
      <div class="shape" style="width:56px;height:56px;border-radius:50%;background:var(--r);top:22px;left:14px"></div>
      <b>LA<br><i>partie</i></b><span>À deux : face à face ou chacun son téléphone.</span></button>
  </div>
  ${canResume ? `<button class="btn b" data-a="resume">Reprendre ma partie ${h.S.code}</button>` : ''}
  ${canLocal ? `<button class="btn b" data-a="localResume">Reprendre le face-à-face</button>` : ''}
  <div class="sep">— REJOINDRE UNE PARTIE —</div>
  <div class="row"><input id="code" class="code-in grow" placeholder="CODE" maxlength="4" autocomplete="off" autocapitalize="characters" data-enter="join"><button class="btn b" data-a="join">Go</button></div>
  ${canRejoin ? `<button class="btn mini" data-a="rejoin">Revenir dans la partie ${l.code}</button>` : ''}
  <div class="stripes"><i></i><i></i><i></i><i></i><i></i></div>
  <div class="links">
    <button class="btn y" data-a="go" data-v="lib">🗂️ Mes cartes</button>
    <button class="btn" data-a="go" data-v="preps">📝 Préparer une partie</button>
  </div>
  <button class="btn ghost" data-a="screen" style="font-size:14px">📺 Afficher une partie sur un écran (entre le code d'abord)</button>
  <p class="small">${Lib.d.cards.length} cartes · ${Lib.d.cats.length} catégories · ${syncBadge()}</p>`;
};
act.pathDate = () => { readName(true); go('date'); };
act.clearRoom = () => { history.replaceState(null, '', location.pathname); go('home'); };

/* ---------- parcours « Partie » (à deux) ---------- */
V.date = () => {
  const preps = Lib.d.preps.filter(p => p.path === 'date');
  return `<button class="back" data-a="home">← Accueil</button>
  <h2 class="t">LA <i>partie</i></h2>
  <p class="sub">Chaque carte : tu choisis pour toi, <b>et</b> tu devines ce que l'autre a choisi. +1 point par bonne devinette.</p>
  <label class="f" for="name">Ton prénom</label><input id="name" placeholder="Ton prénom" maxlength="16" value="${esc(me.name)}" autocomplete="off">
  <button class="btn big b" data-a="localSetup" data-v="mirror">📱 Face à face, un seul téléphone<small>L'écran se coupe en deux, chacun son côté.</small></button>
  <button class="btn big y" data-a="createDate">📲 Chacun son téléphone<small>L'autre scanne un QR code (marche en 4G).</small></button>
  <button class="btn big" data-a="go" data-v="preps">📝 Préparer à l'avance<small>Choisir les cartes, répondre avant, et ne faire jouer que l'autre.</small></button>
  ${preps.length ? `<h3>Mes parties préparées</h3>${preps.map(prepRow).join('')}` : ''}`;
};

/* ---------- démarrage ---------- */
function boot() {
  Lib.load();
  render();
  Sync.pull();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
