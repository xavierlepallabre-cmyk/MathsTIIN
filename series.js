// Maths TIIN — séries imposées : l'enseignant compose, un QR code (ou un code court) donne la même série à tous.
// Le code contient tout : thèmes, niveaux, nombre de questions, options et graine de tirage. Rien n'est envoyé sur Internet.
// GEN : à augmenter dès que les énoncés d'exercises.js changent, pour qu'un ancien appareil refuse le code
// au lieu d'afficher d'autres questions que celles de l'enseignant.
(function(root){
 const M=root.MathsExercises||(typeof require!=='undefined'?require('./exercises.js'):null);
 const GEN=1,ABC='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',LEN=10;
 const OFFICIEL='https://xavierlepallabre-cmyk.github.io/MathsTIIN/';
 const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0};
 const rng=a=>()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const mask=a=>a.reduce((s,i)=>s+2**i,0),unmask=(m,n)=>Array.from({length:n},(_,i)=>i).filter(i=>Math.floor(m/2**i)%2);
 // Champs : 20 bits de thèmes, 3 de niveaux, 5 de nombre, 1 aide, 1 valeurs différentes, 16 de graine, 4 de contrôle = 50 bits
 function encode(s){let b=0n;const add=(v,n)=>{b=(b<<BigInt(n))|BigInt(v)};add(mask(s.themes),20);add(mask(s.levels.map(l=>l-1)),3);add(s.n,5);add(s.aide?1:0,1);add(s.diff?1:0,1);add(s.seed,16);b=(b<<4n)|BigInt(hash(GEN+':'+b)%16);
  let o='';for(let i=0;i<LEN;i++){o=ABC[Number(b%32n)]+o;b/=32n}return o}
 function decode(code){const c=String(code||'').toUpperCase().replace(/[^0-9A-Z]/g,'');if(c.length!==LEN||[...c].some(x=>!ABC.includes(x)))return null;
  let b=0n;for(const x of c)b=b*32n+BigInt(ABC.indexOf(x));const k=Number(b%16n);b>>=4n;if(hash(GEN+':'+b)%16!==k)return null;
  const get=n=>{const v=Number(b%(1n<<BigInt(n)));b>>=BigInt(n);return v},seed=get(16),diff=!!get(1),aide=!!get(1),n=get(5),levels=unmask(get(3),3).map(l=>l+1),themes=unmask(get(20),20);
  if(n%5||n>20||!themes.length||themes.some(t=>t>=M.THEMES.length)||!levels.length||!n)return null;return {themes,levels,n,aide,diff,seed}}
 // Même code (et même variante) → mêmes questions, sur tous les appareils
 function build(s,variant=0){const r=rng(hash(encode(s)+(s.diff?'/'+variant:''))),seen=new Set(),out=[];
  const order=s.themes.slice();for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  for(let i=0;i<s.n;i++){const lv=s.levels[Math.floor(i*s.levels.length/s.n)];let e;for(let k=0;k<25;k++){e=M.generate(order[i%order.length],lv,r);const id=e.question+(e.visual||'');if(!seen.has(id)){seen.add(id);break}}out.push(e)}
  return out}
 const pretty=c=>c.slice(0,5)+' '+c.slice(5);
 root.MathsSeries={encode,decode,build,pretty,GEN};if(typeof module!=='undefined'&&module.exports)module.exports=root.MathsSeries;
 if(typeof document==='undefined')return;

 // ================= Affichage =================
 const {THEMES,ORDER,check}=M,progress=root.MathsProgress,app=root.MathsApp,box=document.querySelector('#srMount'),back=document.querySelector('#srBack'),$=s=>box.querySelector(s),$$=s=>[...box.querySelectorAll(s)];
 const mem=(st,k,v)=>{try{if(v===undefined)return JSON.parse(st().getItem(k));if(v===null)st().removeItem(k);else st().setItem(k,JSON.stringify(v))}catch(e){return null}};
 const LS=()=>localStorage,SS=()=>sessionStorage,HIST='maths-tiin-series',RUN='maths-tiin-serie-en-cours';
 const nf=n=>{const a=Math.abs(n);if(a>=1e6||a>0&&a<1e-4){const e=Math.floor(Math.log10(a)+1e-9);return `${nf(n/10**e)} × 10^${e}`.replace('-','−')}return Number(n.toFixed(4)).toLocaleString('fr-FR',{maximumFractionDigits:4}).replace('-','−')};
 const rep=e=>`${nf(e.answer)}${e.unit?' '+e.unit:''}`;
 const desc=s=>`${s.n} questions · niveau${s.levels.length>1?'x':''} ${s.levels.join(', ')} · ${s.aide?'avec aide':'sans aide'} · ${s.diff?'valeurs différentes':'mêmes valeurs pour tous'}`;
 const noms=s=>ORDER.filter(i=>s.themes.includes(i)).map(i=>THEMES[i].short).join(', ');
 const base=()=>/^https?:$/.test(location.protocol)&&/github\.io$|\.local$|^192\.168\.|^10\./.test(location.hostname)?location.origin+location.pathname:OFFICIEL;
 const link=c=>base()+'#s-'+c;
 const top=()=>scrollTo({top:0,behavior:'instant'});
 let vue='menu';
 function setBack(t){back.textContent=t}
 function clearHash(){if(/^#s-/.test(location.hash))try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}

 function qr(text){const q=root.qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount(),m=4;let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+m} ${y+m}h1v1h-1z`;
  return `<svg class="sr-qr" viewBox="0 0 ${n+2*m} ${n+2*m}" role="img" aria-label="QR code de la série" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}

 // ---- Menu : rejoindre ou préparer ----
 function menu(msg=''){vue='menu';setBack('← Parcours');const h=mem(LS,HIST)||[];
  box.innerHTML=`<div class="sr-two"><section class="card sr-card"><h2>Rejoindre une série</h2><p class="muted">Scanner le QR code avec l’appareil photo, ou saisir le code affiché.</p><form id="srJoin" novalidate><label for="srCode">Code de la série</label><div class="sr-line"><input id="srCode" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="14" placeholder="ABCDE FGHJK"><button class="btn btn-primary" type="submit">Ouvrir</button></div></form><div id="srMsg" class="feedback bad" role="status" ${msg?'':'hidden'}>${msg}</div></section>
  <section class="card sr-card"><h2>Préparer une série</h2><p class="muted">Pour l’enseignant : choisir les thèmes, le niveau et le nombre de questions, puis afficher le QR code.</p><button type="button" class="btn btn-primary" id="srNew">Composer une série</button>
  ${h.length?`<h3>Dernières séries préparées sur cet appareil</h3><div class="sr-hist">${h.map(c=>{const s=decode(c);return s?`<button type="button" data-h="${c}"><b>${pretty(c)}</b><span>${noms(s)}</span><small>${desc(s)}</small></button>`:''}).join('')}</div>`:''}</section></div>`;
  $('#srJoin').onsubmit=e=>{e.preventDefault();open($('#srCode').value)};$('#srNew').onclick=compose;$$('[data-h]').forEach(b=>b.onclick=()=>show(b.dataset.h))}
 function open(code){const s=decode(code);if(!s){menu('Code non reconnu. Vérifier les 10 caractères (sans 0, 1, I ni O). Si le code est exact, ouvrir l’application avec Internet pour la mettre à jour.');app.setTab('series');return}
  const c=encode(s),old=mem(SS,RUN);app.setTab('series');if(old&&old.c===c&&old.k>0&&old.k<s.n)resume(s,c,old);else intro(s,c)}

 // ---- Composer ----
 const cfg={themes:[],levels:[1],n:10,aide:true,diff:false};
 function compose(){vue='compose';setBack('← Séries');
  const seg=(k,opts)=>`<div class="sim-toggle" role="group">${opts.map(([v,t])=>`<button type="button" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
  box.innerHTML=`<section class="card sr-card sr-compose"><h2>Composer une série</h2>
   <h3>Thèmes</h3><div class="sim-toggle" role="group">${ORDER.map(i=>`<button type="button" data-k="themes" data-v="${i}">${THEMES[i].short}</button>`).join('')}</div>
   <h3>Niveaux</h3>${seg('levels',[[1,'1 · Base'],[2,'2 · Calculs'],[3,'3 · Environnement nucléaire']])}
   <h3>Nombre de questions</h3>${seg('n',[[5,'5'],[10,'10'],[15,'15'],[20,'20']])}
   <h3>Aide</h3>${seg('aide',[[1,'Avec aide'],[0,'Sans aide']])}<p class="muted" id="srAide"></p>
   <h3>Valeurs</h3>${seg('diff',[[0,'Mêmes valeurs pour tous'],[1,'Valeurs différentes']])}<p class="muted" id="srDiff"></p>
   <div id="srWarn" class="feedback bad" hidden></div><button type="button" class="btn btn-primary" id="srMake">Créer la série</button></section>`;
  const sync=()=>{$$('[data-k]').forEach(b=>{const v=+b.dataset.v,k=b.dataset.k,on=Array.isArray(cfg[k])?cfg[k].includes(v):+cfg[k]===v;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
   $('#srAide').textContent=cfg.aide?'Indices, explication des erreurs et nouvel essai possibles à chaque question.':'Une seule réponse par question. La correction s’affiche seulement à la fin.';
   $('#srDiff').textContent=cfg.diff?'Mêmes types de questions, mais chaque appareil tire ses propres nombres (numéro de variante affiché).':'Tous les appareils affichent exactement les mêmes questions, dans le même ordre.'};
  $$('[data-k]').forEach(b=>b.onclick=()=>{const v=+b.dataset.v,k=b.dataset.k;if(Array.isArray(cfg[k])){cfg[k]=cfg[k].includes(v)?cfg[k].filter(x=>x!==v):[...cfg[k],v].sort((a,b)=>a-b)}else cfg[k]=k==='n'?v:!!v;$('#srWarn').hidden=true;sync()});
  $('#srMake').onclick=()=>{const w=!cfg.themes.length?'Choisir au moins un thème.':!cfg.levels.length?'Choisir au moins un niveau.':cfg.themes.length>cfg.n?`${cfg.themes.length} thèmes pour ${cfg.n} questions : retirer des thèmes ou augmenter le nombre de questions.`:'';
   if(w){$('#srWarn').textContent=w;$('#srWarn').hidden=false;return}
   const c=encode({...cfg,seed:Math.floor(Math.random()*65536)});mem(LS,HIST,[c,...(mem(LS,HIST)||[]).filter(x=>x!==c)].slice(0,6));show(c)};
  sync();top()}

 // ---- Fiche de la série (enseignant) ----
 function show(c){vue='show';setBack('← Séries');const s=decode(c);
  box.innerHTML=`<section class="card sr-card sr-show"><div class="sr-qrbox">${qr(link(c))}</div><div><p class="tag">Série prête</p><p class="sr-code">${pretty(c)}</p><p><b>${noms(s)}</b><br><span class="muted">${desc(s)}</span></p>
   <div class="sim-actions"><button type="button" class="btn btn-primary" id="srBig">Afficher en grand</button><button type="button" class="btn btn-ghost" id="srCopy">Copier le lien</button><button type="button" class="btn btn-ghost" id="srTry">Essayer</button><button type="button" class="btn btn-ghost" id="srKey">Voir le corrigé</button></div>
   <p class="muted sr-small">Les résultats restent sur l’appareil de l’apprenti : il montre son bilan ou le copie.</p></div></section><div id="srCorr"></div>`;
  $('#srBig').onclick=()=>big(c,s);$('#srTry').onclick=()=>intro(s,c);$('#srKey').onclick=()=>key(s);
  $('#srCopy').onclick=async()=>{const b=$('#srCopy');try{await navigator.clipboard.writeText(link(c));b.textContent='Lien copié'}catch(e){b.textContent='Copie impossible : utiliser le code'}setTimeout(()=>{if(b.isConnected)b.textContent='Copier le lien'},1800)};top()}
 function big(c,s){const o=document.createElement('div');o.className='sr-big';o.setAttribute('role','dialog');o.setAttribute('aria-label','QR code de la série');o.innerHTML=`${qr(link(c))}<div><p class="sr-code">${pretty(c)}</p><p>${noms(s)}</p><p>${desc(s)}</p><p class="sr-help">Scanner le QR code avec l’appareil photo, ou ouvrir Maths TIIN › Séries et saisir le code.</p><button type="button" class="btn btn-primary">Fermer</button></div>`;
  const esc=e=>{if(e.key==='Escape')shut()},shut=()=>{o.remove();removeEventListener('keydown',esc)};document.body.appendChild(o);o.querySelector('button').onclick=shut;addEventListener('keydown',esc);o.querySelector('button').focus()}
 function key(s){const z=$('#srCorr'),draw=v=>{z.querySelector('ol').innerHTML=build(s,v).map(e=>`<li>${e.visual||''}<p><b>${THEMES[e.theme].short} · niveau ${e.level}</b><br>${e.question}</p><p class="sr-rep">${rep(e)}</p><p class="muted">${e.correction}</p></li>`).join('')};
  z.innerHTML=`<section class="card sr-card"><h2>Corrigé</h2>${s.diff?'<label for="srVar">Numéro de variante affiché sur l’appareil de l’apprenti</label><div class="sr-line"><input id="srVar" type="number" inputmode="numeric" min="1" max="999" value="1"></div>':''}<ol class="sr-key"></ol></section>`;draw(1);
  const i=$('#srVar');if(i)i.oninput=()=>{const v=Math.round(+i.value);if(v>=1&&v<=999)draw(v)};z.scrollIntoView({behavior:'smooth',block:'start'})}

 // ---- Passage (apprenti) ----
 let S=null;
 function intro(s,c){vue='intro';setBack('← Séries');box.innerHTML=`<section class="card sr-card sr-intro"><p class="tag">Série ${pretty(c)}</p><h2>${s.n} questions</h2><p><b>${noms(s)}</b><br><span class="muted">${desc(s)}</span></p><p>${s.aide?'Les indices et plusieurs essais sont autorisés.':'Une seule réponse par question. La correction s’affiche à la fin.'}</p><button type="button" class="btn btn-primary" id="srGo">Commencer</button></section>`;
  $('#srGo').onclick=()=>begin(s,c,{v:s.diff?1+Math.floor(Math.random()*999):0,k:0,res:[]});top()}
 function resume(s,c,o){vue='intro';setBack('← Séries');box.innerHTML=`<section class="card sr-card sr-intro"><p class="tag">Série ${pretty(c)}</p><h2>Série déjà commencée</h2><p>${o.k} question${o.k>1?'s':''} sur ${s.n} déjà traitée${o.k>1?'s':''} sur cet appareil.</p><div class="sim-actions"><button type="button" class="btn btn-primary" id="srCont">Continuer</button><button type="button" class="btn btn-ghost" id="srRe">Recommencer au début</button></div></section>`;
  $('#srCont').onclick=()=>begin(s,c,o);$('#srRe').onclick=()=>{mem(SS,RUN,null);intro(s,c)}}
 function begin(s,c,o){S={s,c,v:o.v,k:o.k,res:o.res,qs:build(s,o.v)};ask()}
 const save=()=>mem(SS,RUN,{c:S.c,v:S.v,k:S.k,res:S.res});
 function ask(){vue='run';setBack('← Quitter la série');const e=S.qs[S.k],A=S.s.aide;let hint=0,errs=0,done=false;
  box.innerHTML=`<section class="card sr-card sr-run"><div class="diag-progress"><span>${S.k+1} / ${S.s.n}</span><div><i style="width:${S.k/S.s.n*100}%"></i></div></div><p class="exercise-meta">${THEMES[e.theme].name} · Niveau ${e.level}${S.v?` · Variante ${S.v}`:''}</p>${e.visual||''}<p class="question"></p>
   <form novalidate><label for="srIn">Réponse</label><div class="answer-row"><input id="srIn" type="text" inputmode="decimal" autocomplete="off"><span class="unit">${e.unit}</span><button class="btn btn-primary" type="submit">Valider</button></div></form><div id="srFb" class="feedback" role="status" hidden></div>
   <div class="help-actions">${A?'<button type="button" class="btn btn-ghost" id="srHint">Un indice</button><button type="button" class="btn btn-ghost" id="srCor">Voir la correction</button>':'<button type="button" class="btn btn-ghost" id="srSkip">Je ne sais pas</button>'}</div><div id="srHintBox" class="hint-box" hidden></div>
   <div id="srNext" hidden><button type="button" class="btn btn-primary">${S.k<S.s.n-1?'Question suivante →':'Voir le bilan →'}</button></div></section>`;
  $('.question').textContent=e.question;const inp=$('#srIn');root.MathKeys.attach(inp);if(!matchMedia('(pointer:coarse)').matches)inp.focus({preventScroll:true});
  const fb=(ok,m)=>{const f=$('#srFb');f.className='feedback '+(ok?'ok':'bad');f.textContent=m;f.hidden=false};
  const next=()=>{if(S.k<S.s.n)ask();else end();top()};
  // r : 2 = juste du premier coup et sans aide, 1 = juste avec aide ou après une erreur, 0 = à revoir
  const store=(r,v)=>{done=true;S.res.push({r,v});S.k++;save()};
  const close=(r,v,ok,m)=>{store(r,v);fb(ok,m);$('form').hidden=true;$('.help-actions').hidden=true;$('#srHintBox').hidden=true;$('#srNext').hidden=false;$('#srNext').scrollIntoView({block:'nearest'})};
  $('#srNext button').onclick=next;
  $('form').onsubmit=ev=>{ev.preventDefault();if(done)return;const raw=inp.value.trim(),r=check(e,raw);if(r.input)return fb(false,raw?r.message:'Saisir une réponse.');
   if(!A){progress.record(e.theme,e.level,r.ok);store(r.ok?2:0,raw);return next()}
   progress.record(e.theme,e.level,r.ok,hint?.75:1);if(r.ok)close(errs||hint?1:2,raw,true,'Correct. '+e.correction);else{errs++;fb(false,r.message)}};
  if(A){$('#srHint').onclick=()=>{const h=$('#srHintBox');h.textContent=e.hints[Math.min(hint,e.hints.length-1)];h.hidden=false;hint++};$('#srCor').onclick=()=>{if(!done)close(0,'',false,`Correction : ${e.correction}`)}}
  else $('#srSkip').onclick=()=>{if(done)return;progress.record(e.theme,e.level,false);store(0,'');next()}}
 function end(){vue='end';setBack('← Séries');mem(SS,RUN,null);clearHash();const {s,c,qs,res,v}=S,n2=res.filter(x=>x.r===2).length,n1=res.filter(x=>x.r===1).length,rev=ORDER.filter(t=>qs.some((q,i)=>q.theme===t&&!res[i].r));
  const lab=['à revoir',s.aide?'avec aide':'juste','juste'],score=s.aide?`${n2} du premier coup, ${n1} avec aide ou après une erreur`:`${n2} réponse${n2>1?'s':''} juste${n2>1?'s':''}`;
  box.innerHTML=`<section class="card sr-card"><p class="tag">Bilan · série ${pretty(c)}${v?` · variante ${v}`:''}</p><div class="diag-result-score">${n2+n1} / ${s.n}</div><p>${score}.</p>
   ${rev.length?`<h3>Thèmes à revoir</h3><div class="pb-tags">${rev.map(t=>`<button type="button" class="btn btn-ghost" data-c="${t}">Cours : ${THEMES[t].short}</button>`).join('')}</div>`:''}
   <div class="sim-actions"><button type="button" class="btn btn-primary" id="srCopyB">Copier le bilan</button><button type="button" class="btn btn-ghost" id="srAgain">Refaire la série</button></div>
   <h3>Détail</h3><ol class="sr-key">${qs.map((e,i)=>{const x=res[i],k=x.v&&!x.r?check(e,x.v).why:'';return `<li>${e.visual||''}<p>${e.question}</p><p class="sr-rep r${x.r}">${lab[x.r]} · réponse attendue : ${rep(e)}</p>${x.v&&!x.r?`<p>Réponse donnée : <span data-g="${i}"></span>${k?` — ${k}`:''}</p>`:''}<p class="muted">${e.correction}</p></li>`}).join('')}</ol></section>`;
  $$('[data-g]').forEach(g=>g.textContent=res[+g.dataset.g].v);$$('[data-c]').forEach(b=>b.onclick=()=>app.openCours(+b.dataset.c));$('#srAgain').onclick=()=>intro(s,c);
  $('#srCopyB').onclick=async()=>{const t=[`Maths TIIN — série ${pretty(c)}${v?` — variante ${v}`:''}`,noms(s),`Résultat : ${n2+n1} / ${s.n} (${score})`,...(rev.length?['À revoir : '+rev.map(t=>THEMES[t].name).join(', ')]:[])].join('\n'),b=$('#srCopyB');try{await navigator.clipboard.writeText(t);b.textContent='Bilan copié'}catch(e){b.textContent='Copie impossible : montrer cet écran'}setTimeout(()=>{if(b.isConnected)b.textContent='Copier le bilan'},1800)}}

 // Quitter demande une seconde pression, sans perdre l'avancement (reprise possible avec le même code)
 back.onclick=()=>{if(vue==='menu')return app.setTab('parcours');if(vue==='run'&&back.dataset.ok!=='1'){back.dataset.ok='1';setBack('Appuyer encore pour quitter');setTimeout(()=>{back.dataset.ok='';if(vue==='run')setBack('← Quitter la série')},2500);return}back.dataset.ok='';clearHash();menu();top()};
 document.querySelector('#startSeries').addEventListener('click',()=>{if(vue!=='run')menu()});
 const fromHash=()=>{const m=location.hash.match(/^#s-([0-9A-Za-z]+)$/);if(m)open(m[1])};
 addEventListener('hashchange',fromHash);menu();fromHash();
})(globalThis);
