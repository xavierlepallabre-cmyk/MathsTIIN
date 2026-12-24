// Maths TIIN — accueil évolutif : quatre paliers, une action conseillée. Rien n'est verrouillé.
(function(root){
 const node=typeof require!=='undefined',M=root.MathsExercises||(node?require('./exercises.js'):null),P=root.MathsProgress||(node?require('./progress.js'):null);
 const PALIERS=[
  {name:'Les bases',themes:[0,1,2,12]},
  {name:'Les outils du technicien',themes:[3,4,5,6]},
  {name:'Formules et figures',themes:[7,8,9,10]},
  {name:'Données et métier',themes:[11,14,13]}
 ];
 const SEUIL=60;
 // Activités : palier (compté à partir de 0) à partir duquel elles apparaissent sur l'accueil
 const ACTIVITES=[{id:'series',nom:'Séries',des:0},{id:'warmup',nom:'Échauffement',des:1},{id:'mental',nom:'Calcul mental',des:2},{id:'problemes',nom:'Problèmes complets',des:3}];
 // Un thème est acquis à 60 % au niveau 1, ou s'il a été réussi au dernier test de départ
 const test=i=>{const d=P.lastDiagnostic();return !!d&&Array.isArray(d.themes)&&Array.isArray(d.byTheme)&&d.byTheme[d.themes.indexOf(i)]===true};
 const acquis=i=>P.theme(i).lv[0]>=SEUIL||test(i);
 // Palier en cours : le premier incomplet. Un palier atteint le reste, même après quelques erreurs.
 function stage(){let k=P.reached();while(k<PALIERS.length&&PALIERS[k].themes.every(acquis))k++;return P.reach(k)}
 function action(){const s=stage();
  if(!P.attempts()&&!P.lastDiagnostic())return {type:'test',titre:'Test de départ',texte:`${M.THEMES.length} questions pour commencer au bon palier`,bouton:'Commencer le test'};
  if(s>=3&&!P.problems())return {type:'probleme',titre:'Un problème complet',texte:'Utiliser les outils des premiers paliers dans une situation professionnelle',bouton:'Choisir un problème'};
  const go=(i,l,t)=>({type:'theme',theme:i,level:l,titre:M.THEMES[i].name,texte:t,bouton:P.theme(i).attempts?'Continuer':'S’entraîner'});
  if(s<PALIERS.length){const reste=PALIERS[s].themes.filter(i=>!acquis(i));if(reste.length){const deja=reste.filter(i=>P.theme(i).attempts).sort((a,b)=>P.theme(b).lv[0]-P.theme(a).lv[0]);return go(deja.length?deja[0]:reste[0],1,`Palier ${s+1} · niveau 1`)}
   // palier déjà atteint puis redescendu : consolider le thème le plus faible
   const f=PALIERS[s].themes.slice().sort((a,b)=>P.theme(a).lv[0]-P.theme(b).lv[0])[0];return go(f,P.nextLevel(f),`Palier ${s+1} · niveau ${P.nextLevel(f)}`)}
  for(const l of [1,2,3])for(const p of PALIERS)for(const i of p.themes)if(P.theme(i).lv[l-1]<SEUIL&&!(l===1&&test(i)))return go(i,l,`Tous les paliers sont acquis · passer au niveau ${l}`);
  return {type:'probleme',titre:'Un problème complet',texte:'Tous les thèmes sont acquis aux trois niveaux',bouton:'Choisir un problème'}}
 const activites=(tout=false)=>{const s=stage();return ACTIVITES.filter(a=>tout||s>=a.des).map(a=>a.id)};
 root.MathsPaliers={PALIERS,ACTIVITES,SEUIL,acquis,stage,action,activites};if(typeof module!=='undefined'&&module.exports)module.exports=root.MathsPaliers;
})(globalThis);
