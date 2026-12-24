(function(){
 const {THEMES,generate,check}=MathsExercises,ORDER=MathsExercises.ORDER||THEMES.map((_,i)=>i),COURS=globalThis.MathsCours||[],SIMS=globalThis.MathsSims||[],progress=MathsProgress,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 let theme=0,level=1,format='mix',current=null,hintIndex=0,answered=false,correctionShown=false;
 function setTab(id){$$('.panel').forEach(p=>p.classList.toggle('hidden',p.id!==id));$$('[data-tab]').forEach(b=>{const on=b.dataset.tab===id;b.classList.toggle('active',on);b.toggleAttribute('aria-current',on)});if(id==='parcours')renderParcours();if(id==='progression')renderProgress();scrollTo({top:0,behavior:'instant'})}
 $$('[data-tab]').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));
 function iconSvg(html){return `<svg viewBox="0 0 24 24" aria-hidden="true">${html}</svg>`}
 // Détail par niveau : N1, N2, N3
 function levelDots(p){return `<div class="lv-row">${p.lv.map((x,j)=>`<span class="lv${x>=60?' ok':''}" title="Niveau ${j+1} : ${Math.round(x)} %"><em>N${j+1}</em><i><b style="width:${Math.round(x)}%"></b></i></span>`).join('')}</div>`}
 // ---- Accueil évolutif : une action, quatre paliers, activités progressives ----
 const PAL=globalThis.MathsPaliers,CLE='maths-tiin-accueil';let tout=false,ouverts=null,dernier=-1;try{tout=localStorage.getItem(CLE)==='tout'}catch(e){}
 function goTheme(i,l){theme=i;level=l;syncPickers();newExercise();setTab('exercices')}
 function renderParcours(){const s=PAL.stage(),a=PAL.action(),g=progress.global(),n=progress.attempts(),cur=Math.min(s,PAL.PALIERS.length-1);
  if(ouverts===null)ouverts=new Set(tout?PAL.PALIERS.map((_,i)=>i):[cur]);else if(s!==dernier&&!tout)ouverts=new Set([cur]);dernier=s;
  $('#homeStatus').innerHTML=n?`Niveau global <b>${g} %</b> · <b>${n}</b> question${n>1?'s':''} traitée${n>1?'s':''} sur cet appareil`:'Travailler palier par palier. Tous les exercices et tous les cours restent accessibles dans le menu.';
  $('#nextTitle').textContent=a.titre;$('#nextText').textContent=a.texte;$('#nextGo').textContent=a.bouton;$('#nextSkip').hidden=a.type!=='test';$('#startDiagnostic').hidden=a.type==='test';
  $('#nextGo').onclick=()=>{progress.seen();if(a.type==='test')$('#startDiagnostic').click();else if(a.type==='probleme')$('#startProblem').click();else goTheme(a.theme,a.level)};
  const nw=progress.news(),neuf=PAL.ACTIVITES.filter(x=>x.des===s).map(x=>x.nom);$('#stageNews').hidden=!nw;if(nw)$('#stageNewsText').textContent=(s>=PAL.PALIERS.length?'Tous les paliers sont acquis.':`Palier ${s} acquis : place au palier ${s+1}, « ${PAL.PALIERS[s].name} ».`)+(neuf.length?` Nouvelle activité : ${neuf.join(', ')}.`:'');
  $('#paliers').innerHTML=PAL.PALIERS.map((p,k)=>{const nb=p.themes.filter(PAL.acquis).length,fait=k<s||nb===p.themes.length,o=ouverts.has(k),et=fait?'acquis':k===s?'encours':'avenir';
   return `<section class="palier ${et}"><h2><button type="button" data-palier="${k}" aria-expanded="${o}"><span class="palier-num" aria-hidden="true">${fait?'✓':k+1}</span><span class="palier-nom">${p.name}<small>${fait?'Acquis':k===s?'En cours':'À venir'} · ${nb} thème${nb>1?'s':''} sur ${p.themes.length}</small></span><span class="palier-chev" aria-hidden="true"></span></button></h2>${o?`<div class="palier-body">${p.themes.map(i=>{const t=THEMES[i];return `<div class="palier-row"><span class="theme-icon">${iconSvg(t.icon)}</span><div class="palier-th"><b>${t.name}</b>${levelDots(progress.theme(i))}</div><span class="palier-act"><button type="button" class="link-soft" data-open-cours="${i}" aria-label="Cours : ${t.name}">Cours</button><button type="button" class="btn btn-ghost" data-open-theme="${i}" aria-label="S’entraîner : ${t.name}">S’entraîner</button></span></div>`}).join('')}</div>`:''}</section>`}).join('');
  const act=PAL.activites(tout);$$('[data-activite]').forEach(c=>c.hidden=!act.includes(c.dataset.activite));
  $('#showAll').textContent=tout?'Affichage simplifié':'Tout afficher';$('#showAll').setAttribute('aria-pressed',String(tout));
  $$('[data-palier]').forEach(b=>b.onclick=()=>{const k=+b.dataset.palier;ouverts.has(k)?ouverts.delete(k):ouverts.add(k);renderParcours();$(`[data-palier="${k}"]`).focus({preventScroll:true})});
  $$('[data-open-cours]').forEach(b=>b.onclick=()=>openCours(+b.dataset.openCours));$$('[data-open-theme]').forEach(b=>b.onclick=()=>goTheme(+b.dataset.openTheme,progress.nextLevel(+b.dataset.openTheme)))}
 $('#showAll').onclick=()=>{tout=!tout;try{localStorage.setItem(CLE,tout?'tout':'simple')}catch(e){}ouverts=null;renderParcours()};
 $('#nextSkip').onclick=()=>goTheme(PAL.PALIERS[0].themes[0],1);$('#stageNewsOk').onclick=()=>{progress.seen();renderParcours()};
 function renderPickers(){$('#themePicker').innerHTML=ORDER.map(i=>{const t=THEMES[i];return `<button type="button" role="radio" data-theme="${i}" aria-checked="${i===theme}" class="${i===theme?'active':''}">${t.name}</button>`}).join('');$$('#themePicker button').forEach(b=>b.addEventListener('click',()=>{theme=+b.dataset.theme;syncPickers();newExercise();togglePicker(false)}));$$('#levelPicker button').forEach(b=>b.addEventListener('click',()=>{level=+b.dataset.level;syncPickers();newExercise()}));$$('#formatPicker button').forEach(b=>b.addEventListener('click',()=>{format=b.dataset.format;syncPickers();newExercise()}))}
 // Téléphone et tablette en portrait : les choix sont repliés sous un résumé
 const FMT={mix:'Mélange',calc:'Calcul',inter:'Interactif'};
 function togglePicker(open){const c=$('.picker-card');c.classList.toggle('open',open);$('#pickerToggle').setAttribute('aria-expanded',String(open))}
 $('#pickerToggle').addEventListener('click',()=>togglePicker(!$('.picker-card').classList.contains('open')));
 function syncPickers(){$('#pickerSummary').textContent=`${THEMES[theme].name} · Niveau ${level} · ${FMT[format]}`;$$('#themePicker button').forEach(b=>{const on=+b.dataset.theme===theme;b.classList.toggle('active',on);b.setAttribute('aria-checked',String(on))});$$('#levelPicker button').forEach(b=>{const on=+b.dataset.level===level;b.classList.toggle('active',on);b.setAttribute('aria-checked',String(on))});$$('#formatPicker button').forEach(b=>{const on=b.dataset.format===format;b.classList.toggle('active',on);b.setAttribute('aria-checked',String(on))})}
 const INTER=globalThis.MathsInter;
 function newExercise(){
  const kinds=INTER?INTER.kindsFor(theme):[];
  const useInter=kinds.length&&(format==='inter'||(format==='mix'&&Math.random()<.4));
  hintIndex=0;answered=false;correctionShown=false;
  if(useInter){current=INTER.generate(theme,level);$('#numBlock').hidden=true;const m=$('#interMount');m.hidden=false;m.classList.remove('inter-done');
   $('#exerciseMeta').textContent=`${THEMES[theme].name} · ${current.kindLabel}`;$('#exerciseTitle').textContent=current.kindLabel;
   let first=true;INTER.render(current,m,ok=>{if(answered)return;progress.record(theme,level,ok,first?1:.3);first=false;if(ok)answered=true;renderParcours()});return}
  if(format==='inter'&&!kinds.length){showFormatNote()}
  current=generate(theme,level);$('#numBlock').hidden=false;$('#interMount').hidden=true;$('#interMount').innerHTML='';
  $('#exerciseMeta').textContent=`${THEMES[theme].name} · Niveau ${level}`;$('#exerciseTitle').textContent=level===1?'Application directe':level===2?'Calcul en plusieurs étapes':'Situation en environnement nucléaire';$('#exerciseQuestion').textContent=current.question;$('#exerciseVisual').innerHTML=current.visual||'';$('#answerUnit').textContent=current.unit;$('#answerInput').value='';$('#feedback').hidden=true;$('#hintBox').hidden=true;$('#correctionBox').hidden=true;$('#hintBox').innerHTML='';$('#correctionBox').innerHTML='';if(!matchMedia('(pointer:coarse)').matches)$('#answerInput').focus({preventScroll:true})}
 function showFormatNote(){const f=$('#feedback');f.className='feedback';f.textContent='Pas encore d’exercice interactif pour ce thème : voici un calcul.';f.hidden=false;setTimeout(()=>{if(f.textContent.startsWith('Pas encore'))f.hidden=true},2500)}
 // Correction animée : les étapes apparaissent l'une après l'autre
 function correctionHTML(txt,extra=''){const parts=txt.split(/\s;\s|;\s|\.\s(?=[A-ZÀ-ÖØ-Ý0-9(])/).map(t=>t.trim()).filter(Boolean);return `<strong>Correction</strong><ol class="corr-steps">${parts.map((t,i)=>`<li style="animation-delay:${i*450}ms"><span>${i+1}</span>${t.replace(/\.$/,'')}</li>`).join('')}</ol>${extra?`<small style="animation-delay:${parts.length*450}ms" class="corr-extra">${extra}</small>`:''}`}
 $('#newExercise').addEventListener('click',newExercise);
 $('#answerForm').addEventListener('submit',e=>{e.preventDefault();if(answered){showFeedback(true,'Cet exercice est déjà validé. Passer au suivant pour continuer à progresser.');return}const r=check(current,$('#answerInput').value);if(r.input){showFeedback(false,r.message);return}const quality=correctionShown?0:hintIndex>0?.75:1;progress.record(theme,level,r.ok,quality);showFeedback(r.ok,r.ok&&correctionShown?"Correct, mais la correction était affichée : la maîtrise ne change pas. Refaire un exercice sans aide.":r.message);if(r.ok){answered=true;$('#correctionBox').innerHTML=correctionHTML(current.correction);$('#correctionBox').hidden=false}renderParcours()});
 function showFeedback(ok,msg){const box=$('#feedback');box.className='feedback '+(ok?'ok':'bad');box.textContent=msg;box.hidden=false}
 $('#hintBtn').addEventListener('click',()=>{if(!current)return;const h=current.hints[Math.min(hintIndex,current.hints.length-1)];hintIndex++;$('#hintBox').textContent=h;$('#hintBox').hidden=false});
 $('#correctionBtn').addEventListener('click',()=>{if(!current)return;correctionShown=true;$('#correctionBox').innerHTML=correctionHTML(current.correction,`Réponse attendue : ${fmtNum(current.answer)}${current.unit?' '+current.unit:''}`);$('#correctionBox').hidden=false});
 function fmtNum(n){if(Math.abs(n)>=1e5||Math.abs(n)>0&&Math.abs(n)<1e-4)return n.toExponential(4).replace('.',',');return Number(n.toFixed(4)).toString().replace('.',',')}
 // Cours en images
 let coursTheme=0,stepShown=0;
 function renderChips(){$('#coursChips').innerHTML=ORDER.map(i=>{const t=THEMES[i];return `<button type="button" role="tab" data-cours="${i}" aria-selected="${i===coursTheme}" class="${i===coursTheme?'active':''}"><span class="chip-icon">${iconSvg(t.icon)}</span>${t.short}</button>`}).join('');$$('#coursChips [data-cours]').forEach(b=>b.addEventListener('click',()=>openCours(+b.dataset.cours,false)))}
 function openCours(i,switchTab=true){coursTheme=i;stepShown=0;renderChips();renderFiche();if(switchTab)setTab('cours');const c=$('#coursChips .active');if(c)c.scrollIntoView({block:'nearest',inline:'center'})}
 function renderFiche(){const t=THEMES[coursTheme],c=COURS[coursTheme],pos=ORDER.indexOf(coursTheme),prev=pos>0?ORDER[pos-1]:null,next=pos<ORDER.length-1?ORDER[pos+1]:null;if(!c){$('#fiche').innerHTML='';return}
  $('#fiche').innerHTML=`
  <header class="fiche-head"><span class="theme-icon big">${iconSvg(t.icon)}</span><div><p class="tag">Fiche ${String(pos+1).padStart(2,'0')} / ${ORDER.length}</p><h2>${t.name}</h2><p>${c.accroche}</p></div><button type="button" class="btn btn-primary" id="ficheTrain">S’entraîner sur ce thème →</button></header>
  <div class="fiche-grid">
   <figure class="card fiche-visual"><div class="cv-scroll">${c.visuel}</div><figcaption>${c.legende}</figcaption></figure>
   <section class="card fiche-retenir"><h3><span class="pill">À retenir</span></h3>${c.retenir.map(f=>`<div class="formula">${f}</div>`).join('')}</section>
  </div>
  ${SIMS[coursTheme]?`<section class="card fiche-sim"><h3><span class="sim-ico" aria-hidden="true">⇄</span>Schéma à manipuler</h3><p class="muted sim-consigne">${SIMS[coursTheme].titre}</p><div id="simMount" class="sim"></div></section>`:''}
  <div class="fiche-grid two">
   <section class="card fiche-methode"><h3>Méthode</h3><ol class="steps">${c.methode.map((m,k)=>`<li><span>${k+1}</span>${m}</li>`).join('')}</ol></section>
   <section class="card fiche-exemple" id="ficheExemple"></section>
  </div>
  <div class="fiche-grid two">
   <section class="card fiche-piege"><h3><span class="warn-ico" aria-hidden="true">!</span>Le piège classique</h3><p>${c.piege}</p></section>
   <section class="card fiche-tiin"><h3><span class="tiin-ico" aria-hidden="true">☢</span>En environnement nucléaire</h3><p>${c.tiin}</p></section>
  </div>
  <nav class="fiche-nav"><button type="button" class="btn btn-ghost" id="prevFiche" ${prev==null?'disabled':''}>← ${prev!=null?THEMES[prev].short:''}</button><button type="button" class="btn btn-ghost" id="nextFiche" ${next==null?'disabled':''}>${next!=null?THEMES[next].short:''} →</button></nav>`;
  const sm=$('#simMount');if(sm&&!sm.dataset.done){SIMS[coursTheme].mount(sm)}
  $('#ficheTrain').onclick=()=>{theme=coursTheme;level=progress.nextLevel(theme);syncPickers();newExercise();setTab('exercices')};
  renderExemple();
  $('#prevFiche').onclick=()=>{if(prev!=null)openCours(prev,false)};$('#nextFiche').onclick=()=>{if(next==null)return;openCours(next,false);scrollTo({top:0,behavior:'smooth'})};
 }
 function renderExemple(){const c=COURS[coursTheme],box=$('#ficheExemple');if(!box)return;const done=stepShown>=c.exemple.etapes.length;
  box.innerHTML=`<h3>Exemple résolu</h3><p class="ex-enonce">${c.exemple.enonce}</p><p class="ex-hint">Chercher d’abord, puis dévoiler la solution une étape à la fois.</p><ol class="steps reveal">${c.exemple.etapes.map((e,k)=>`<li class="${k<stepShown?'shown':''}"><span>${k+1}</span>${k<stepShown?e:'…'}</li>`).join('')}</ol>${done?`<div class="ex-answer">Réponse : <b>${c.exemple.reponse}</b></div>`:`<button type="button" class="btn btn-ghost" id="nextStep">${stepShown?'Étape suivante':'Voir la première étape'}</button>`}`;
  const ns=$('#nextStep');if(ns)ns.onclick=()=>{stepShown++;renderExemple()}}
 $('#toCours').addEventListener('click',()=>openCours(theme));
 function renderProgress(){const g=progress.global(),s=progress.all();$('#progressPercent').textContent=g+' %';$('#progressDonut').style.setProperty('--p',g);const a=progress.attempts();$('#progressText').textContent=a?`${a} réponse${a>1?"s":""} enregistrée${a>1?"s":""} localement, ${progress.started()} thème${progress.started()>1?"s":""} commencé${progress.started()>1?"s":""} sur ${THEMES.length}. Le pourcentage est une moyenne sur tous les thèmes et les trois niveaux : c’est une tendance, pas une note.`:'Commencer quelques exercices pour construire le profil.';$('#progressList').innerHTML=ORDER.map(i=>{const t=THEMES[i];const p=s.themes[i],m=Math.round(p.mastery),rate=p.attempts?Math.round(p.correct/p.attempts*100):0;return `<article class="progress-row"><div><h3>${t.name}</h3><small>${p.attempts} tentative${p.attempts>1?'s':''}</small></div><div><div class="progress-track"><i style="width:${m}%"></i></div>${levelDots(p)}</div><div class="progress-stats"><b>${m}%</b><br>${p.attempts?rate+' % justes':'—'}</div></article>`}).join('')}
 $('#resetProgress').addEventListener('click',()=>{if(confirm('Effacer toute la progression enregistrée sur cet appareil ?')){progress.reset();renderProgress();renderParcours()}});
 $('#copyReport').addEventListener('click',async()=>{const s=progress.all(),lines=['Bilan Maths TIIN',`Niveau global : ${progress.global()} %`,`Questions traitées : ${progress.attempts()}`,'',...ORDER.map(i=>{const t=THEMES[i],p=s.themes[i];return `${t.name} : ${Math.round(p.mastery)} % (${p.correct}/${p.attempts||0} réponses justes ; niveau 1 : ${Math.round(p.lv[0])} %, niveau 2 : ${Math.round(p.lv[1])} %, niveau 3 : ${Math.round(p.lv[2])} %)`})];try{await navigator.clipboard.writeText(lines.join('\n'));$('#copyReport').textContent='Bilan copié';setTimeout(()=>$('#copyReport').textContent='Copier le bilan',1500)}catch(e){alert(lines.join('\n'))}});
 // Diagnostic
 let diagQueue=[],diagIndex=0,diagScore=0,diagByTheme=[];
 const dialog=$('#diagnosticDialog');$('#startDiagnostic').onclick=()=>{dialog.hidden=false;$('#diagIntro').hidden=false;$('#diagRun').hidden=true;$('#diagResult').hidden=true};$('#closeDiagnostic').onclick=()=>dialog.hidden=true;dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.hidden=true});
 $('#launchDiagnostic').onclick=()=>{diagQueue=ORDER.map((i,k)=>generate(i,k%3===0?2:1));diagIndex=0;diagScore=0;diagByTheme=[];$('#diagIntro').hidden=true;$('#diagRun').hidden=false;showDiag()};
 function showDiag(){const e=diagQueue[diagIndex];$('#diagCounter').textContent=`${diagIndex+1} / ${diagQueue.length}`;$('#diagBar').style.width=`${diagIndex/diagQueue.length*100}%`;$('#diagTheme').textContent=THEMES[e.theme].name;$('#diagQuestion').textContent=e.question;$('#diagVisual').innerHTML=e.visual||'';$('#diagUnit').textContent=e.unit;$('#diagInput').value='';$('#diagFeedback').hidden=true;$('#diagInput').focus()}
 // Une saisie illisible n'est jamais comptée fausse ; « Je ne sais pas » passe sans deviner
 function diagNext(ok){const ex=diagQueue[diagIndex];if(ok)diagScore++;diagByTheme.push(ok);progress.record(ex.theme,ex.level,ok);diagIndex++;if(diagIndex<diagQueue.length)showDiag();else finishDiag()}
 $('#diagForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#diagInput').value,r=check(diagQueue[diagIndex],v);if(r.input){const f=$('#diagFeedback');f.textContent=v.trim()?r.message:'Saisir une réponse ou choisir « Je ne sais pas ».';f.hidden=false;return}diagNext(r.ok)});
 $('#diagSkip').addEventListener('click',()=>diagNext(false));
 function finishDiag(){progress.diagnostic({score:diagScore,total:diagQueue.length,byTheme:diagByTheme,themes:diagQueue.map(q=>q.theme)});renderParcours();$('#diagRun').hidden=true;const weak=diagByTheme.map((ok,i)=>({ok,i})).filter(x=>!x.ok);$('#diagResult').hidden=false;$('#diagResult').innerHTML=`<p class="tag">Bilan</p><div class="diag-result-score">${diagScore} / ${diagQueue.length}</div><p>Ce résultat sert de point de départ. Le plus utile est de reprendre les thèmes où la réponse n’était pas juste.</p><div class="diag-result-list">${weak.length?weak.map(x=>`<div><span>${THEMES[diagQueue[x.i].theme].name}</span><b>À retravailler</b></div>`).join(''):'<div><span>Très bon départ</span><b>Passer aux niveaux 2 et 3</b></div>'}</div><button id="diagCloseResult" class="btn btn-primary">Continuer l’entraînement</button>`;$('#diagBar').style.width='100%';$('#diagCloseResult').onclick=()=>{dialog.hidden=true;renderParcours();renderProgress()}}
 // Theme / offline
 $('#themeToggle').addEventListener('click',()=>{const cur=document.documentElement.dataset.theme||((matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'),next=cur==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('maths-tiin-theme',next)}catch(e){}});
 function net(){const off=!navigator.onLine;$('#netStatus').hidden=!off}addEventListener('online',net);addEventListener('offline',net);net();
 if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{}));
 ['#answerInput','#diagInput'].forEach(s=>globalThis.MathKeys&&MathKeys.attach($(s)));globalThis.MathsApp={setTab,openCours};renderPickers();syncPickers();renderChips();renderFiche();renderParcours();renderProgress();newExercise();
})();
