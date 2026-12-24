// Tests du générateur d'exercices — lancer avec : node test-exercises.cjs
const M = require('./exercises.js');
const fail = m => { throw Error(m); };
let n = 0;

for (let t = 0; t < M.THEMES.length; t++) for (let l = 1; l <= 3; l++) for (let i = 0; i < 200; i++) {
  const e = M.generate(t, l); n++;
  if (!Number.isFinite(e.answer)) fail(`Réponse invalide t${t} l${l}`);
  if (!e.question || !e.correction || !e.hints.length) fail(`Énoncé incomplet t${t} l${l}`);
  if (/undefined|NaN|Infinity/.test(e.question + e.correction)) fail(`Texte cassé t${t} l${l} : ${e.question}`);
  if (/\d[.,]\d{7,}|e[-+]\d/.test(e.question + e.correction)) fail(`Nombre mal formaté t${t} l${l} : ${e.question} | ${e.correction}`);
  if (!M.check(e, String(e.answer)).ok) fail(`Bonne réponse refusée t${t} l${l} : ${e.answer}`);
  if (!M.check(e, String(e.answer).replace('.', ',')).ok) fail(`Virgule refusée t${t} l${l}`);
  // Une erreur d'une unité sur un résultat entier doit être refusée
  if (e.exact && M.check(e, String(e.answer + 1)).ok) fail(`Réponse fausse acceptée t${t} l${l} : ${e.answer + 1}`);
  // Zéro ne doit jamais être accepté pour un résultat non nul
  if (e.answer !== 0 && M.check(e, '0').ok) fail(`0 accepté t${t} l${l} pour ${e.answer}`);
}

const eq = (s, v) => { const p = M.parse(s); if (Math.abs(p - v) > 1e-12 * Math.max(1, Math.abs(v))) fail(`Parse ${s} → ${p}, attendu ${v}`); };
eq('3/4', 0.75); eq('2,5', 2.5); eq('1e-3', 0.001); eq('-4.2', -4.2); eq('−7', -7);
eq('2,5×10^-3', 0.0025); eq('2.5*10^3', 2500); eq('10^-6', 1e-6); eq('1 200', 1200); eq('3x10^(4)', 30000);

// Arrondis : 2/7 ≈ 0,2857 → 0,29 accepté, 0,3 refusé (1 seul chiffre significatif)
const frac = { answer: 2 / 7, exact: false };
if (!M.check(frac, '0,29').ok || !M.check(frac, '0,286').ok) fail('Arrondi correct refusé');
if (M.check(frac, '0,3').ok || M.check(frac, '0,28').ok) fail('Arrondi incorrect accepté');

console.log(`OK — ${n} exercices générés et vérifiés, saisie et arrondis contrôlés`);

// ---- Exercices interactifs ----
const X = require('./interactifs.js');
let m = 0;
for (let t = 0; t < M.THEMES.length; t++) for (const k of X.kindsFor(t)) for (let i = 0; i < 150; i++) {
  const e = X.generate(t, 1 + (i % 3), Math.random, k); m++;
  const txt = JSON.stringify(e);
  if (/undefined|NaN|Infinity/.test(txt)) fail(`Interactif cassé t${t} ${k} : ${txt.slice(0, 200)}`);
  if (k === 'choix' && (e.okIndex < 0 || new Set(e.opts).size !== e.opts.length || e.opts.length < 3)) fail(`Choix invalide t${t} : ${e.opts}`);
  if (k === 'erreur' && !(e.bad >= 0 && e.bad < e.lines.length)) fail(`Erreur invalide t${t}`);
  if (k === 'ordre' && (e.order.length !== e.steps.length || e.order.every((v, j) => v === j))) fail(`Ordre invalide t${t}`);
  if (k === 'toucher' && !(e.ok >= 0 && e.ok < e.pts.length)) fail(`Point cible introuvable t${t}`);
  if (k === 'tri' && (!e.parts.some(p => p[1]) || !e.parts.some(p => !p[1]))) fail(`Tri invalide t${t}`);
}
const covered = M.THEMES.map((_, t) => t).filter(t => X.kindsFor(t).length).length;
if (M.ORDER.length !== M.THEMES.length || new Set(M.ORDER).size !== M.THEMES.length) fail('ORDER incomplet');
const C = require('./cours.js'); if (C.length !== M.THEMES.length) fail('Fiches de cours manquantes');
console.log(`OK — ${m} exercices interactifs générés (${covered}/${M.THEMES.length} thèmes couverts)`);

// ---- Style impersonnel ----
const TU = /(^|[^\p{L}])(tu|ton|ta|tes|toi|t’\p{L}+)(?=[^\p{L}]|$)/iu;
for (let t = 0; t < M.THEMES.length; t++) for (let l = 1; l <= 3; l++) for (let i = 0; i < 60; i++) {
  const e = M.generate(t, l), x = X.generate(t, l);
  for (const s of [e.question, e.correction, ...e.hints, JSON.stringify(x)]) if (TU.test(s)) fail(`Tutoiement t${t} l${l} : ${s}`);
}

// ---- Maîtrise ----
const P = require('./progress.js');
for (let i = 0; i < 100; i++) P.record(0, 1, true);
if (P.theme(0).mastery > 40.01) fail('Le niveau 1 seul ne doit pas dépasser 40 %');
if (P.global() > 4) fail('Le niveau global doit porter sur tous les thèmes');
if (P.nextLevel(0) !== 2) fail('Niveau conseillé attendu : 2');
P.reset(); for (let i = 0; i < 20; i++) P.record(1, 1, true, 0);
if (P.theme(1).mastery !== 0) fail('Correction affichée : aucun gain attendu');
P.reset(); for (let i = 0; i < 60; i++) P.record(2, 3, true);
if (P.theme(2).mastery < 99) fail('Le niveau 3 maîtrisé doit valider les niveaux inférieurs');
const before = P.theme(2).lv.slice(); P.record(2, 2, false);
if (!(P.theme(2).lv[1] < before[1]) || P.theme(2).lv[0] !== before[0]) fail('Une erreur ne doit toucher que le niveau travaillé');
P.reset();
console.log('OK — style impersonnel et calcul de la maîtrise contrôlés');

// ---- Explication des erreurs ----
let pieges = 0;
for (let t = 0; t < M.THEMES.length; t++) for (let l = 1; l <= 3; l++) for (let i = 0; i < 200; i++) {
  const e = M.generate(t, l);
  if (!e.tr.length) fail(`Aucune erreur classique prévue : ${e.question}`);
  for (const [v, m] of e.tr) {
    if (!m || /undefined|NaN|\$\{/.test(m) || TU.test(m)) fail(`Message d'erreur invalide t${t} l${l} : ${m}`);
    if (!Number.isFinite(v)) continue;
    const r = M.check(e, String(v)); pieges++;
    if (!r.ok && !r.why) fail(`Erreur classique non expliquée t${t} l${l} : ${e.question} → ${v}`);
  }
}
const gen = { answer: 12.5, exact: false, unit: 'min', question: '' };
if (!/signe/.test(M.check(gen, '-12,5').why) || !/10 fois/.test(M.check(gen, '125').why) || !/60 fois/.test(M.check(gen, '750').why)) fail('Fautes générales non reconnues');
if (M.check(gen, '40').why) fail('Une erreur inconnue ne doit pas recevoir d’explication inventée');

// ---- Problèmes complets ----
const PBS = require('./problemes.js'); let np = 0;
for (let i = 0; i < PBS.PB.length; i++) { const seen = new Set();
  for (let j = 0; j < 400; j++) {
    const p = PBS.generate(i); np++;
    if (/undefined|NaN|Infinity|\$\{/.test(JSON.stringify(p)) || TU.test(JSON.stringify([p.ctx, p.bilan, p.lien, p.qs.map(q => [q.question, q.q, q.hints, q.correction, q.why])]))) fail(`Problème cassé ${i} : ${JSON.stringify(p).slice(0, 400)}`);
    if (p.qs.length !== 4 || !p.bilan || !p.lien) fail(`Problème incomplet ${i}`);
    for (const q of p.qs) {
      if (q.opts) { if (!(q.ok >= 0 && q.ok < q.opts.length)) fail(`Aucun choix correct, problème ${i} : ${p.ctx}`); seen.add(q.lab + q.ok); continue; }
      if (!M.check(q, String(q.answer)).ok) fail(`Bonne réponse refusée, problème ${i} : ${q.question}`);
      // le résultat écrit dans la correction doit être accepté
      const nums = q.correction.replace(/[\s\u202f\u00a0](?=\d{3})/g, '').match(/−?\d+(?:,\d+)?(?: ?× ?10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/g) || [];
      if (q.unit !== 'Bq' && !nums.some(x => M.check(q, x).ok)) fail(`Correction incohérente, problème ${i} : ${q.correction} (attendu ${q.answer})`);
      for (const [v] of q.tr) if (Number.isFinite(v) && !M.check(q, String(v)).ok && !M.check(q, String(v)).why) fail(`Piège non expliqué, problème ${i}`);
    }
  }
  if (seen.size < 2) fail(`Problème ${i} : la décision est toujours la même`);
}
console.log(`OK — ${pieges} erreurs classiques et ${np} problèmes complets contrôlés`);

// ---- Séries ----
const Z = require('./series.js'); let ns = 0, refus = 0;
for (let i = 0; i < 3000; i++) {
  const R = n => Math.floor(Math.random() * n), pickSet = (n) => { const a = Array.from({ length: n }, (_, j) => j).filter(() => R(2)); return a.length ? a : [R(n)]; };
  const s = { themes: pickSet(M.THEMES.length), levels: pickSet(3).map(x => x + 1), n: [5, 10, 15, 20][R(4)], aide: !!R(2), diff: !!R(2), seed: R(65536) };
  const c = Z.encode(s); if (c.length !== 10) fail(`Code de série trop long : ${c}`);
  if (JSON.stringify(Z.decode(Z.pretty(c).toLowerCase())) !== JSON.stringify(s)) fail(`Code de série mal relu : ${c}`);
  if (i < 600) { const save = Math.random, a = Z.build(s, 7); Math.random = () => fail('Tirage non reproductible dans une série'); const b = Z.build(Z.decode(c), 7); Math.random = save; ns++;
    if (JSON.stringify(a) !== JSON.stringify(b) || a.length !== s.n) fail(`Série non reproductible : ${c}`);
    if (s.diff && JSON.stringify(a) === JSON.stringify(Z.build(s, 8))) fail(`Variantes identiques : ${c}`);
    if (s.themes.length <= s.n && new Set(a.map(e => e.theme)).size !== s.themes.length) fail(`Thème oublié : ${c}`); }
  const k = R(10), bad = c.slice(0, k) + (c[k] === 'A' ? 'B' : 'A') + c.slice(k + 1); if (!Z.decode(bad)) refus++;
}
for (const x of ['', 'ABC', '0000000000', 'IIIIIIIIII', null]) if (Z.decode(x)) fail(`Code invalide accepté : ${x}`);
if (refus < 2700) fail(`Fautes de frappe mal détectées : ${refus} / 3000`);
console.log(`OK — ${ns} séries reproductibles, ${Math.round(refus / 30)} % des fautes de frappe d'un caractère refusées`);

// ---- Probabilités et médianes : pas de tolérance qui validerait une réponse fausse ----
for (let i = 0; i < 3000; i++) { const e = M.generate(14, 2 + i % 2);
  if (/ne tombe pas|au moins un/.test(e.question) && (M.check(e, '1').ok || !M.check(e, String(e.answer)).ok)) fail(`Probabilité 1 acceptée : ${e.question}`);
  if (/médiane/.test(e.question) && M.check(e, String(Math.floor(e.answer))).ok && !Number.isInteger(e.answer)) fail(`Médiane tronquée acceptée : ${e.question}`);
}
console.log('OK — réponses strictes en probabilités');

// ---- Accueil évolutif ----
const A = require('./paliers.js'), couverts = A.PALIERS.flatMap(p => p.themes).sort((a, b) => a - b);
if (couverts.join() !== M.THEMES.map((_, i) => i).join()) fail('Chaque thème doit être dans un palier et un seul');
P.reset(); const reussir = (i, l = 1) => { let k = 0; while (P.theme(i).lv[l - 1] < 60 && k++ < 50) P.record(i, l, true); };
if (A.action().type !== 'test' || A.stage() !== 0 || A.activites().join() !== 'series') fail('Accueil de départ incorrect');
P.record(1, 1, true); let ac = A.action(); if (ac.type !== 'theme' || ac.theme !== 1) fail('Le thème déjà commencé doit être proposé d’abord');
A.PALIERS[0].themes.forEach(i => reussir(i)); if (A.stage() !== 1 || !P.news() || !A.activites().includes('warmup')) fail('Passage au palier 2 non détecté');
P.seen(); if (P.news()) fail('Annonce répétée'); for (let i = 0; i < 9; i++) P.record(0, 1, false); if (A.stage() !== 1) fail('Un palier atteint ne doit pas être perdu');
A.PALIERS[1].themes.concat(A.PALIERS[2].themes).forEach(i => reussir(i)); if (A.stage() !== 3 || A.action().type !== 'probleme') fail('Le problème complet doit être proposé au palier 4');
P.problemDone(); if (A.action().type !== 'theme') fail('Après un problème, retour aux thèmes');
for (let g = 0; g < 400 && A.action().type === 'theme'; g++) { const x = A.action(); P.record(x.theme, x.level, true); } if (A.action().type !== 'probleme' || A.stage() !== 4) fail('Fin de parcours incohérente');
P.reset(); const okT = A.PALIERS[0].themes; P.diagnostic({ score: 4, total: 15, themes: M.ORDER, byTheme: M.ORDER.map(i => okT.includes(i)) });
if (A.stage() !== 1 || A.action().theme !== 3) fail('Un palier réussi au test de départ doit être passé');
P.reset(); P.diagnostic({ score: 13, total: 13, byTheme: Array(13).fill(true) }); if (A.stage() !== 0) fail('Ancien test sans thèmes : ne pas interpréter'); P.reset();
if (A.stage() !== 0 || P.news()) fail('Remise à zéro incomplète');
console.log('OK — accueil évolutif contrôlé');
P.reset(); M.THEMES.forEach((_, i) => { if (A.PALIERS[0].themes.includes(i)) for (let k = 0; k < 9; k++) P.record(i, 1, true); }); A.stage(); if (P.news()) fail('Pas d’annonce au premier affichage d’une progression existante'); P.reset();
