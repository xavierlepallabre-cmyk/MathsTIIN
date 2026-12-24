(function(root){
 const KEY='maths-tiin-progress-v1';
 const count=(root.MathsExercises&&root.MathsExercises.THEMES.length)||13;
 // Maîtrise suivie niveau par niveau : lv = [niveau 1, niveau 2, niveau 3], de 0 à 100.
 // Maîtrise d'un thème = 40 % niveau 1 + 30 % niveau 2 + 30 % niveau 3.
 const W=[.4,.3,.3],GAIN=.15,LOSS=.06,clamp=x=>Math.max(0,Math.min(100,Number(x)||0));
 const mix=lv=>lv.reduce((s,x,i)=>s+x*W[i],0);
 function blank(){return {version:2,themes:Array.from({length:count},()=>({attempts:0,correct:0,mastery:0,levels:[0,0,0],lv:[0,0,0]})),diagnostics:[],palier:0,vu:null,problemes:0}}
 // Ancienne progression (version 1) : reconstituée à partir du nombre de réussites par niveau
 function migrate(t,levels){return [0,1,2].map(j=>Math.min(clamp(t.mastery),100*(1-(1-GAIN)**levels.slice(j).reduce((a,b)=>a+b,0))))}
 function sanitize(v){const out=blank();if(!v||typeof v!=='object')return out;(Array.isArray(v.themes)?v.themes:[]).slice(0,count).forEach((t,i)=>{if(!t)return;const o=out.themes[i];o.attempts=Math.max(0,Number(t.attempts)||0);o.correct=Math.max(0,Number(t.correct)||0);o.levels=[0,1,2].map(j=>Math.max(0,Number(t.levels&&t.levels[j])||0));o.lv=Array.isArray(t.lv)?[0,1,2].map(j=>clamp(t.lv[j])):migrate(t,o.levels);o.mastery=mix(o.lv)});if(Array.isArray(v.diagnostics))out.diagnostics=v.diagnostics.slice(-5);out.palier=Math.min(4,Math.max(0,Math.floor(Number(v.palier)||0)));out.vu=Number.isFinite(v.vu)?v.vu:null;out.problemes=Math.max(0,Number(v.problemes)||0);return out}
 let state=blank();try{const raw=localStorage.getItem(KEY);if(raw)state=sanitize(JSON.parse(raw))}catch(e){}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
 // quality : 1 = seul, moins avec un indice ou après une erreur, 0 = correction déjà affichée (aucun gain).
 // Réussir un niveau fait aussi progresser les niveaux inférieurs ; une erreur ne touche que le niveau travaillé.
 function record(theme,level,ok,quality=1){const t=state.themes[theme],q=clamp(Number(quality)*100)/100;t.attempts++;if(ok){t.correct++;t.levels[level-1]++;for(let j=0;j<level;j++)t.lv[j]+=(100-t.lv[j])*GAIN*q}else t.lv[level-1]-=t.lv[level-1]*LOSS;t.mastery=mix(t.lv);save();return t}
 // Niveau conseillé : le premier qui n'est pas encore acquis (60 %)
 function nextLevel(i){const k=state.themes[i].lv.findIndex(x=>x<60);return k<0?3:k+1}
 function diagnostic(result){state.diagnostics.push({date:new Date().toISOString(),score:result.score,total:result.total,byTheme:result.byTheme,themes:result.themes});state.diagnostics=state.diagnostics.slice(-5);save()}
 const lastDiagnostic=()=>state.diagnostics[state.diagnostics.length-1]||null;
 // Palier le plus haut atteint ; « vu » sert à n'annoncer un nouveau palier qu'une fois
 function reach(k){if(k>state.palier){state.palier=k;save()}if(state.vu===null)state.vu=state.palier;return state.palier}
 const reached=()=>state.palier;
 const news=()=>state.vu!==null&&state.palier>state.vu;
 function seen(){if(state.vu!==state.palier){state.vu=state.palier;save()}}
 const problems=()=>state.problemes;function problemDone(){state.problemes++;save()}
 function reset(){state=blank();save()}
 function theme(i){return state.themes[i]}
 function all(){return JSON.parse(JSON.stringify(state))}
 function global(){return Math.round(state.themes.reduce((s,t)=>s+t.mastery,0)/count)}
 function started(){return state.themes.filter(t=>t.attempts>0).length}
 function attempts(){return state.themes.reduce((s,t)=>s+t.attempts,0)}
 root.MathsProgress={record,diagnostic,lastDiagnostic,reach,reached,news,seen,problems,problemDone,reset,theme,all,global,started,attempts,nextLevel,KEY};
if(typeof module!=='undefined'&&module.exports)module.exports=root.MathsProgress;
})(globalThis);
