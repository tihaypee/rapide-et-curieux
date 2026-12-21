/* =====================================================================
   MES CARTES (éditeur) + PRÉPARER UNE PARTIE
   ===================================================================== */
const swatch = c => `<span class="swatch sw-${c ? c.color : 'w'}"></span>`;
const pathTags = c => `<span class="tags">${(c.paths || []).map(p => `<span class="tg ${p}">${PATH_NAMES[p]}</span>`).join('')}</span>`;
const kindName = k => k === 'possible' ? 'Possible ou pas (OUI / NON)' : 'Choix entre deux';
function cardLine(c, opts) {
  opts = opts || {};
  const k = Lib.kindOf(c);
  const txt = k === 'possible' ? `<div class="q">${esc(c.q)}</div>` : `${c.q ? `<div class="q">${esc(c.q)}</div>` : ''}<div class="ab">${esc(c.a)} <i>ou</i> ${esc(c.b)}</div>`;
  const cat = Lib.cat(c.cat);
  return `<div class="crd ${opts.sel ? 'sel' : ''}"><span class="bar2 sw-${cat ? cat.color : 'w'}"></span>${opts.num ? `<span class="num">${opts.num}</span>` : ''}
    <div class="bd" data-a="${opts.act || 'editCard'}" data-v="${c.id}">${txt}${opts.showCat ? `<div class="small" style="text-align:left;margin-top:3px">${esc(cat ? cat.name : 'À classer')}</div>` : ''}</div>
    ${opts.side || `<div class="side-b"><button data-a="moveCard" data-v="${c.id}" title="Changer de catégorie">⇄</button><button data-a="delCard" data-v="${c.id}" title="Supprimer">🗑</button></div>`}</div>`;
}
function filterCards(list, q) {
  q = (q || '').trim().toLowerCase(); if (!q) return list;
  return list.filter(c => ((c.q || '') + ' ' + c.a + ' ' + c.b).toLowerCase().includes(q));
}
document.addEventListener('input', e => {
  const t = e.target; if (!t.dataset || !t.dataset.live) return;
  nav.p[t.dataset.live] = t.value; render();
});

/* ---------------- liste des catégories ---------------- */
V.lib = p => {
  const q = p.q || '';
  const found = q ? filterCards(Lib.d.cards, q) : null;
  const loose = Lib.count('');
  return `<button class="back" data-a="home">← Accueil</button>
  <h2 class="t">MES <i>cartes</i></h2>
  <p class="sub">${Lib.d.cards.length} cartes. Touche une catégorie pour voir, modifier, ajouter ou déplacer ses cartes.</p>
  <div class="toolbar"><input id="libq" placeholder="🔎 Chercher une carte…" value="${esc(q)}" data-live="q" autocomplete="off" data-keep="no"></div>
  ${found ? `<p class="small" style="text-align:left">${found.length} résultat${found.length > 1 ? 's' : ''}</p>${found.slice(0, 80).map(c => cardLine(c, {showCat: true})).join('')}` : `
  ${Lib.d.cats.map(c => `<button class="lib-cat" data-a="go" data-v="cat:${c.id}">${swatch(c)}<span class="nm">${esc(c.name)}<small>${kindName(c.kind)}</small>${pathTags(c)}</span><span class="n">${Lib.count(c.id)}</span></button>`).join('')}
  <button class="lib-cat" data-a="go" data-v="cat:" style="border-style:dashed">${swatch(null)}<span class="nm">📥 À classer<small>Cartes en attente, à mettre dans une catégorie</small></span><span class="n">${loose}</span></button>
  <div class="links"><button class="btn y" data-a="newCard" data-v="">+ Nouvelle carte</button><button class="btn" data-a="go" data-v="catEdit">+ Nouvelle catégorie</button></div>
  <button class="btn ghost" data-a="go" data-v="libset">⚙️ Synchro &amp; sauvegarde</button>`}
  <p class="small">${syncBadge()}</p>${sheetHTML()}`;
};
/* « go » accepte "vue:param" */
act.go = v => { const [a, b] = String(v).split(':'); if (a === 'cat') go('cat', {id: b || ''}); else if (a === 'catEdit') go('catEdit', {id: b || ''}); else if (a === 'prep') go('prep', {id: b}); else if (a === 'prepAns') go('prepAns', {id: b}); else go(a); };

/* ---------------- une catégorie ---------------- */
V.cat = p => {
  const c = p.id ? Lib.cat(p.id) : null;
  if (p.id && !c) return V.lib({});
  const list = filterCards(Lib.cards(p.id), p.q);
  return `<button class="back" data-a="go" data-v="lib">← Mes cartes</button>
  <div class="row" style="align-items:center;margin:4px 0 6px">${c ? `<span class="lib-cat" style="all:unset">${swatch(c)}</span>` : ''}<h2 class="t grow" style="margin:0">${c ? esc(c.name) : '📥 À classer'}</h2></div>
  ${c ? `<p class="sub" style="margin-bottom:4px">${kindName(c.kind)} · ${Lib.count(c.id)} cartes</p>${pathTags(c)}<button class="btn mini" data-a="go" data-v="catEdit:${c.id}">✏️ Modifier la catégorie</button>` : `<p class="sub">Les cartes ici ne sortent dans aucune partie. Range-les avec ⇄.</p>`}
  <button class="btn y" data-a="newCard" data-v="${p.id || ''}">+ Ajouter une carte ici</button>
  <div class="toolbar"><input id="catq" placeholder="🔎 Chercher…" value="${esc(p.q || '')}" data-live="q" autocomplete="off" data-keep="no"></div>
  ${list.length ? list.map(x => cardLine(x)).join('') : `<div class="empty">Aucune carte ${p.q ? 'trouvée' : 'pour l\'instant'}.</div>`}
  ${sheetHTML()}`;
};

/* ---------------- fiche carte / déplacement (panneau du bas) ---------------- */
let sheet = null; // {t:'card', id, cat} | {t:'move', id} | {t:'launch', id}
function openSheet(s) { sheet = s; render(true); setTimeout(() => { const f = document.querySelector('.sheet [autofocus]'); f && f.focus(); }, 60); }
function closeSheet() { sheet = null; render(true); }
function sheetHTML() {
  if (!sheet) return '';
  let inner = '';
  if (sheet.t === 'card') {
    const c = sheet.id ? Lib.card(sheet.id) : null;
    const catId = sheet.cat != null ? sheet.cat : (c ? c.cat : '');
    const cat = Lib.cat(catId); const k = cat ? cat.kind : 'choix';
    inner = `<h2 class="t">${c ? 'MODIFIER' : 'NOUVELLE'} <i>carte</i></h2>
      <label class="f" for="fc">Catégorie</label>
      <select id="fc" data-c="sheetCat">${Lib.d.cats.map(x => `<option value="${x.id}" ${x.id === catId ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}<option value="" ${!catId ? 'selected' : ''}>📥 À classer</option></select>
      ${k === 'possible' ? `<label class="f" for="fq">L'énoncé (réponses OUI / NON)</label><textarea id="fq" data-keep="no" placeholder="Ex : Faire un saut en parachute" autofocus>${esc(sheet.fq != null ? sheet.fq : c ? c.q : '')}</textarea>`
      : `<label class="f" for="fq">Question <span style="font-weight:600;text-transform:none">(facultatif, ex : « Ta soirée idéale »)</span></label><input id="fq" data-keep="no" value="${esc(sheet.fq != null ? sheet.fq : c ? c.q : '')}" placeholder="Laisse vide pour « A ou B ? »">
      <label class="f" for="fa">Choix 1</label><input id="fa" data-keep="no" value="${esc(sheet.fa != null ? sheet.fa : c ? c.a : '')}" placeholder="Ex : Ciné" autofocus>
      <label class="f" for="fb">Choix 2</label><input id="fb" data-keep="no" value="${esc(sheet.fb != null ? sheet.fb : c ? c.b : '')}" placeholder="Ex : Resto">`}
      <button class="btn big k" data-a="saveCard">${c ? 'Enregistrer' : 'Ajouter la carte'}</button>
      ${c ? '' : `<button class="btn" data-a="saveCard" data-v="more">Ajouter et en faire une autre</button>`}
      <button class="btn ghost" data-a="closeSheet">Annuler</button>`;
  } else if (sheet.t === 'move') {
    const c = Lib.card(sheet.id);
    inner = `<h2 class="t">RANGER <i>dans…</i></h2><p class="sub">${esc(c ? (c.q || c.a + ' ou ' + c.b) : '')}</p>
      ${Lib.d.cats.map(x => `<button class="lib-cat" data-a="moveTo" data-v="${x.id}" ${c && c.cat === x.id ? 'style="outline:3px solid var(--b)"' : ''}>${swatch(x)}<span class="nm">${esc(x.name)}<small>${kindName(x.kind)}</small></span></button>`).join('')}
      <button class="lib-cat" data-a="moveTo" data-v="" style="border-style:dashed">${swatch(null)}<span class="nm">📥 À classer</span></button>
      <button class="btn ghost" data-a="closeSheet">Annuler</button>`;
  } else if (sheet.t === 'launch') {
    const p = Lib.prep(sheet.id); if (!p) return '';
    const nAns = Object.keys(p.ans || {}).length;
    inner = `<h2 class="t">JOUER <i>${esc(p.name)}</i></h2><p class="sub">${p.cards.length} cartes</p>
      ${p.path === 'date' ? `
        ${nAns ? `<button class="btn big y" data-a="playPrep" data-v="solo">🤫 Seul(e) l'autre joue<small>Sur ce téléphone. L'autre devine tes ${nAns} réponses.</small></button>` : ''}
        <button class="btn big b" data-a="playPrep" data-v="mirror">📱 Face à face, les deux jouent<small>Écran coupé en deux, sans internet.</small></button>
        <button class="btn big" data-a="playPrep" data-v="online">📲 Chacun son téléphone<small>${nAns ? 'Tes réponses sont prêtes : seul(e) l\'autre joue.' : 'L\'autre scanne le QR code.'}</small></button>`
      : `<button class="btn big y" data-a="playPrep" data-v="online">🎉 Lancer entre potes<small>Les autres scannent le QR code.</small></button>`}
      <button class="btn ghost" data-a="closeSheet">Annuler</button>`;
  }
  return `<div class="sheet" data-a="sheetBg"><div class="in" data-stop="1">${inner}</div></div>`;
}
Object.assign(act, {
  sheetBg(v, b, e) { if (e.target === b) closeSheet(); },
  closeSheet() { closeSheet(); },
  newCard(v) { openSheet({t: 'card', id: null, cat: v || ''}); },
  editCard(v) { openSheet({t: 'card', id: v}); },
  sheetCat(v) { const g = id => { const e = $('#' + id); return e ? e.value : null; }; sheet.fq = g('fq'); sheet.fa = g('fa'); sheet.fb = g('fb'); sheet.cat = v; render(true); },
  saveCard(v) {
    const g = id => { const e = $('#' + id); return e ? e.value.trim() : ''; };
    const cat = $('#fc').value; const k = (Lib.cat(cat) || {}).kind || 'choix';
    const o = k === 'possible' ? {cat, q: g('fq'), a: 'OUI', b: 'NON'} : {cat, q: g('fq'), a: g('fa'), b: g('fb')};
    if (k === 'possible' && !o.q) { toast('Écris l\'énoncé'); return; }
    if (k !== 'possible' && (!o.a || !o.b)) { toast('Il faut les deux choix'); return; }
    if (sheet.id) { Lib.updCard(sheet.id, o); toast('Carte enregistrée'); closeSheet(); }
    else { Lib.addCard(o); toast('Carte ajoutée ✔'); if (v === 'more') openSheet({t: 'card', id: null, cat}); else closeSheet(); }
  },
  moveCard(v) { openSheet({t: 'move', id: v}); },
  moveTo(v) { Lib.updCard(sheet.id, {cat: v}); const c = Lib.cat(v); toast('Rangée dans « ' + (c ? c.name : 'À classer') + ' »'); closeSheet(); },
  delCard(v, b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Sûr ?'; b.style.background = 'var(--r)'; setTimeout(() => { if (b.isConnected) { b.textContent = '🗑'; b.style.background = ''; delete b.dataset.sure; } }, 2500); return; }
    Lib.delCard(v); toast('Carte supprimée'); render(true);
  }
});
document.addEventListener('click', e => { if (e.target.closest('[data-stop]') && !e.target.closest('[data-a]')) e.stopPropagation(); }, true);

/* ---------------- créer / modifier une catégorie ---------------- */
let catDraft = null;
V.catEdit = p => {
  const c = p.id ? Lib.cat(p.id) : null;
  if (!catDraft || catDraft.for !== (p.id || 'new')) catDraft = c ? {for: c.id, name: c.name, color: c.color, kind: c.kind, paths: (c.paths || []).slice()} : {for: 'new', name: '', color: 'b', kind: 'choix', paths: ['date']};
  const d = catDraft;
  return `<button class="back" data-a="go" data-v="${c ? 'cat:' + c.id : 'lib'}">← Retour</button>
  <h2 class="t">${c ? 'MODIFIER' : 'NOUVELLE'} <i>catégorie</i></h2>
  <label class="f" for="cname">Nom</label><input id="cname" value="${esc(d.name)}" placeholder="Ex : On se découvre" maxlength="40" data-live-draft="1">
  <label class="f">Couleur des cartes</label>
  <div class="colors">${['y', 'r', 'b', 'w'].map(x => `<button class="sw-${x} ${d.color === x ? 'on' : ''}" data-a="cdColor" data-v="${x}" title="${COLOR_NAMES[x]}"></button>`).join('')}</div>
  <label class="f">Type de cartes</label>
  <div class="modes"><button class="mode ${d.kind === 'choix' ? 'on' : ''}" data-a="cdKind" data-v="choix"><b>A ou B</b><span>Deux choix (avec une question si tu veux).</span></button>
  <button class="mode ${d.kind === 'possible' ? 'on' : ''}" data-a="cdKind" data-v="possible"><b>Possible ?</b><span>Un énoncé, réponses OUI / NON.</span></button></div>
  <label class="f">Apparaît dans le parcours</label>
  <div class="checks">${['potes', 'date'].map(x => `<button class="check ${d.paths.includes(x) ? 'on' : ''}" data-a="cdPath" data-v="${x}">${d.paths.includes(x) ? '✔' : '○'} ${PATH_NAMES[x]}</button>`).join('')}</div>
  <button class="btn big k" data-a="cdSave" style="margin-top:20px">${c ? 'Enregistrer' : 'Créer la catégorie'}</button>
  ${c ? `<button class="btn ghost" data-a="cdDel">🗑 Supprimer la catégorie <small>Ses ${Lib.count(c.id)} cartes iront dans « À classer ».</small></button>` : ''}`;
};
document.addEventListener('input', e => { if (e.target.id === 'cname' && catDraft) catDraft.name = e.target.value; });
Object.assign(act, {
  cdColor(v) { catDraft.color = v; render(true); },
  cdKind(v) { catDraft.kind = v; render(true); },
  cdPath(v) { const i = catDraft.paths.indexOf(v); if (i >= 0) catDraft.paths.splice(i, 1); else catDraft.paths.push(v); render(true); },
  cdSave() {
    const d = catDraft; d.name = ($('#cname').value || '').trim();
    if (!d.name) { toast('Donne un nom à la catégorie'); return; }
    if (!d.paths.length) { toast('Choisis au moins un parcours'); return; }
    let id = nav.p.id;
    if (id) Lib.updCat(id, {name: d.name, color: d.color, kind: d.kind, paths: d.paths});
    else id = Lib.addCat({name: d.name, color: d.color, kind: d.kind, paths: d.paths}).id;
    catDraft = null; toast('Catégorie enregistrée ✔'); go('cat', {id});
  },
  cdDel(v, b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.firstChild.textContent = 'Appuie encore pour supprimer '; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.firstChild.textContent = '🗑 Supprimer la catégorie '; } }, 3000); return; }
    Lib.delCat(nav.p.id); catDraft = null; toast('Catégorie supprimée'); go('lib');
  }
});

/* ---------------- synchro & sauvegarde ---------------- */
V.libset = () => `<button class="back" data-a="go" data-v="lib">← Mes cartes</button>
  <h2 class="t">SYNCHRO <i>&amp; sauvegarde</i></h2>
  <div class="box">${syncBadge()}
  ${Sync.cfg() ? `<p class="sub" style="margin-top:10px">Tes cartes, catégories et parties préparées sont enregistrées en ligne sous ce code. Mets le <b>même code</b> sur tes autres appareils pour retrouver tout.</p>
    <div class="code" style="font-size:30px;letter-spacing:3px">${esc(Sync.code())}</div>
    <label class="f" for="scode">Utiliser le code d'un autre appareil</label>
    <div class="row"><input id="scode" class="grow" placeholder="xxxx-xxxx" autocomplete="off" data-keep="no"><button class="btn b" data-a="setCode">OK</button></div>
    <button class="btn mini" data-a="syncNow">🔄 Synchroniser maintenant</button>`
  : `<p class="sub" style="margin-top:10px">La synchro en ligne n'est pas encore branchée (voir le fichier <b>GUIDE.md</b>). En attendant, tout est enregistré sur ce téléphone : pense à exporter une sauvegarde.</p>`}</div>
  <h3>Sauvegarde dans un fichier</h3>
  <div class="links"><button class="btn y" data-a="exportLib">⬇️ Exporter</button><button class="btn" data-a="importLib">⬆️ Importer</button></div>
  <input type="file" id="impf" accept=".json,application/json" style="display:none">
  <h3>Cartes de base</h3>
  <p class="sub">Remet les ${window.RC_DEFAULT.cards.length} cartes d'origine comme au premier jour. Tes cartes et catégories créées sont gardées.</p>
  <button class="btn ghost" data-a="resetLib">↺ Remettre les cartes de base</button>`;
Object.assign(act, {
  setCode() {
    const v = ($('#scode').value || '').trim().toLowerCase();
    if (!/^[a-z0-9]{4}-[a-z0-9]{4}$/.test(v)) { toast('Le code ressemble à abcd-1234'); return; }
    Sync.setCode(v); toast('Code enregistré, récupération…'); Sync.pull(true).then(() => render(true));
  },
  syncNow() { Sync.pull().then(() => render(true)); },
  exportLib() {
    const blob = new Blob([JSON.stringify(Lib.d, null, 1)], {type: 'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'rapide-et-curieux-cartes.json'; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  },
  importLib() { const f = $('#impf'); f.onchange = () => { const file = f.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (Lib.replace(d, Date.now())) { Lib.save(); toast('Cartes importées ✔'); render(true); } else toast('Fichier non reconnu'); } catch (e) { toast('Fichier illisible'); } }; r.readAsText(file); }; f.click(); },
  resetLib(v, b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Appuie encore pour confirmer'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '↺ Remettre les cartes de base'; } }, 3000); return; }
    Lib.resetDefault(); toast('Cartes de base remises'); render(true);
  }
});

/* =====================================================================
   PRÉPARER UNE PARTIE
   ===================================================================== */
function prepRow(p) {
  const nAns = Object.keys(p.ans || {}).length;
  return `<div class="prep"><div class="pt"><b>${esc(p.name)}</b><div class="meta"><span class="tg ${p.path}">${PATH_NAMES[p.path]}</span> · ${p.cards.length} carte${p.cards.length > 1 ? 's' : ''}${p.path === 'date' ? ` · ${nAns}/${p.cards.length} réponses prêtes` : ''}</div></div>
    <div class="pa"><button data-a="go" data-v="prep:${p.id}">✏️ Cartes</button>${p.path === 'date' ? `<button data-a="go" data-v="prepAns:${p.id}">🤫 Mes réponses</button>` : ''}<button class="go" data-a="launchPrep" data-v="${p.id}" ${p.cards.length ? '' : 'disabled'}>Jouer ▶</button></div></div>`;
}
V.preps = () => `<button class="back" data-a="home">← Accueil</button>
  <h2 class="t">PRÉPARER <i>une partie</i></h2>
  <p class="sub">Choisis tes cartes à l'avance, dans l'ordre que tu veux. Pour une partie à deux, tu peux aussi répondre avant : le jour J, seule l'autre personne joue, et à la fin vos réponses s'affichent côte à côte.</p>
  <div class="links"><button class="btn b" data-a="newPrep" data-v="date">+ Partie à deux</button><button class="btn y" data-a="newPrep" data-v="potes">+ Entre potes</button></div>
  ${Lib.d.preps.length ? Lib.d.preps.slice().reverse().map(prepRow).join('') : `<div class="empty">Aucune partie préparée pour l'instant.</div>`}
  ${sheetHTML()}`;
Object.assign(act, {
  newPrep(v) {
    const n = Lib.d.preps.filter(p => p.path === v).length + 1;
    const p = {id: 'p' + rid(7), name: (v === 'date' ? 'Partie n°' : 'Soirée n°') + n, path: v, cards: [], ans: {}, created: Date.now()};
    Lib.d.preps.push(p); Lib.save(); go('prep', {id: p.id, f: v === 'date' ? 'date' : 'classiques'});
  },
  launchPrep(v) { openSheet({t: 'launch', id: v}); },
  playPrep(v) {
    const p = Lib.prep(sheet.id); sheet = null;
    if (!me.name) { toast('Entre d\'abord ton prénom sur l\'accueil'); go('home'); return; }
    if (v === 'online') { startHost(p.path); S.prep = {id: p.id, name: p.name, n: p.cards.length, ans: Object.keys(p.ans || {}).length}; pushState(); return; }
    Loc = {phase: 'setup', mirror: v === 'mirror', solo: v === 'solo', prepId: p.id, other: store.get('rc_other', ''), cats: ['date'], nb: 20};
    render(true);
  }
});

/* ---------------- choisir les cartes d'une partie ---------------- */
V.prep = p => {
  const pr = Lib.prep(p.id); if (!pr) return V.preps();
  const f = p.f != null ? p.f : (pr.path === 'date' ? 'date' : 'classiques');
  const pool = filterCards(f === '*' ? Lib.d.cards : Lib.cards(f), p.q).filter(c => c.a && c.b);
  const inSet = new Set(pr.cards);
  const chosen = pr.cards.map(id => Lib.card(id)).filter(Boolean);
  const tab = p.tab || 'add';
  return `<button class="back" data-a="go" data-v="preps">← Parties préparées</button>
  <label class="f" for="pname">Nom de la partie</label>
  <input id="pname" value="${esc(pr.name)}" maxlength="40" data-c="prepName">
  <div class="checks" style="margin-top:10px">${['date', 'potes'].map(x => `<button class="check ${pr.path === x ? 'on' : ''}" data-a="prepPath" data-v="${x}">${pr.path === x ? '✔' : '○'} ${PATH_NAMES[x]}</button>`).join('')}</div>
  <div class="seg" style="margin-top:16px"><button class="${tab === 'add' ? 'on' : ''}" data-a="prepTab" data-v="add">+ Ajouter</button><button class="${tab === 'list' ? 'on' : ''}" data-a="prepTab" data-v="list">Ma sélection (${chosen.length})</button></div>
  ${tab === 'list' ? `
    ${chosen.length ? chosen.map((c, i) => cardLine(c, {num: i + 1, act: 'noop', side: `<div class="side-b"><button data-a="prepUp" data-v="${c.id}" ${i ? '' : 'disabled'}>▲</button><button data-a="prepDown" data-v="${c.id}" ${i < chosen.length - 1 ? '' : 'disabled'}>▼</button><button data-a="prepRm" data-v="${c.id}">✕</button></div>`})).join('') : `<div class="empty">Aucune carte choisie. Va dans « + Ajouter ».</div>`}
    ${chosen.length ? `<button class="btn ghost" data-a="prepShuffle">🔀 Mélanger l'ordre</button>` : ''}`
  : `<div class="toolbar"><select id="pf" data-c="prepFilter">${Lib.d.cats.map(c => `<option value="${c.id}" ${f === c.id ? 'selected' : ''}>${esc(c.name)} (${Lib.count(c.id)})</option>`).join('')}<option value="*" ${f === '*' ? 'selected' : ''}>Toutes les cartes</option></select></div>
    <div class="toolbar"><input id="pq" placeholder="🔎 Chercher…" value="${esc(p.q || '')}" data-live="q" autocomplete="off" data-keep="no"></div>
    <div class="toolbar"><button class="btn mini y" data-a="prepRand" data-v="10">+10 au hasard</button><button class="btn mini" data-a="prepRand" data-v="5">+5 au hasard</button><button class="btn mini" data-a="newCardPrep">+ Écrire une carte</button></div>
    <p class="small" style="text-align:left">Touche une carte pour l'ajouter ou la retirer.</p>
    ${pool.slice(0, 120).map(c => cardLine(c, {sel: inSet.has(c.id), act: 'prepToggle', side: `<div class="side-b"><button data-a="prepToggle" data-v="${c.id}" style="background:${inSet.has(c.id) ? 'var(--b);color:#fff' : 'var(--w)'}">${inSet.has(c.id) ? '✔' : '+'}</button></div>`})).join('')}
    ${pool.length > 120 ? `<p class="small">… et ${pool.length - 120} autres : utilise la recherche.</p>` : ''}`}
  <div style="position:sticky;bottom:10px;margin-top:16px">${pr.path === 'date' && chosen.length ? `<button class="btn b" data-a="go" data-v="prepAns:${pr.id}">🤫 Répondre à l'avance (${Object.keys(pr.ans || {}).length}/${chosen.length})</button>` : ''}
  <button class="btn k" data-a="go" data-v="preps">✔ Terminé</button></div>
  ${sheetHTML()}`;
};
const curPrep = () => Lib.prep(nav.p.id);
Object.assign(act, {
  noop() {},
  prepName(v) { const p = curPrep(); p.name = (v || '').trim() || p.name; Lib.save(); },
  prepPath(v) { const p = curPrep(); p.path = v; Lib.save(); render(true); },
  prepTab(v) { nav.p.tab = v; render(true); },
  prepFilter(v) { nav.p.f = v; nav.p.q = ''; render(true); },
  prepToggle(v) { const p = curPrep(); const i = p.cards.indexOf(v); if (i >= 0) { p.cards.splice(i, 1); if (p.ans) delete p.ans[v]; } else p.cards.push(v); Lib.save(); render(true); },
  prepRm(v) { act.prepToggle(v); },
  prepUp(v) { const p = curPrep(); const i = p.cards.indexOf(v); if (i > 0) { [p.cards[i - 1], p.cards[i]] = [p.cards[i], p.cards[i - 1]]; Lib.save(); render(true); } },
  prepDown(v) { const p = curPrep(); const i = p.cards.indexOf(v); if (i >= 0 && i < p.cards.length - 1) { [p.cards[i + 1], p.cards[i]] = [p.cards[i], p.cards[i + 1]]; Lib.save(); render(true); } },
  prepShuffle() { const p = curPrep(); shuffle(p.cards); Lib.save(); render(true); },
  prepRand(v) {
    const p = curPrep(); const f = nav.p.f != null ? nav.p.f : (p.path === 'date' ? 'date' : 'classiques');
    const pool = shuffle((f === '*' ? Lib.d.cards : Lib.cards(f)).filter(c => c.a && c.b && !p.cards.includes(c.id))).slice(0, +v);
    if (!pool.length) { toast('Plus de cartes à ajouter ici'); return; }
    p.cards.push(...pool.map(c => c.id)); Lib.save(); toast('+' + pool.length + ' cartes'); render(true);
  },
  newCardPrep() { const f = nav.p.f != null ? nav.p.f : (curPrep().path === 'date' ? 'date' : 'classiques'); openSheet({t: 'card', id: null, cat: f === '*' ? '' : f, toPrep: curPrep().id}); }
});
/* une carte écrite depuis « Préparer » est ajoutée directement à la partie */
const _saveCard = act.saveCard;
act.saveCard = function (v) {
  const toPrep = sheet && sheet.toPrep; const before = Lib.d.cards.length;
  _saveCard(v);
  if (toPrep && Lib.d.cards.length > before) { const p = Lib.prep(toPrep); const c = Lib.d.cards[Lib.d.cards.length - 1]; if (p && !p.cards.includes(c.id)) { p.cards.push(c.id); Lib.save(); render(true); } }
};

/* ---------------- répondre à l'avance ---------------- */
V.prepAns = p => {
  const pr = Lib.prep(p.id); if (!pr) return V.preps();
  pr.ans = pr.ans || {};
  const cards = pr.cards.map(id => Lib.card(id)).filter(Boolean);
  if (!cards.length) return `<button class="back" data-a="go" data-v="prep:${pr.id}">← Retour</button><div class="empty">Choisis d'abord des cartes.</div>`;
  let i = p.i != null ? p.i : cards.findIndex(c => !pr.ans[c.id]);
  if (i < 0) i = cards.length; // tout est répondu
  const done = Object.keys(pr.ans).filter(id => pr.cards.includes(id)).length;
  const bar = `<div class="progress"><i style="width:${Math.round(100 * done / cards.length)}%"></i></div>`;
  if (i >= cards.length) return `<button class="back" data-a="go" data-v="prep:${pr.id}">← Cartes</button>
    <h2 class="t">C'EST <i>prêt</i> 🤫</h2>${bar}<p class="sub">Tu as répondu à ${done} carte${done > 1 ? 's' : ''} sur ${cards.length}. Le jour J, l'autre jouera et devinera tes choix.</p>
    ${cards.map((c, k) => `<div class="crd"><span class="num">${k + 1}</span><div class="bd" data-a="ansGo" data-v="${k}"><div class="q">${esc(qTitle(Lib.game(c)))}</div><div class="ab">${pr.ans[c.id] ? esc(optTxt(Lib.game(c), pr.ans[c.id])) : '<i>pas répondu</i>'}</div></div></div>`).join('')}
    <button class="btn big y" data-a="launchPrep" data-v="${pr.id}">Jouer ▶</button>${sheetHTML()}`;
  const q = Lib.game(cards[i]);
  return `<button class="back" data-a="go" data-v="prep:${pr.id}">← Cartes</button>
  <div class="hdr"><span>Carte ${i + 1} / ${cards.length}</span>${catBadge(q)}</div>${bar}
  <div class="step">Ta réponse, <i>en secret</i></div>
  ${cardHTML(q, {act: 'ansSet', pre: i + ':', sel: pr.ans[q.id] || null, selLabel: 'MOI'})}
  <div class="ctrl"><button class="btn" data-a="ansGo" data-v="${i - 1}" ${i ? '' : 'disabled'}>◀ Précédente</button><button class="btn" data-a="ansGo" data-v="${i + 1}">${i + 1 >= cards.length ? 'Récap ▶' : 'Passer ▶'}</button></div>`;
};
Object.assign(act, {
  ansSet(v) {
    const [i, c] = v.split(':'); const pr = curPrep(); const id = pr.cards.filter(x => Lib.card(x))[+i];
    pr.ans[id] = c; Lib.save(); beep(c === 'a' ? 520 : 440, .06); buzz(15);
    setTimeout(() => { nav.p.i = +i + 1; render(true); }, 220);
    render(true);
  },
  ansGo(v) { nav.p.i = Math.max(0, +v); render(true); window.scrollTo(0, 0); }
});
