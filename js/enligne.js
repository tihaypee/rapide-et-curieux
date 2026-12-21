/* =====================================================================
   PARTIES EN LIGNE (chacun son téléphone)
   Le téléphone qui crée la partie est « l'hôte » : il tire les cartes et
   compte les points. Les messages passent par deux serveurs MQTT publics
   en parallèle (marche en wifi comme en 4G).
   ===================================================================== */
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const Net = {
  clients: [], seen: new Set(), handlers: {}, base: '', onConnect: null,
  start(code) {
    this.stop(); this.base = 'rapidecurieux/v4/' + code + '/';
    if (!window.mqtt) { toast('Pas de connexion internet : impossible de jouer à plusieurs téléphones.'); return; }
    for (const url of BROKERS) {
      try {
        const c = mqtt.connect(url, {clientId: 'rc_' + rid(12), clean: true, connectTimeout: 9000, reconnectPeriod: 2500, keepalive: 25});
        c.on('connect', () => { c.subscribe(this.base + '#', {qos: 1}); this.upd(); this.onConnect && this.onConnect(); });
        c.on('close', () => this.upd()); c.on('offline', () => this.upd()); c.on('error', () => {});
        c.on('message', (t, p) => this.msg(t, p));
        this.clients.push(c);
      } catch (e) {}
    }
    this.upd();
  },
  ok() { return this.clients.some(c => c.connected); },
  upd() { const n = $('#net'); if (!n) return; n.className = !role ? 'off' : (this.ok() ? 'ok' : 'ko'); },
  msg(topic, payload) {
    let d; try { d = JSON.parse(payload.toString()); } catch (e) { return; }
    if (!d || !d.mid || this.seen.has(d.mid)) return;
    this.seen.add(d.mid); if (this.seen.size > 3000) this.seen = new Set([...this.seen].slice(-800));
    const k = topic.slice(this.base.length); const h = this.handlers[k]; if (h) h(d);
  },
  pub(kind, data, retain) {
    const o = Object.assign({}, data, {mid: rid(12)}); const s = JSON.stringify(o);
    for (const c of this.clients) if (c.connected) c.publish(this.base + kind, s, {qos: 1, retain: !!retain});
  },
  stop() { for (const c of this.clients) { try { c.end(true); } catch (e) {} } this.clients = []; this.upd(); }
};
setInterval(() => Net.upd(), 2000);

var role = null;      // 'host' | 'player' | 'screen'
let st = null;        // état reçu (joueur / écran)
let S = null, H = null; // état de l'hôte (S = public, H = privé)
let myAns = {};
let lastAnim = '', lastPop = '', joinedAt = 0, timers = [];
const BASE_URL = window.RC_URL || location.href.split('#')[0].split('?')[0];
const joinUrl = c => BASE_URL + '?room=' + c;
const cur = () => role === 'host' ? S : st;
const pname = (s, id) => { const p = s.players.find(x => x.id === id); return p ? p.name : '?'; };
const rkey = s => s.round + '|' + (s.q ? s.q.id : '');
const isDate = s => s.mode === 'date';

/* ---------------- HÔTE ---------------- */
function pushState() { S.v++; store.set('rc_host', {S, H, t: Date.now()}); Net.pub('state', S, true); render(); }
function startHost(path, saved) {
  role = 'host'; wake();
  if (saved) {
    S = saved.S; H = saved.H; H.seen = {};
    const mp = S.players.find(p => p.host);
    if (mp && mp.id !== me.id) {
      if (H.answers[mp.id]) { H.answers[me.id] = H.answers[mp.id]; delete H.answers[mp.id]; }
      S.answered = S.answered.map(x => x === mp.id ? me.id : x); if (S.target === mp.id) S.target = me.id; mp.id = me.id;
    }
    if (mp) { mp.name = me.name; mp.on = 1; }
  } else {
    let cats = Lib.forPath(path).map(c => c.id);
    if (path === 'date' && cats.includes('date')) cats = ['date'];
    S = {sid: rid(8), v: 0, code: code4(), path, phase: 'lobby', mode: path === 'date' ? 'date' : 'donner', cats, nb: 20, total: 0, round: 0,
      q: null, target: null, players: [{id: me.id, name: me.name, score: 0, on: 1, host: 1}], answered: [], answers: null, kicked: [], full: [], tc: null, winners: [], end: null, prep: null, auto: false};
    H = {answers: {}, deck: [], di: 0, hist: [], seen: {}, auto: null};
  }
  Net.handlers = {in: hostIn};
  Net.onConnect = () => Net.pub('state', S, true);
  Net.start(S.code);
  timers.push(setInterval(hostTick, 4000));
  pushState();
}
function hostIn(d) {
  if (!S || !d.pid || d.pid === me.id) return;
  H.seen[d.pid] = Date.now();
  let p = S.players.find(x => x.id === d.pid), ch = false;
  if (d.k === 'join') {
    if (S.kicked.includes(d.pid)) return;
    const name = String(d.name || 'Joueur').trim().slice(0, 16) || 'Joueur';
    if (!p) {
      if (isDate(S) && S.players.length >= 2) { if (!S.full.includes(d.pid)) { S.full.push(d.pid); pushState(); } return; }
      S.players.push({id: d.pid, name, score: 0, on: 1}); ch = true;
    } else { if (p.name !== name) { p.name = name; ch = true; } if (!p.on) { p.on = 1; ch = true; } }
    if (ch) pushState(); else Net.pub('state', S, true);
    return;
  }
  if (!p) return;
  if (!p.on) { p.on = 1; ch = true; }
  if (d.k === 'ans') {
    const okFmt = isDate(S) ? /^[ab][ab]$/.test(d.c) : (d.c === 'a' || d.c === 'b');
    if (S.phase === 'question' && d.r === S.round && d.q === S.q.id && okFmt) {
      if (H.answers[d.pid] !== d.c) { H.answers[d.pid] = d.c; ch = true; }
      if (!S.answered.includes(d.pid)) { S.answered.push(d.pid); ch = true; }
    }
  } else if (d.k === 'leave') { p.on = 0; ch = true; }
  if (ch) { pushState(); checkAll(); }
}
function hostTick() {
  if (!S) return; let ch = false; const now = Date.now();
  for (const p of S.players) {
    if (p.id === me.id) continue;
    if (p.on && now - (H.seen[p.id] || 0) > 28000) { p.on = 0; ch = true; }
  }
  if (ch) { pushState(); checkAll(); }
  else if (Net.ok() && Math.random() < .25) Net.pub('state', S, true);
}
function needed() { return S.players.filter(p => p.on).map(p => p.id); }
function checkAll() {
  if (S.phase !== 'question') return;
  const n = needed(); if (!n.length) return;
  if (isDate(S) && S.players.length < 2) return;
  if (n.every(id => H.answers[id])) { const r = S.round, k = S.q.id; setTimeout(() => { if (S.phase === 'question' && S.round === r && S.q.id === k) hostReveal(); }, 700); }
}
function hostStart() {
  const p = S.prep ? Lib.prep(S.prep.id) : null;
  if (p) { H.deck = Lib.prepDeck(p); H.auto = (isDate(S) && p.ans && Object.keys(p.ans).length) ? p.ans : null; }
  else { H.deck = Lib.deck(S.cats, 0); H.auto = null; }
  if (!H.deck.length) { toast('Aucune carte dans cette sélection'); return; }
  H.di = 0;
  S.auto = !!H.auto;
  S.total = p ? H.deck.length : (S.nb ? Math.min(S.nb, H.deck.length) : H.deck.length);
  S.round = 0; S.end = null; H.hist = []; S.players.forEach(x => x.score = 0);
  newRound();
}
function nextQ() { const q = H.deck[H.di++ % H.deck.length]; Lib.markUsed(q.id); return q; }
function newRound() {
  S.round++; S.q = nextQ(); H.answers = {}; S.answered = []; S.answers = null; S.tc = null; S.winners = [];
  if (S.mode === 'deviner') { const on = S.players.filter(p => p.on); S.target = on.length ? on[(S.round - 1) % on.length].id : me.id; } else S.target = null;
  if (H.auto) { const a = H.auto[S.q.id]; if (a) { H.answers[me.id] = a + '-'; S.answered.push(me.id); } }
  S.phase = 'question'; pushState(); checkAll();
}
function hostSkip() {
  S.q = nextQ(); H.answers = {}; S.answered = [];
  if (H.auto) { const a = H.auto[S.q.id]; if (a) { H.answers[me.id] = a + '-'; S.answered.push(me.id); } }
  pushState();
}
function hostReveal() {
  if (S.phase !== 'question') return;
  S.answers = Object.assign({}, H.answers); S.winners = []; S.tc = null;
  if (S.mode === 'deviner') {
    const tc = S.answers[S.target]; S.tc = tc || null;
    if (tc) for (const p of S.players) if (p.id !== S.target && S.answers[p.id] === tc) { p.score++; S.winners.push(p.id); }
  } else if (isDate(S)) {
    const [p1, p2] = S.players;
    if (p1 && p2) for (const [a, b] of [[p1, p2], [p2, p1]]) {
      const x = S.answers[a.id], y = S.answers[b.id];
      if (x && y && x[1] !== '-' && x[1] === y[0]) { a.score++; S.winners.push(a.id); }
    }
  }
  H.hist.push({q: S.q, ans: S.answers});
  S.phase = 'reveal'; pushState();
}
function hostNext() { if (S.round >= S.total) hostEnd(); else newRound(); }
function hostEnd() {
  const ps = S.players, pairs = [];
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    let both = 0, same = 0;
    for (const h of H.hist) { const a = h.ans[ps[i].id], b = h.ans[ps[j].id]; if (a && b) { both++; if (a[0] === b[0]) same++; } }
    if (both) pairs.push({a: ps[i].name, b: ps[j].name, pct: Math.round(100 * same / both), n: both});
  }
  pairs.sort((x, y) => y.pct - x.pct);
  S.end = {pairs, rounds: H.hist.length, hist: isDate(S) ? H.hist.slice(-60) : null}; S.phase = 'end'; pushState();
}
function hostLobby() { S.phase = 'lobby'; S.round = 0; S.q = null; S.answers = null; S.answered = []; S.end = null; S.players.forEach(p => p.score = 0); pushState(); }

/* ---------------- JOUEUR / ÉCRAN ---------------- */
function onState(d) {
  if (role === 'host') return;
  if (st && d.sid === st.sid && d.v <= st.v) return;
  st = d; render();
}
function sendJoin() { Net.pub('in', {k: 'join', pid: me.id, name: me.name}); }
function myCode(s) { const m = myAns[rkey(s)]; if (!m) return null; if (isDate(s)) return m.s && m.g ? m.s + m.g : null; return m; }
function startPlayer(code) {
  role = 'player'; st = null; joinedAt = Date.now(); wake();
  store.set('rc_last', {code, t: Date.now()});
  Net.handlers = {state: onState};
  Net.onConnect = () => sendJoin();
  Net.start(code);
  let n = 0;
  timers.push(setInterval(() => {
    if (!Net.ok()) return; n++;
    if (!st || !st.players.find(p => p.id === me.id)) { sendJoin(); return; }
    const c = myCode(st);
    if (st.phase === 'question' && c && !st.answered.includes(me.id)) Net.pub('in', {k: 'ans', pid: me.id, r: st.round, q: st.q.id, c});
    else if (n % 2 === 0) Net.pub('in', {k: 'hb', pid: me.id});
  }, 4000));
  timers.push(setInterval(() => { if (!st) render(true); }, 3000));
  render();
}
function startScreen(code) {
  role = 'screen'; st = null; joinedAt = Date.now(); wake(); document.body.classList.add('tv');
  Net.handlers = {state: onState}; Net.onConnect = null; Net.start(code);
  timers.push(setInterval(() => { if (!st) render(true); }, 3000));
  render();
}
function leaveOnline() {
  if (role === 'player' && Net.ok()) Net.pub('in', {k: 'leave', pid: me.id});
  if (role === 'host') store.del('rc_host');
  setTimeout(() => Net.stop(), 300);
  timers.forEach(clearInterval); timers = [];
  role = null; st = null; S = null; H = null; myAns = {};
  document.body.classList.remove('tv');
  history.replaceState(null, '', location.pathname);
  go('home');
}

/* ---------------- ACTIONS ---------------- */
function readCode() { const i = $('#code'); const c = ((i && i.value) || urlRoom() || '').trim().toUpperCase(); return /^[A-Z]{4}$/.test(c) ? c : null; }
Object.assign(act, {
  pathPotes() { if (readName()) startHost('potes'); },
  createDate() { if (readName()) startHost('date'); },
  resume() { const h = store.get('rc_host'); if (h && readName()) startHost(h.S.path || 'potes', h); },
  join() { const c = readCode(); if (!c) { toast('Entre le code de la partie (4 lettres)'); return; } if (readName()) startPlayer(c); },
  rejoin() { const l = store.get('rc_last'); if (l && readName()) startPlayer(l.code); },
  screen() { const c = readCode(); if (!c) { toast('Entre d\'abord le code de la partie, puis appuie sur « Écran »'); return; } startScreen(c); },
  mode(v) { if (S.phase === 'lobby') { S.mode = v; pushState(); } },
  cat(v) { if (S.phase !== 'lobby') return; const i = S.cats.indexOf(v); if (i >= 0) { if (S.cats.length > 1) S.cats.splice(i, 1); else toast('Garde au moins une catégorie'); } else S.cats.push(v); pushState(); },
  nb(v) { S.nb = +v; pushState(); },
  usePrep(v) { if (S.phase !== 'lobby') return; const p = v ? Lib.prep(v) : null; S.prep = p ? {id: p.id, name: p.name, n: p.cards.length, ans: Object.keys(p.ans || {}).length} : null; pushState(); },
  start() {
    const on = S.players.filter(p => p.on).length;
    if (S.mode === 'deviner' && on < 2) { toast('Il faut au moins 2 joueurs pour « Devine »'); return; }
    if (isDate(S) && S.players.length < 2) { toast('Attends que l\'autre personne ait scanné le QR code'); return; }
    beep(660, .15); hostStart();
  },
  ans(v) {
    const s = cur(); if (!s || s.phase !== 'question' || role === 'screen') return;
    const k = rkey(s);
    if (isDate(s)) {
      const m = Object.assign({}, myAns[k] || {});
      if (v === 's-') { delete m.s; delete m.g; } else if (v[0] === 's') { m.s = v[1]; } else if (v[0] === 'g') { m.g = v[1]; }
      myAns[k] = m; beep(m.g ? 520 : 460, .08); buzz(25);
      const c = m.s && m.g ? m.s + m.g : null;
      if (role === 'host') {
        if (c) { H.answers[me.id] = c; if (!S.answered.includes(me.id)) S.answered.push(me.id); }
        else { delete H.answers[me.id]; S.answered = S.answered.filter(x => x !== me.id); }
        pushState(); checkAll();
      } else { if (c) Net.pub('in', {k: 'ans', pid: me.id, r: s.round, q: s.q.id, c}); render(true); }
      return;
    }
    myAns[k] = v; beep(v === 'a' ? 520 : 440, .08); buzz(25);
    if (role === 'host') { H.answers[me.id] = v; if (!S.answered.includes(me.id)) S.answered.push(me.id); pushState(); checkAll(); }
    else { Net.pub('in', {k: 'ans', pid: me.id, r: s.round, q: s.q.id, c: v}); render(true); }
  },
  reveal() { hostReveal(); },
  skip() { hostSkip(); },
  next() { hostNext(); },
  end() { hostEnd(); },
  lobby() { hostLobby(); },
  kick(id) { S.kicked.push(id); S.players = S.players.filter(p => p.id !== id); pushState(); },
  copy() { const u = joinUrl(S.code); try { navigator.clipboard.writeText(u).then(() => toast('Lien copié !'), () => toast(u)); } catch (e) { toast(u); } },
  share() { const u = joinUrl(S.code); if (navigator.share) navigator.share({title: 'Rapide & Curieux', text: 'Rejoins ma partie !', url: u}).catch(() => {}); else act.copy(); },
  quit(v, b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Sûr ?'; setTimeout(() => { if (b.isConnected) { b.textContent = 'Quitter'; delete b.dataset.sure; } }, 2500); return; }
    if (role) leaveOnline(); else if (window.Loc) localQuit();
  }
});

/* ---------------- AFFICHAGE ---------------- */
function chip(s, p, extra, i, anim) {
  const isMe = p.id === me.id && role !== 'screen';
  const d = anim ? ` style="animation-delay:${anim + i * .16}s"` : '';
  return `<span class="chip ${p.on ? '' : 'off'} ${isMe ? 'me' : ''} ${anim ? 'st' : ''}"${d}><span class="dot"></span>${esc(p.name)}${extra || ''}</span>`;
}
function vWait() {
  const late = Date.now() - joinedAt > 12000;
  return `<div class="big-wait">Connexion à la partie…</div><div class="spin"></div>
  ${late ? `<p class="small">Toujours rien ? Vérifie le code, et que le téléphone qui a créé la partie a bien l'appli ouverte.</p>` : ''}`;
}
const modeName = s => s.mode === 'date' ? '👥 PARTIE À DEUX' : s.mode === 'deviner' ? '🎯 Mode DEVINE' : '🗳️ Mode RÉPONDS';
function vLobby(s) {
  const on = s.players.filter(p => p.on).length;
  const plist = `<div class="plist">${s.players.map(p => chip(s, p, (role === 'host' && p.id !== me.id) ? `<button class="x" data-a="kick" data-v="${p.id}">×</button>` : (p.host ? ' 👑' : ''))).join('')}</div>`;
  const qr = `<div class="box codebox ${isDate(s) ? 'b' : 'y'}"><div class="lbl">${isDate(s) ? 'Fais scanner ce QR code' : 'Code de la partie'}</div><div class="code">${s.code}</div><div id="qr" class="qr"></div>
    <div class="small" style="color:var(--k)">Scanne avec l'appareil photo pour rejoindre</div>${role === 'host' ? `<button class="btn mini" data-a="share">Partager le lien</button><button class="btn mini" data-a="copy">Copier</button>` : ''}</div>`;
  if (role === 'screen') return `<div class="tvgrid"><div>${logo()}<h3>Joueurs (${on})</h3>${plist}<p class="msg">${modeName(s)}</p></div>${qr}</div>`;
  if (role !== 'host') return `${qr}<h3>Joueurs (${on})</h3>${plist}
    <div class="box center"><b>${modeName(s)}</b><div class="spin"></div>En attente du lancement par ${esc(pname(s, (s.players.find(p => p.host) || {}).id))}…</div>`;
  const cats = Lib.forPath(s.path);
  const preps = Lib.d.preps.filter(p => p.path === s.path && p.cards.length);
  const prepSel = preps.length ? `<h3>Partie préparée</h3><select id="prepSel" data-c="usePrep"><option value="">— Cartes au hasard —</option>${preps.map(p => `<option value="${p.id}" ${s.prep && s.prep.id === p.id ? 'selected' : ''}>${esc(p.name)} (${p.cards.length} cartes${p.ans && Object.keys(p.ans).length ? ', réponses prêtes' : ''})</option>`).join('')}</select>
    ${s.prep && s.prep.ans && isDate(s) ? `<p class="small" style="text-align:left">Tes réponses sont déjà prêtes : seule l'autre personne joue, et devine tes choix.</p>` : ''}` : '';
  return `${qr}
  <h3>${isDate(s) ? 'À deux' : 'Joueurs'} (${on}${isDate(s) ? '/2' : ''})</h3>${plist}
  ${isDate(s) && s.players.length < 2 ? `<p class="small" style="text-align:left">En attente de l'autre personne…</p>` : ''}
  ${isDate(s) ? '' : `<h3>Mode de jeu</h3>
  <div class="modes">
    <button class="mode ${s.mode === 'deviner' ? 'on' : ''}" data-a="mode" data-v="deviner"><b>🎯 DEVINE</b><span>À chaque manche, un joueur répond en secret. Les autres devinent son choix. +1 point par bonne réponse.</span></button>
    <button class="mode ${s.mode === 'donner' ? 'on' : ''}" data-a="mode" data-v="donner"><b>🗳️ RÉPONDS</b><span>Tout le monde répond. Puis on découvre qui a choisi quoi.</span></button>
  </div>`}
  ${prepSel}
  ${s.prep ? '' : `<h3>Cartes</h3>
  <div class="cats">${cats.map(c => `<button class="cat sw-${c.color} ${s.cats.includes(c.id) ? 'on' : ''}" data-a="cat" data-v="${c.id}"><span>${esc(c.name.toUpperCase())} <small>(${Lib.count(c.id)})</small></span><em>${s.cats.includes(c.id) ? '✔' : ''}</em></button>`).join('')}</div>
  <h3>Nombre de cartes</h3>
  <div class="seg">${[10, 20, 30, 0].map(n => `<button class="${s.nb === n ? 'on' : ''}" data-a="nb" data-v="${n}">${n || 'Toutes'}</button>`).join('')}</div>`}
  <button class="btn big k" data-a="start" style="margin-top:22px">C'est parti !</button>
  ${isDate(s) ? '' : `<p class="small">📺 Pour afficher sur une TV : ouvre le même lien, entre le code <b>${s.code}</b> et appuie sur « Afficher sur un écran ».</p>`}`;
}
function vQuestion(s) {
  const q = s.q, k = rkey(s), mine = myAns[k];
  const ro = role === 'screen';
  const popK = s.sid + k; const pop = popK !== lastPop; lastPop = popK;
  const hdr = `<div class="hdr"><span>Carte ${s.round}${s.total ? ' / ' + s.total : ''}</span>${catBadge(q)}</div>`;
  const status = `<div class="wait"><div class="plist">${s.players.map(p => chip(s, p, s.answered.includes(p.id) ? ' <span class="ok">✔</span>' : ' …')).join('')}</div>
    <p class="small">${(() => { const w = s.players.filter(p => p.on && !s.answered.includes(p.id)); return w.length ? 'On attend : ' + w.map(p => esc(p.name)).join(', ') : 'Tout le monde a répondu !'; })()}</p></div>`;
  const ctrl = role === 'host' ? `<div class="ctrl"><button class="btn y" data-a="reveal" ${s.answered.length ? '' : 'disabled'}>Révéler</button><button class="btn" data-a="skip">Changer de carte</button></div>` : '';
  if (isDate(s)) {
    const other = s.players.find(p => p.id !== me.id) || {name: "l'autre"};
    if (ro) return `<div class="tvgrid"><div>${hdr}${cardHTML(q, {ro: true, pop})}</div><div class="box">${status}</div></div>`;
    const autoMe = role === 'host' && s.auto && s.answered.includes(me.id) && !(mine && mine.s);
    const body = autoMe ? `<div class="box b center"><div class="step">Ta réponse est déjà prête 🤫</div><b style="font-family:var(--heavy);font-size:22px">${esc(qTitle(q))}</b><p>${esc(other.name)} est en train de choisir… et de deviner ton choix.</p></div>`
      : dateStep(q, mine, other.name, {pop});
    return hdr + body + status + ctrl;
  }
  const isT = s.mode === 'deviner' && s.target === me.id && !ro;
  let banner = '';
  if (s.mode === 'deviner') banner = isT ? `<div class="banner me">🤫 C'est <b>TOI</b> qu'on doit deviner ! Fais ton choix.</div>` : `<div class="banner">🎯 Devine ce qu'a choisi <b>${esc(pname(s, s.target))}</b></div>`;
  const card = cardHTML(q, {sel: mine, ro, pop});
  if (ro) return `<div class="tvgrid"><div>${hdr}${banner}${card}</div><div class="box">${status}<div id="qr" class="qr"></div><p class="small">Code : <b>${s.code}</b></p></div></div>`;
  return hdr + banner + card + (mine ? `<p class="small" style="margin-top:14px">Réponse envoyée ✔ — tu peux encore changer d'avis.</p>` : '') + status + ctrl;
}
function vReveal(s) {
  const q = s.q, key = s.sid + '|' + rkey(s);
  const anim = key !== lastAnim; const base = anim ? 2.05 : 0;
  const ans = s.answers || {};
  const last = s.round >= s.total;
  const ctrl = role === 'host' ? `<button class="btn big k" data-a="next">${last ? 'Voir les résultats 🏆' : 'Carte suivante ▶'}</button>
    ${last ? '' : `<button class="btn mini" data-a="end">Terminer la partie</button>`}` : (role === 'player' ? `<p class="small">${esc(pname(s, (s.players.find(p => p.host) || {}).id))} passe à la carte suivante…</p>` : '');
  const hdr = `<div class="hdr"><span>Carte ${s.round} / ${s.total}</span>${catBadge(q)}</div><div class="rq"><b>${esc(qTitle(q))}</b></div>`;
  const scores = `<div class="box">${[...s.players].sort((a, b) => b.score - a.score).map(p => `<div class="score"><span>${esc(p.name)}</span><span class="n">${p.score} pt${p.score > 1 ? 's' : ''}</span></div>`).join('')}</div>`;
  if (isDate(s)) {
    const P = s.players.slice(0, 2).map(p => ({id: p.id, name: p.name, auto: p.host && s.auto}));
    const A = {}; for (const p of P) { const c = ans[p.id]; if (c) A[p.id] = {s: c[0], g: c[1] === '-' ? null : c[1]}; }
    return hdr + (P.length === 2 ? dateReveal(q, P, A, {anim, delay: base, auto: s.auto}) : '') + scores + ctrl;
  }
  const isD = s.mode === 'deviner';
  const voters = s.players.filter(p => ans[p.id] && !(isD && p.id === s.target));
  const A = voters.filter(p => ans[p.id] === 'a'), B = voters.filter(p => ans[p.id] === 'b');
  const plus = id => (isD && s.winners.includes(id)) ? ' <span class="plus">+1</span>' : '';
  const col = (v, list, win, off) => `<div class="col ${faCls(q, v)} ${win ? 'win' : ''} ${anim ? 'st' : ''}" style="${anim ? `animation-delay:${base + off}s` : ''}">
      <div class="ch">${esc(optTxt(q, v))}</div><div class="cnt">${list.length}</div>
      ${list.map((p, i) => chip(s, p, plus(p.id), i, anim ? base + .5 + off : 0)).join('')}</div>`;
  let msg = '';
  const tn = isD ? esc(pname(s, s.target)) : '';
  if (isD) {
    if (!s.tc) msg = `${tn} n'a pas répondu 🤷`;
    else if (!voters.length) msg = 'Personne n\'a joué cette manche';
    else if (!s.winners.length) msg = `Personne n'a trouvé ! <i>${tn} est imprévisible</i> 🤯`;
    else if (s.winners.length === voters.length) msg = `Tout le monde a trouvé ! <i>${tn} est un livre ouvert</i> 📖`;
    else msg = `${s.winners.length} sur ${voters.length} ont trouvé`;
  } else {
    const n = voters.length;
    if (n >= 2 && (A.length === 0 || B.length === 0)) msg = 'UNANIMITÉ ! 🤝';
    else if (n >= 3 && A.length === 1) msg = `${esc(A[0].name)} <i>seul(e) contre tous</i> 😈`;
    else if (n >= 3 && B.length === 1) msg = `${esc(B[0].name)} <i>seul(e) contre tous</i> 😈`;
    else if (n >= 2 && A.length === B.length) msg = 'Égalité parfaite ⚖️';
    else if (n >= 2) msg = `La majorité a choisi « ${esc(A.length > B.length ? q.a : q.b)} »`;
  }
  const tbox = isD ? `<div class="tbox ${anim ? 'flip' : ''}" style="${anim ? `animation-delay:${base}s` : ''}"><div class="who">${tn} a choisi :</div>
     <div class="tch ${s.tc ? faCls(q, s.tc) : ''}">${s.tc ? esc(optTxt(q, s.tc)) : '—'}</div></div>` : '';
  return hdr + tbox + (isD ? `<p class="small"><b>Les paris des autres :</b></p>` : '') +
    `<div class="cols">${col('a', A, isD && s.tc === 'a', 0)}${col('b', B, isD && s.tc === 'b', .25)}</div>
    <div class="msg ${anim ? 'st' : ''}" style="${anim ? `animation-delay:${base + 1.1}s` : ''}">${msg}</div>` + (isD ? scores : '') + ctrl;
}
function vEnd(s) {
  const e = s.end || {pairs: []};
  const medals = ['🥇', '🥈', '🥉'];
  const showScores = s.mode !== 'donner';
  const sc = showScores ? `<h3>Classement</h3><div class="box">${[...s.players].sort((a, b) => b.score - a.score).map((p, i) => `<div class="score pod st" style="animation-delay:${i * .2}s"><span>${medals[i] || (i + 1) + '.'} ${esc(p.name)}</span><span class="n">${p.score} pt${p.score > 1 ? 's' : ''}</span></div>`).join('')}</div>` : '';
  let pr = '';
  if (isDate(s) && e.pairs[0]) {
    const p = e.pairs[0];
    pr = `<div class="box b center st" style="animation-delay:.5s"><div class="step">Complicité</div><div class="code" style="color:var(--k);letter-spacing:0">${p.pct} %</div><p><b>${p.pct >= 70 ? 'Sur la même longueur d\'onde 🤝' : p.pct >= 45 ? 'Un beau duo 😉' : 'Bien différents… 😄'}</b></p></div>` + recapDate(s, e);
  } else if (e.pairs.length) {
    pr = `<h3>Les duos les plus compatibles</h3><div class="box">${e.pairs.slice(0, 5).map((p, i) => `<div class="pair st" style="animation-delay:${.4 + i * .2}s"><div style="display:flex;justify-content:space-between"><span>${esc(p.a)} &amp; ${esc(p.b)}</span><span>${p.pct} %</span></div><div class="bar"><i style="width:${p.pct}%"></i></div></div>`).join('')}</div>
    ${e.pairs.length > 2 ? `<p class="msg">Les plus opposés : ${esc(e.pairs[e.pairs.length - 1].a)} &amp; ${esc(e.pairs[e.pairs.length - 1].b)} <i>(${e.pairs[e.pairs.length - 1].pct} %)</i></p>` : ''}`;
  }
  const ctrl = role === 'host' ? `<button class="btn big k" data-a="lobby">Rejouer 🔁</button>` : '';
  return `${logo(true)}<h2 class="t center">FIN DE LA <i>partie</i> !</h2>
    <p class="center"><b>${e.rounds || 0} carte${(e.rounds || 0) > 1 ? 's' : ''} jouée${(e.rounds || 0) > 1 ? 's' : ''}</b></p>${sc}${pr}${ctrl}`;
}
/* récap des réponses carte par carte (Date) */
function recapDate(s, e) {
  if (!e.hist || s.players.length < 2) return '';
  const [p1, p2] = s.players;
  return `<h3>Toutes vos réponses</h3>` + e.hist.map(h => {
    const a = h.ans[p1.id] || '', b = h.ans[p2.id] || '';
    return `<div class="box" style="padding:10px 12px"><div style="font-weight:800;margin-bottom:6px">${esc(qTitle(h.q))}</div>
      <div class="duel" style="margin:0"><div><div class="who">${esc(p1.name)}</div><div class="pick ${faCls(h.q, a[0])}" style="min-height:44px">${esc(optTxt(h.q, a[0]))}</div></div>
      <div><div class="who">${esc(p2.name)}</div><div class="pick ${faCls(h.q, b[0])}" style="min-height:44px">${esc(optTxt(h.q, b[0]))}</div></div></div></div>`;
  }).join('');
}
function onlineView() {
  const s = cur();
  if (!s) return vWait();
  if (role === 'player' && s.kicked && s.kicked.includes(me.id)) return `<div class="big-wait">Tu as été retiré de la partie.</div>`;
  if (role === 'player' && s.full && s.full.includes(me.id) && !s.players.find(p => p.id === me.id)) return `<div class="big-wait">Cette partie est déjà complète (2 joueurs).</div>`;
  return ({lobby: vLobby, question: vQuestion, reveal: vReveal, end: vEnd})[s.phase](s);
}
afterHooks.push(() => {
  if (!role) return;
  const s = cur();
  const qr = $('#qr');
  if (qr && s && window.QRCode && !qr.childElementCount) { try { new QRCode(qr, {text: joinUrl(s.code), width: role === 'screen' ? 240 : 200, height: role === 'screen' ? 240 : 200, correctLevel: QRCode.CorrectLevel.M}); } catch (e) {} }
  if (s && s.phase === 'reveal') {
    const key = s.sid + '|' + rkey(s);
    if (key !== lastAnim) {
      lastAnim = key;
      countdown(() => {
        const winMe = s.winners && s.winners.includes(me.id);
        const vals = Object.values(s.answers || {});
        const unan = s.mode === 'donner' && vals.length >= 2 && vals.every(v => v === vals[0]);
        if (winMe || unan || (role === 'screen' && s.winners.length)) confetti(90);
      });
    }
  }
  if (s && s.phase === 'end' && !afterHooks.endDone) { afterHooks.endDone = true; confetti(140); beep(880, .3, 'triangle'); }
  if (s && s.phase !== 'end') afterHooks.endDone = false;
});
