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
