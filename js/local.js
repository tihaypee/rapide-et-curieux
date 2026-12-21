/* =====================================================================
   DATE SUR UN SEUL TÉLÉPHONE (sans internet)
   - « miroir » : l'écran est coupé en deux, la moitié du haut est
     retournée pour la personne en face. Chacun répond pour soi ET devine
     l'autre, de son côté.
   - « solo »   : tes réponses sont préparées à l'avance, seule la personne
     en face joue (elle répond et devine tes choix).
   ===================================================================== */
var Loc = null;
function locSave() { if (Loc && Loc.phase !== 'setup') store.set('rc_local', {L: Loc, t: Date.now()}); }
function localQuit() { store.del('rc_local'); Loc = null; document.body.classList.remove('full'); go('date'); }

Object.assign(act, {
  localSetup(v) {
    if (!readName()) return;
    const [mode, prepId] = String(v || 'mirror').split(':');
    Loc = {phase: 'setup', mirror: mode !== 'solo', solo: mode === 'solo', prepId: prepId || '', other: store.get('rc_other', ''), cats: Lib.forPath('date').map(c => c.id).filter(id => id === 'date'), nb: 20};
    if (!Loc.cats.length) Loc.cats = Lib.forPath('date').map(c => c.id).slice(0, 1);
    render(true); window.scrollTo(0, 0);
  },
  localResume() { const s = store.get('rc_local'); if (s && s.L) { Loc = s.L; wake(); render(true); } },
  lmode(v) { Loc.mirror = v === 'mirror'; Loc.solo = v === 'solo'; render(true); },
  lcat(v) { const i = Loc.cats.indexOf(v); if (i >= 0) { if (Loc.cats.length > 1) Loc.cats.splice(i, 1); } else Loc.cats.push(v); render(true); },
  lnb(v) { Loc.nb = +v; render(true); },
  lprep(v) { Loc.prepId = v || ''; render(true); },
  lcancel() { Loc = null; go('date'); },
  lstart() {
    const o = ($('#other') || {}).value || '';
    const other = o.trim().slice(0, 16);
    if (!other) { toast('Entre le prénom de la personne en face'); $('#other') && $('#other').focus(); return; }
    store.set('rc_other', other);
    const p = Loc.prepId ? Lib.prep(Loc.prepId) : null;
    let deck = p ? Lib.prepDeck(p) : Lib.deck(Loc.cats, Loc.nb);
    let auto = null;
    if (Loc.solo) {
      if (!p) { toast('Choisis une partie préparée avec tes réponses'); return; }
      auto = p.ans || {};
      deck = deck.filter(q => auto[q.id]);
      if (!deck.length) { toast('Réponds d\'abord à tes cartes dans « Préparer une partie »'); return; }
    }
    if (!deck.length) { toast('Aucune carte dans cette sélection'); return; }
    deck.forEach(q => Lib.markUsed(q.id));
    Loc = {phase: 'q', mirror: Loc.mirror, solo: Loc.solo, P: [{name: me.name, score: 0}, {name: other, score: 0}], deck, i: 0, ans: [{}, {}], hist: [], auto, anim: 0};
    if (auto) Loc.ans[0] = {s: auto[deck[0].id]};
    wake(); beep(660, .15); locSave(); render(true);
  },
  /* réponse : "joueur:étape:valeur"  (étape s = pour soi, g = devine l'autre, r = recommencer) */
  lans(v) {
    if (!Loc || Loc.phase !== 'q') return;
    const [pi, stp, val] = v.split(':'); const i = +pi;
    const m = Loc.ans[i];
    if (stp === 'r') { delete m.s; delete m.g; }
    else if (stp === 's') m.s = val;
    else if (stp === 'g') m.g = val;
    beep(m.g ? 520 : 460, .08); buzz(25);
    const ready = Loc.solo ? (Loc.ans[1].s && Loc.ans[1].g) : (Loc.ans[0].s && Loc.ans[0].g && Loc.ans[1].s && Loc.ans[1].g);
    if (ready) setTimeout(() => { if (Loc && Loc.phase === 'q') locReveal(); }, 450);
    locSave(); render(true);
  },
  lnext() {
    if (!Loc || Loc.phase !== 'r') return;
    if (Loc.i + 1 >= Loc.deck.length) { Loc.phase = 'end'; locSave(); render(true); confetti(140); beep(880, .3, 'triangle'); return; }
    Loc.i++; Loc.ans = [{}, {}];
    if (Loc.auto) Loc.ans[0] = {s: Loc.auto[Loc.deck[Loc.i].id]};
    Loc.phase = 'q'; locSave(); render(true);
  },
  lend() { Loc.phase = 'end'; locSave(); render(true); confetti(140); },
  lagain() {
    const keep = {mirror: Loc.mirror, solo: Loc.solo, prepId: Loc.prepId || '', other: Loc.P[1].name};
    Loc = {phase: 'setup', mirror: keep.mirror, solo: keep.solo, prepId: keep.prepId, other: keep.other, cats: Lib.forPath('date').map(c => c.id).filter(id => id === 'date'), nb: 20};
    store.del('rc_local'); render(true);
  }
});
function locReveal() {
  const q = Loc.deck[Loc.i], [a, b] = Loc.ans;
  if (a.g && b.s && a.g === b.s) Loc.P[0].score++;
  if (b.g && a.s && b.g === a.s) Loc.P[1].score++;
  Loc.hist.push({q, a: Object.assign({}, a), b: Object.assign({}, b)});
  Loc.phase = 'r'; Loc.anim = Date.now(); locSave();
  countdown(() => { render(true); const ok = (a.g && a.g === b.s) || (b.g && b.g === a.s); if (ok) confetti(70); });
}

/* ---------------- affichage ---------------- */
function localView() {
  if (Loc.phase === 'setup') return vLocalSetup();
  if (Loc.mirror) return vMirror();
  return vSolo();
}
function vLocalSetup() {
  const preps = Lib.d.preps.filter(p => p.path === 'date' && p.cards.length);
  const withAns = preps.filter(p => p.ans && Object.keys(p.ans).length);
  const cats = Lib.forPath('date');
  return `<button class="back" data-a="lcancel">← Retour</button>
  <h2 class="t">FACE <i>à</i> FACE</h2>
  <p class="sub">Un seul téléphone, pas besoin d'internet.</p>
  <div class="modes">
    <button class="mode ${Loc.mirror ? 'on' : ''}" data-a="lmode" data-v="mirror"><b>📱 Les deux jouent</b><span>L'écran se coupe en deux, en miroir. Chacun répond pour soi et devine l'autre.</span></button>
    <button class="mode ${Loc.solo ? 'on' : ''}" data-a="lmode" data-v="solo"><b>🤫 Seul(e) l'autre joue</b><span>Tes réponses sont prêtes à l'avance. L'autre répond et devine tes choix.</span></button>
  </div>
  <label class="f" for="other">Prénom de la personne en face</label>
  <input id="other" placeholder="Son prénom" maxlength="16" value="${esc(Loc.other || '')}" autocomplete="off">
  ${Loc.solo ? (withAns.length ? `<h3>Ta partie préparée</h3><select id="lprep" data-c="lprep"><option value="">— Choisis —</option>${withAns.map(p => `<option value="${p.id}" ${Loc.prepId === p.id ? 'selected' : ''}>${esc(p.name)} (${Object.keys(p.ans).length} réponses)</option>`).join('')}</select>`
    : `<div class="empty" style="margin-top:14px">Tu n'as pas encore de partie avec tes réponses.<br><button class="btn mini y" data-a="go" data-v="preps">📝 Préparer une partie</button></div>`)
  : `${preps.length ? `<h3>Partie préparée (facultatif)</h3><select id="lprep" data-c="lprep"><option value="">— Cartes au hasard —</option>${preps.map(p => `<option value="${p.id}" ${Loc.prepId === p.id ? 'selected' : ''}>${esc(p.name)} (${p.cards.length} cartes)</option>`).join('')}</select>` : ''}
    ${Loc.prepId ? '' : `<h3>Cartes</h3><div class="cats">${cats.map(c => `<button class="cat sw-${c.color} ${Loc.cats.includes(c.id) ? 'on' : ''}" data-a="lcat" data-v="${c.id}"><span>${esc(c.name.toUpperCase())} <small>(${Lib.count(c.id)})</small></span><em>${Loc.cats.includes(c.id) ? '✔' : ''}</em></button>`).join('')}</div>
    <h3>Nombre de cartes</h3><div class="seg">${[10, 20, 30, 0].map(n => `<button class="${Loc.nb === n ? 'on' : ''}" data-a="lnb" data-v="${n}">${n || 'Toutes'}</button>`).join('')}</div>`}`}
  <button class="btn big k" data-a="lstart" style="margin-top:22px">C'est parti !</button>
  ${Loc.mirror ? `<p class="small">Pose le téléphone à plat entre vous deux. Toi en bas, l'autre en haut.</p>` : `<p class="small">Donne le téléphone à la personne en face.</p>`}`;
}
/* une moitié d'écran en mode miroir */
function mSide(i) {
  const L = Loc, p = L.P[i], o = L.P[1 - i], q = L.deck[L.i], m = L.ans[i];
  const head = `<div class="sh"><span class="nm">${esc(p.name)}</span><span>Carte ${L.i + 1}/${L.deck.length}</span><span class="pts">${p.score} pt${p.score > 1 ? 's' : ''}</span></div>`;
  const pair = (stp, lab) => `<div class="lr2">${['a', 'b'].map(v => `<button class="${faCls(q, v)} ${(stp === 's' ? m.s : m.g) === v ? 'sel' : ''}" data-a="lans" data-v="${i}:${stp}:${v}">${esc(optTxt(q, v))}</button>`).join('')}</div>`;
  if (L.phase === 'end') {
    const tot = L.hist.length, same = L.hist.filter(h => h.a.s && h.a.s === h.b.s).length, pct = tot ? Math.round(100 * same / tot) : 0;
    const win = L.P[0].score === L.P[1].score ? 'Égalité !' : (L.P[i].score > L.P[1 - i].score ? 'Tu gagnes ! 🏆' : `${esc(o.name)} gagne !`);
    return `${head}<div class="done"><b>${win}</b><div>${p.score} contre ${o.score}</div><div style="font-family:var(--serif);font-style:italic;font-size:22px">Complicité : ${pct} %</div>
      <div class="sbtns"><button class="btn y" data-a="lagain">Rejouer</button>${i === 0 ? `<button class="btn" data-a="quit">Quitter</button>` : ''}</div></div>`;
  }
  const qline = `<div class="mq">${esc(qTitle(q))}</div>`;
  if (L.phase === 'r') {
    const mine = L.ans[i], theirs = L.ans[1 - i];
    const ok = !!(mine.g && mine.g === theirs.s);
    return `${head}${qline}<div class="duel" style="margin:4px 0;flex:1">
      <div><div class="who">Toi</div><div class="pick ${faCls(q, mine.s)}">${esc(optTxt(q, mine.s))}</div></div>
      <div><div class="who">${esc(o.name)}</div><div class="pick ${faCls(q, theirs.s)}">${esc(optTxt(q, theirs.s))}</div></div></div>
      <div style="text-align:center"><span class="verdict ${ok ? 'ok' : 'ko'}">${ok ? '✔ Bien deviné ! +1' : '✘ Raté, tu pensais « ' + esc(optTxt(q, mine.g)) + ' »'}</span></div>
      <div class="sbtns"><button class="btn k" data-a="lnext">${L.i + 1 >= L.deck.length ? 'Résultats 🏆' : 'Suivante ▶'}</button>${i === 0 ? `<button class="btn" style="flex:0 0 auto;width:auto" data-a="lend">Fin</button>` : ''}</div>`;
  }
  if (!m.s) return `${head}${qline}<div class="step">1/2 — <i>pour toi ?</i></div>${pair('s')}`;
  if (!m.g) return `${head}${qline}<div class="step">2/2 — <i>et ${esc(o.name)} ?</i></div>${pair('g')}`;
  return `${head}${qline}<div class="done"><b>C'est noté ✔</b><div>On attend ${esc(o.name)}…</div><button class="btn mini" data-a="lans" data-v="${i}:r:">↩ Changer</button></div>`;
}
function vMirror() {
  return `<div class="mirror"><div class="side up">${mSide(1)}</div><div class="divider"></div><div class="side down">${mSide(0)}${Loc.phase === 'q' ? `<button class="qbtn quitm" style="background:var(--k);color:var(--w)" data-a="quit">Quitter</button>` : ''}</div></div>`;
}
/* seul(e) l'autre joue (tes réponses sont prêtes) */
function vSolo() {
  const L = Loc, q = L.deck[L.i], me0 = L.P[0], o = L.P[1];
  const hdr = `<div class="hdr"><span>Carte ${L.i + 1} / ${L.deck.length}</span>${catBadge(q)}</div>`;
  if (L.phase === 'end') {
    const tot = L.hist.length, same = L.hist.filter(h => h.a.s && h.a.s === h.b.s).length, pct = tot ? Math.round(100 * same / tot) : 0;
    return `${logo(true)}<h2 class="t center">FIN DE LA <i>partie</i> !</h2>
      <div class="box y center"><div class="step">${esc(o.name)} a deviné</div><div class="code" style="color:var(--k);letter-spacing:0">${o.score} / ${tot}</div><p>de tes réponses</p></div>
      <div class="box b center"><div class="step">Complicité</div><div class="code" style="color:var(--k);letter-spacing:0">${pct} %</div><p><b>${pct >= 70 ? 'Sur la même longueur d\'onde 🤝' : pct >= 45 ? 'Un beau duo 😉' : 'Bien différents… 😄'}</b></p></div>
      <h3>Toutes vos réponses</h3>${L.hist.map(h => `<div class="box" style="padding:10px 12px"><div style="font-weight:800;margin-bottom:6px">${esc(qTitle(h.q))}</div>
        <div class="duel" style="margin:0"><div><div class="who">${esc(me0.name)}</div><div class="pick ${faCls(h.q, h.a.s)}" style="min-height:44px">${esc(optTxt(h.q, h.a.s))}</div></div>
        <div><div class="who">${esc(o.name)}</div><div class="pick ${faCls(h.q, h.b.s)}" style="min-height:44px">${esc(optTxt(h.q, h.b.s))}</div></div></div></div>`).join('')}
      <button class="btn big y" data-a="lagain">Rejouer</button>`;
  }
  if (L.phase === 'r') {
    const A = {me: {s: L.ans[0].s}, o: L.ans[1]};
    return hdr + `<div class="rq"><b>${esc(qTitle(q))}</b></div>` + dateReveal(q, [{id: 'o', name: o.name}, {id: 'me', name: me0.name, auto: true}], A, {auto: true})
      + `<div class="box"><div class="score"><span>${esc(o.name)}</span><span class="n">${o.score} pt${o.score > 1 ? 's' : ''}</span></div></div>
      <button class="btn big k" data-a="lnext">${L.i + 1 >= L.deck.length ? 'Voir les résultats 🏆' : 'Carte suivante ▶'}</button>`;
  }
  const m = L.ans[1];
  let body;
  if (!m.s) body = `<div class="banner"><b>${esc(o.name)}</b>, à toi !</div><div class="step">1 / 2 — <i>Pour toi, c'est quoi ?</i></div>` + cardHTML(q, {act: 'lans', pre: '1:s:', selLabel: 'MOI'});
  else body = `<div class="step">2 / 2 — <i>Et ${esc(me0.name)}, à ton avis ?</i></div>` + cardHTML(q, {act: 'lans', pre: '1:g:', selLabel: esc(me0.name).toUpperCase()}) + `<button class="btn mini" data-a="lans" data-v="1:r:">↩ Changer ma réponse</button>`;
  return hdr + body;
}
