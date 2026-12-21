/* =====================================================================
   Affichage d'une carte de jeu (partagé par tous les modes)
   q = {id, k:'choix'|'possible', q, a, b, col:'y'|'r'|'b'|'w', cn}
   ===================================================================== */
function cardHTML(q, o) {
  o = o || {};
  const sel = o.sel || null;
  const lab = o.selLabel || 'TON CHOIX';
  const hasQ = !!q.q;
  const cls = ['card', 'c-' + (q.col || 'y'), 'k-' + q.k, sel ? 'dim' : '', o.ro ? 'ro' : '', o.lr ? 'lr' : '', hasQ ? 'hasq' : '', o.pop ? 'pop' : ''].join(' ');
  const btn = (v, cl, txt) => `<button class="half ${cl} ${sel === v ? 'sel' : ''}" data-sel="${esc(lab)}" ${o.ro ? '' : `data-a="${o.act || 'ans'}" data-v="${(o.pre || '') + v}"`}>${esc(txt)}</button>`;
  const top = hasQ ? `<div class="qline">${q.k === 'possible' ? '<small>Possible pour toi ?</small>' : (o.topLabel ? `<small>${esc(o.topLabel)}</small>` : '')}<b>${esc(q.q)}</b></div>` : '';
  return `<div class="${cls}">${top}<div class="opts">${btn('a', 'ha', q.a)}${hasQ ? '' : '<div class="ou">ou</div>'}${btn('b', 'hb', q.b)}</div></div>`;
}
const optTxt = (q, v) => v === 'a' ? q.a : v === 'b' ? q.b : '—';
const qTitle = q => q.q ? q.q : q.a + ' ou ' + q.b + ' ?';
function faCls(q, v) { const c = q.k === 'possible' ? 'p' : (q.col || 'y'); return (v === 'a' ? 'fa-' : 'fb-') + c; }
function catBadge(q) { return `<span class="badge ${'sw-' + (q.col || 'y')}" style="${q.col === 'r' ? '' : ''}">${esc((q.cn || '').toUpperCase())}</span>`; }

/* bloc « Date » : 1) pour toi  2) devine l'autre */
function dateStep(q, mine, other, o) {
  o = o || {};
  mine = mine || {};
  if (!mine.s) return `<div class="step">1 / 2 — <i>Pour toi, c'est quoi ?</i></div>` + cardHTML(q, Object.assign({}, o, {pre: 's', selLabel: 'MOI'}));
  if (!mine.g && !o.noGuess) return `<div class="step">2 / 2 — <i>Et ${esc(other)}, à ton avis ?</i></div>` + cardHTML(q, Object.assign({}, o, {pre: 'g', selLabel: esc(other).toUpperCase(), sel: null}))
    + `<button class="btn mini" data-a="${o.act || 'ans'}" data-v="s-">↩ Changer ma réponse</button>`;
  return `<div class="box center"><div class="step">C'est noté !</div>
    <div class="duel" style="margin:6px 0"><div><div class="who">Toi</div><div class="pick ${faCls(q, mine.s)}">${esc(optTxt(q, mine.s))}</div></div>
    ${o.noGuess ? '' : `<div><div class="who">Ton pari sur ${esc(other)}</div><div class="pick ${faCls(q, mine.g)}">${esc(optTxt(q, mine.g))}</div></div>`}</div>
    <button class="btn mini" data-a="${o.act || 'ans'}" data-v="s-">↩ Modifier</button></div>`;
}
/* révélation « Date » pour deux joueurs */
function dateReveal(q, P, A, opts) {
  opts = opts || {};
  // P = [{name, id}], A = {id: {s, g}}
  const [p1, p2] = P;
  const box = (p, o) => {
    const a = A[p.id] || {}, b = A[o.id] || {};
    const ok = a.g && b.s ? a.g === b.s : null;
    return `<div><div class="who">${esc(p.name)}</div><div class="pick ${faCls(q, a.s)}">${esc(optTxt(q, a.s))}</div>
      ${a.g ? `<div class="small" style="text-align:left;margin-top:6px">Pariait sur « ${esc(optTxt(q, a.g))} »</div><span class="verdict ${ok ? 'ok' : 'ko'}">${ok ? '✔ BIEN VU +1' : '✘ RATÉ'}</span>` : (opts.auto && p.auto ? '<div class="small" style="text-align:left;margin-top:6px">Réponse préparée à l\'avance</div>' : '')}</div>`;
  };
  const same = (A[p1.id] || {}).s && (A[p1.id] || {}).s === (A[p2.id] || {}).s;
  return `<div class="duel ${opts.anim ? 'st' : ''}" style="${opts.anim ? `animation-delay:${opts.delay || 0}s` : ''}">${box(p1, p2)}${box(p2, p1)}</div>
    <div class="msg ${opts.anim ? 'st' : ''}" style="${opts.anim ? `animation-delay:${(opts.delay || 0) + .5}s` : ''}">${same ? 'Même choix ! <i>Ça matche</i> 💘' : 'Pas le même choix… <i>ça se discute</i> 😏'}</div>`;
}
