// Maths TIIN — problèmes complets : une situation professionnelle, quatre questions enchaînées, une synthèse.
// Toutes les valeurs, seuils et objectifs sont fictifs. Chaque question utilise les résultats retenus des précédentes.
// Question de calcul : {t: thème, q, a, unit, hints, corr, tr: [[valeur fausse, message]], lab: intitulé en synthèse}
// Question de décision : {t, q, opts, ok, why, lab}
(function(root){
 const M=root.MathsExercises||(typeof require!=='undefined'?require('./exercises.js'):null);
 const nf=(x,d=3)=>Number(x.toFixed(d)).toLocaleString('fr-FR',{maximumFractionDigits:d}).replace('-','−');
 const rd=(x,d)=>Number(x.toFixed(d));
 const SUP={'-':'⁻',0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'};
 const sci=x=>{const e=Math.floor(Math.log10(x)+1e-9);return `${nf(x/10**e)} × 10${String(e).split('').map(c=>SUP[c]).join('')}`};

 const PB=[
 {titre:'Préparer une intervention en zone contrôlée',desc:'Durée, dose individuelle, dose collective, décision',make(I,P){
  const D=P([20,30,40,60,80]),m=P([15,30,45,75,90]),n=I(2,4),h=m/60,d=D*h,obj=P([0.75,1.25])*d,o=Math.max(5,Math.round(obj/5)*5),okk=d<=o,H=d*n;
  return {ctx:`Une équipe de ${n} intervenants doit remplacer un joint. Le débit de dose au poste de travail est de ${D} µSv/h. L’intervention dure ${m} min. L’objectif fixé pour cette activité est de ${o} µSv par intervenant.`,
   data:[['Équipe',`${n} intervenants`],['Débit de dose',`${D} µSv/h`],['Durée',`${m} min`],['Objectif individuel',`${o} µSv`]],
   qs:[{t:4,lab:'Durée',q:`Convertir la durée de l’intervention en heures.`,a:h,unit:'h',hints:['1 h = 60 min : diviser par 60.'],corr:`${m} ÷ 60 = ${nf(h)} h.`,tr:[[m/100,'1 h vaut 60 min, pas 100 min.'],[m*60,'Conversion dans le mauvais sens : il y a moins d’heures que de minutes.']]},
    {t:13,lab:'Dose individuelle',q:'Calculer la dose reçue par un intervenant.',a:d,unit:'µSv',hints:['Dose = débit de dose × durée.','Le débit est en µSv/h : la durée doit être en heures.'],corr:`${D} × ${nf(h)} = ${nf(d)} µSv.`,tr:[[D*m,'La durée doit être en heures, car le débit est en µSv/h.'],[D/h,'La dose est un produit : débit × durée.'],[d*n,'Ce résultat est la dose de toute l’équipe.']]},
    {t:0,lab:'Dose collective',q:'Calculer la dose collective de l’équipe (somme des doses individuelles).',a:H,unit:'H·µSv',hints:['Tous les intervenants reçoivent la même dose : multiplier par leur nombre.'],corr:`${n} × ${nf(d)} = ${nf(H)} H·µSv.`,tr:[[d/n,'La dose ne se partage pas entre les intervenants : chacun reçoit la dose entière.'],[D*n,'Utiliser la dose individuelle, pas le débit de dose.']]},
    {t:12,lab:'Décision',q:'L’objectif individuel est-il respecté ?',opts:['Oui, l’intervention peut être présentée avec cette prévision','Non, la préparation est à revoir (durée, distance, écran)'],ok:okk?0:1,why:`Dose prévue : ${nf(d)} µSv ; objectif : ${o} µSv. ${okk?'La prévision est inférieure à l’objectif.':'La prévision dépasse l’objectif.'}`}],
   bilan:`Chaque intervenant reçoit ${nf(d)} µSv en ${m} min, pour un objectif de ${o} µSv : ${okk?'objectif respecté':'objectif dépassé, préparation à revoir'}.`,
   lien:'La dose est proportionnelle au temps passé : diviser la durée par 2 divise la dose par 2.'}}},

 {titre:'Vidanger une cuve d’effluents',desc:'Volume d’un cylindre, fraction, durée, vérification',make(I,P){
  const D=P([1,1.2,1.6,2]),h=P([1.5,2,2.5]),f=P([[1,2],[3,4],[2,3],[3,5]]),q=P([40,50,60,80]),V=rd(Math.PI*(D/2)**2*h*1000,0),v=rd(V*f[0]/f[1],0),t=v/q,c=Math.max(500,Math.round(v*P([0.8,1.2])/100)*100),okk=c>=v;
  return {ctx:`Une cuve cylindrique d’effluents a un diamètre intérieur de ${nf(D)} m et une hauteur de ${nf(h)} m. Elle est remplie à ${f[0]}/${f[1]} de sa capacité. Une pompe de ${q} L/min la vide dans un réservoir de ${nf(c)} L.`,
   data:[['Diamètre',`${nf(D)} m`],['Hauteur',`${nf(h)} m`],['Remplissage',`${f[0]}/${f[1]}`],['Débit de la pompe',`${q} L/min`],['Réservoir',`${nf(c)} L`]],
   qs:[{t:9,lab:'Volume total',q:'Calculer le volume total de la cuve, en litres.',a:Math.PI*(D/2)**2*h*1000,unit:'L',hints:['V = π × R² × h, avec R = D ÷ 2.','1 m³ = 1 000 L.'],corr:`R = ${nf(D/2)} m ; V = π × ${nf(D/2)}² × ${nf(h)} ≈ ${nf(V/1000)} m³ ≈ ${nf(V)} L.`,tr:[[Math.PI*D*D*h*1000,'Le diamètre a été utilisé à la place du rayon.'],[Math.PI*(D/2)**2*h,'Ce résultat est en m³. La réponse est demandée en litres.'],[Math.PI*D*h*1000,'R² = R × R, et non 2 × R.']]},
    {t:2,lab:'Volume à pomper',q:`Calculer le volume d’effluents contenu dans la cuve.`,a:V*f[0]/f[1],unit:'L',hints:['Volume contenu = volume total × fraction.'],corr:`${nf(V)} × ${f[0]} ÷ ${f[1]} ≈ ${nf(v)} L.`,tr:[[V/f[1],'Il reste à multiplier par le numérateur.'],[V*f[1]/f[0],'La fraction est inversée : le résultat dépasse le volume de la cuve.'],[V-V*f[0]/f[1],'Ce résultat est le volume vide.']]},
    {t:5,lab:'Durée de vidange',q:'Calculer la durée théorique de la vidange.',a:t,unit:'min',hints:['Durée = volume ÷ débit.','Utiliser le volume contenu, pas le volume total.'],corr:`${nf(v)} ÷ ${q} ≈ ${nf(t,1)} min.`,tr:[[V/q,'Utiliser le volume contenu, pas le volume total.'],[q/v,'La division est inversée : volume ÷ débit.'],[v*q,'La durée s’obtient par une division.']]},
    {t:12,lab:'Vérification',q:'Le réservoir peut-il recevoir tous les effluents ?',opts:['Oui, sa capacité est suffisante','Non, il déborderait'],ok:okk?0:1,why:`Volume à recevoir : ${nf(v)} L ; capacité : ${nf(c)} L. ${okk?`Il reste ${nf(c-v)} L de marge.`:`Il manque ${nf(v-c)} L.`}`}],
   bilan:`Il faut pomper environ ${nf(v)} L, soit ${nf(t,1)} min. Le réservoir de ${nf(c)} L est ${okk?'suffisant':'trop petit : la vidange ne doit pas être lancée ainsi'}.`,
   lien:'Le contrôle de la capacité de réception se fait avant de démarrer la pompe, jamais pendant.'}}},

 {titre:'Contrôler la ventilation d’un local',desc:'Volume, débit requis, écart en %, conformité',make(I,P){
  const L=P([5,6,8,10]),l=P([4,5]),h=P([2.5,3]),n=P([4,5,6,8]),V=L*l*h,Q=V*n,e=P([-16,-12,-8,-6,-4,4,6,8]),m=rd(Q*(1+e/100),1),pc=(m-Q)/Q*100,okk=Math.abs(pc)<=10;
  return {ctx:`Un local ventilé mesure ${L} m × ${l} m × ${nf(h)} m. La consigne demande un taux de renouvellement de ${n} volumes par heure. Le débit mesuré à la bouche est de ${nf(m)} m³/h. L’écart toléré est de ± 10 %.`,
   data:[['Dimensions',`${L} × ${l} × ${nf(h)} m`],['Renouvellement demandé',`${n} vol/h`],['Débit mesuré',`${nf(m)} m³/h`],['Tolérance','± 10 %']],
   qs:[{t:9,lab:'Volume du local',q:'Calculer le volume du local.',a:V,unit:'m³',hints:['V = L × l × h.'],corr:`${L} × ${l} × ${nf(h)} = ${nf(V)} m³.`,tr:[[L*l,'Ce résultat est la surface au sol. Il reste à multiplier par la hauteur.'],[L+l+h,'Un volume est un produit de trois longueurs.']]},
    {t:5,lab:'Débit requis',q:'Calculer le débit d’air nécessaire pour respecter la consigne.',a:Q,unit:'m³/h',hints:[`En 1 h, l’air du local est renouvelé ${n} fois.`,'Débit = volume × nombre de renouvellements par heure.'],corr:`${nf(V)} × ${n} = ${nf(Q)} m³/h.`,tr:[[V/n,'L’air est renouvelé plusieurs fois par heure : il faut multiplier.']]},
    {t:6,lab:'Écart',q:'Calculer l’écart du débit mesuré par rapport au débit requis, en %.',a:pc,unit:'%',hints:['Écart = (mesuré − requis) ÷ requis × 100.','Un débit mesuré plus faible donne un écart négatif.'],corr:`(${nf(m)} − ${nf(Q)}) ÷ ${nf(Q)} × 100 ≈ ${nf(pc,1)} %.`,tr:[[-pc,'Le signe est inversé : mesuré − requis.'],[m/Q*100,'Ce résultat compare les débits. L’écart porte sur leur différence.'],[m-Q,'Ce résultat est l’écart en m³/h. Il reste à le diviser par le débit requis, puis à multiplier par 100.'],[(m-Q)/m*100,'La division se fait par le débit requis (la référence).']]},
    {t:1,lab:'Conformité',q:'Le débit mesuré est-il dans la tolérance de ± 10 % ?',opts:['Oui, débit conforme','Non, débit hors tolérance : à signaler'],ok:okk?0:1,why:`Un écart de ${nf(pc,1)} % ${okk?'est compris':'n’est pas compris'} entre −10 % et +10 %.`}],
   bilan:`Débit requis : ${nf(Q)} m³/h ; mesuré : ${nf(m)} m³/h, soit un écart de ${nf(pc,1)} %. Le débit est ${okk?'conforme':'hors tolérance, à signaler'}.`,
   lien:'Le signe de l’écart a un sens : négatif, le local est moins ventilé que prévu ; positif, il l’est davantage.'}}},

 {titre:'Préparer un levage à deux brins',desc:'Volume, masse, trigonométrie, choix de l’élingue',make(I,P){
  const L=P([80,100,120]),l=P([40,50,60]),h=P([20,25,30]),b=P([20,30,45]),V=L*l*h/1000,m=rd(V*7.8,0),c=Math.cos(b*Math.PI/180),f=m/(2*c),F=rd(f,0),C=[500,1000,1500,2000],k=C.findIndex(x=>x>=F);
  return {ctx:`Un bloc d’acier plein de ${L} cm × ${l} cm × ${h} cm doit être levé avec une élingue à deux brins. Chaque brin fait un angle β = ${b}° avec la verticale. Masse volumique de l’acier : 7,8 kg/dm³. La charge se répartit également sur les deux brins.`,
   data:[['Dimensions',`${L} × ${l} × ${h} cm`],['Masse volumique','7,8 kg/dm³'],['Angle β avec la verticale',`${b}°`],['Nombre de brins','2']],
   note:'Exercice de calcul : un levage réel se prépare avec les tableaux de charge du fabricant et une personne habilitée.',
   qs:[{t:9,lab:'Volume',q:'Calculer le volume du bloc, en dm³.',a:V,unit:'dm³',hints:['V = L × l × h.','1 dm³ = 1 000 cm³.'],corr:`${L} × ${l} × ${h} = ${nf(L*l*h)} cm³ = ${nf(V)} dm³.`,tr:[[V*1000,'Ce résultat est en cm³. 1 dm³ = 1 000 cm³.'],[V*100,'1 dm³ vaut 1 000 cm³, pas 10 cm³.'],[V*10,'1 dm³ vaut 1 000 cm³, pas 100 cm³.']]},
    {t:7,lab:'Masse',q:'Calculer la masse du bloc.',a:V*7.8,unit:'kg',hints:['Masse = masse volumique × volume.'],corr:`7,8 × ${nf(V)} ≈ ${nf(m)} kg.`,tr:[[V/7.8,'La masse est un produit : masse volumique × volume.']]},
    {t:10,lab:'Charge par brin',q:'Calculer la charge dans chaque brin : m ÷ (2 × cos β).',a:f,unit:'kg',hints:['Calculer d’abord 2 × cos β, calculatrice en mode degrés.','Diviser ensuite la masse par ce résultat.'],corr:`2 × cos ${b}° ≈ ${nf(2*c)} ; ${nf(m)} ÷ ${nf(2*c)} ≈ ${nf(F)} kg.`,tr:[[m/2,'L’angle n’a pas été pris en compte : un brin incliné est plus tendu.'],[m/2*c,'Mettre 2 × cos β entre parenthèses : il faut diviser par cos β.'],[m/c,'La charge se répartit sur deux brins.'],[m/(2*Math.cos(b)),'La calculatrice est en radians. La passer en mode degrés.'],[m/(2*Math.sin(b*Math.PI/180)),'La formule utilise le cosinus, pas le sinus.']]},
    {t:12,lab:'Élingue',q:'Choisir la plus petite élingue dont chaque brin supporte cette charge.',opts:C.map(x=>`${nf(x)} kg par brin`),ok:k,why:`Il faut une valeur supérieure ou égale à ${nf(F)} kg : ${nf(C[k])} kg convient.`}],
   bilan:`Le bloc pèse environ ${nf(m)} kg. Avec β = ${b}°, chaque brin supporte ${nf(F)} kg, et non ${nf(m/2)} kg. Élingue retenue : ${nf(C[k])} kg par brin.`,
   lien:'Plus l’angle s’ouvre, plus cos β diminue et plus chaque brin est tendu.'}}},

 {titre:'Alimenter un chantier en 230 V',desc:'Puissance, intensité, calibre, énergie',make(I,P){
  const n=I(1,3),p=P([500,750,1000]),e=P([200,400,600]),t=P([4,6,7.5,8]),W=n*p+e,i=W/230,i2=rd(i,1),C=[6,10,16,20],k=C.findIndex(x=>x>=i),E=W*t/1000;
  return {ctx:`Une prise de chantier de 230 V monophasé alimente ${n} aspirateur${n>1?'s':''} de ${nf(p)} W et un éclairage de ${e} W. Les appareils fonctionnent ensemble pendant ${nf(t)} h. Pour ce calcul, P = U × I.`,
   data:[['Aspirateurs',`${n} × ${nf(p)} W`],['Éclairage',`${e} W`],['Tension','230 V'],['Durée',`${nf(t)} h`]],
   note:'Exercice de calcul : le choix réel d’une protection dépend aussi des câbles et relève d’une personne habilitée.',
   qs:[{t:0,lab:'Puissance totale',q:'Calculer la puissance totale absorbée.',a:W,unit:'W',hints:['Additionner la puissance de tous les appareils.'],corr:`${n} × ${nf(p)} + ${e} = ${nf(W)} W.`,tr:[[n*(p+e),'Il n’y a qu’un seul éclairage.'],[n*p,'L’éclairage a été oublié.'],[p+e,'Compter tous les aspirateurs.']]},
    {t:7,lab:'Intensité',q:'Calculer l’intensité totale.',a:i,unit:'A',hints:['Isoler I dans P = U × I.','I = P ÷ U.'],corr:`${nf(W)} ÷ 230 ≈ ${nf(i,2)} A.`,tr:[[W*230,'Il faut isoler I : I = P ÷ U.'],[230/W,'La division est inversée : I = P ÷ U.']]},
    {t:12,lab:'Calibre',q:'Choisir le plus petit calibre supérieur ou égal à cette intensité.',opts:C.map(x=>x+' A'),ok:k,why:`${nf(i,2)} A : le premier calibre suffisant est ${C[k]} A.`},
    {t:4,lab:'Énergie',q:'Calculer l’énergie consommée, en kWh.',a:E,unit:'kWh',hints:['E = P × t, avec P en kW et t en h.','Convertir la puissance : 1 kW = 1 000 W.'],corr:`${nf(W/1000)} × ${nf(t)} = ${nf(E)} kWh.`,tr:[[W*t,'Ce résultat est en Wh. 1 kWh = 1 000 Wh.'],[W/1000/t,'L’énergie est un produit : puissance × durée.']]}],
   bilan:`L’ensemble absorbe ${nf(W)} W, soit ${nf(i,1)} A sous 230 V : calibre ${C[k]} A. Consommation : ${nf(E)} kWh en ${nf(t)} h.`,
   lien:'Le courant total se calcule sur tous les appareils branchés en même temps, pas appareil par appareil.'}}},

 {titre:'Faire le bilan d’une campagne de contrôles',desc:'Taux, temps passé, évolution, objectif',make(I,P){
  const N=P([40,50,80,120]),b=I(2,8),m=P([12,15,18,20]),pv=P([4,6,8,10,12]),T=b/N*100,t=rd(T,2),H=N*m/60,ev=t-pv,ob=P([5,8]),okk=T<=ob;
  return {ctx:`Une équipe a réalisé ${N} contrôles d’étanchéité, dont ${b} non conformes. Un contrôle dure en moyenne ${m} min. Le mois précédent, le taux de non-conformité était de ${pv} %. L’objectif est de ne pas dépasser ${ob} %.`,
   data:[['Contrôles',`${N}`],['Non conformes',`${b}`],['Durée d’un contrôle',`${m} min`],['Taux du mois précédent',`${pv} %`],['Objectif',`${ob} % au maximum`]],
   qs:[{t:6,lab:'Taux de non-conformité',q:'Calculer le taux de non-conformité, en %.',a:T,unit:'%',hints:['Taux = non conformes ÷ total × 100.'],corr:`${b} ÷ ${N} × 100 ≈ ${nf(T,2)} %.`,tr:[[b/N,'Il reste à multiplier par 100.'],[N/b,'La division est inversée : part ÷ total.'],[(N-b)/N*100,'Ce résultat est le taux de conformité.'],[b,'Ce nombre est un nombre de contrôles, pas un pourcentage.']]},
    {t:4,lab:'Temps total',q:'Calculer le temps total passé en contrôles, en heures.',a:H,unit:'h',hints:['Temps total = nombre × durée d’un contrôle.','Diviser par 60 pour passer en heures.'],corr:`${N} × ${m} = ${nf(N*m)} min ; ÷ 60 = ${nf(H)} h.`,tr:[[N*m,'Ce résultat est en minutes. La réponse est demandée en heures.'],[N*m/100,'1 h vaut 60 min, pas 100 min.']]},
    {t:1,lab:'Variation du taux',q:'Calculer la variation du taux par rapport au mois précédent, en points (taux actuel − taux précédent).',a:ev,unit:'points',hints:['Garder l’ordre : actuel − précédent.','Une amélioration donne un résultat négatif.'],corr:`${nf(t,2)} − ${pv} = ${nf(ev,2)} points.`,tr:[[-ev,'Le signe est inversé : actuel − précédent.'],[t+pv,'Une variation est une différence, pas une somme.']]},
    {t:12,lab:'Objectif',q:'L’objectif est-il atteint ?',opts:['Oui','Non'],ok:okk?0:1,why:`Taux : ${nf(T,2)} % ; objectif : ${ob} % au maximum.`}],
   bilan:`Taux de non-conformité : ${nf(T,2)} % (${ev<0?'en baisse':ev>0?'en hausse':'stable'} par rapport à ${pv} %), pour ${nf(H)} h de contrôle. Objectif de ${ob} % ${okk?'atteint':'non atteint'}.`,
   lien:'Un taux permet de comparer deux mois, même si le nombre de contrôles a changé.'}}},

 {titre:'Installer une échelle d’accès',desc:'Conversion, Pythagore, angle, contrôle',make(I,P){
  const H=P([3,3.5,4,4.5]),d=rd(H*P([0.2,0.27,0.3,0.5]),2),L=Math.hypot(H,d),Lr=rd(L,2),al=Math.atan(H/d)*180/Math.PI,okk=al>=70&&al<=76;
  return {ctx:`Une échelle est appuyée contre un mur vertical. Elle touche le mur à ${nf(H)} m de hauteur et son pied est à ${nf(d*100)} cm du mur. La consigne de l’exercice demande un angle avec le sol compris entre 70° et 76°.`,
   data:[['Hauteur d’appui',`${nf(H)} m`],['Pied – mur',`${nf(d*100)} cm`],['Angle demandé','de 70° à 76°']],
   note:'Exercice de calcul : sur le terrain, suivre la notice de l’échelle et les règles du chantier.',
   qs:[{t:4,lab:'Distance au mur',q:'Convertir la distance entre le pied et le mur en mètres.',a:d,unit:'m',hints:['1 m = 100 cm : diviser par 100.'],corr:`${nf(d*100)} ÷ 100 = ${nf(d)} m.`,tr:[[d/10,'Facteur 1 000 utilisé : c’est celui des millimètres.'],[d*10000,'Conversion dans le mauvais sens : le mètre est plus grand que le centimètre.']]},
    {t:10,lab:'Longueur',q:'Calculer la longueur de l’échelle entre le sol et le point d’appui.',a:L,unit:'m',hints:['Le mur et le sol forment un angle droit : utiliser Pythagore.','L’échelle est l’hypoténuse : L² = H² + d².'],corr:`L = √(${nf(H)}² + ${nf(d)}²) = √${nf(H*H+d*d)} ≈ ${nf(Lr)} m.`,tr:[[H+d,'Ce sont les carrés qui s’ajoutent, pas les longueurs.'],[H*H+d*d,'Il reste à prendre la racine carrée.'],[Math.sqrt(H*H-d*d),'L’échelle est l’hypoténuse : les carrés s’ajoutent.']]},
    {t:10,lab:'Angle avec le sol',q:'Calculer l’angle α entre l’échelle et le sol.',a:al,unit:'°',hints:['Pour α : la hauteur est le côté opposé, la distance au mur le côté adjacent.','tan α = opposé ÷ adjacent, puis tan⁻¹.'],corr:`tan α = ${nf(H)} ÷ ${nf(d)} ≈ ${nf(H/d)} ; α ≈ ${nf(al,1)}°.`,tr:[[90-al,'Ce résultat est l’angle avec le mur. L’angle demandé est avec le sol.'],[al*Math.PI/180,'Ce résultat est en radians. Passer la calculatrice en mode degrés.'],[H/d,'Ce résultat est tan α. Il reste à utiliser tan⁻¹.']]},
    {t:12,lab:'Contrôle',q:'La position de l’échelle respecte-t-elle la consigne ?',opts:['Oui, la position convient','Non, le pied est trop près du mur','Non, le pied est trop loin du mur'],ok:okk?0:al>76?1:2,why:`α ≈ ${nf(al,1)}° ; consigne : de 70° à 76°. ${okk?'':al>76?'L’échelle est trop verticale : elle peut basculer en arrière.':'L’échelle est trop inclinée : le pied peut glisser.'}`}],
   bilan:`L’échelle mesure ${nf(Lr)} m jusqu’à l’appui et fait un angle de ${nf(al,1)}° avec le sol : ${okk?'position conforme à la consigne':al>76?'pied trop près du mur':'pied trop loin du mur'}.`,
   lien:'Mesurer deux longueurs suffit pour connaître un angle : c’est l’intérêt de la tangente.'}}},

 {titre:'Prévoir la décroissance d’une source',desc:'Périodes, division par 2, écriture scientifique, seuil',make(I,P){
  const T=P([6,8,12,30]),k=I(2,5),u=T===8?'jours':T===30?'ans':'heures',B=P([80,160,320,640]),t=T*k,A=B/2**k,s=P([5,10,20,40]),okk=A<=s;
  return {ctx:`Une source a une activité de ${B} MBq. Sa période radioactive est de ${T} ${u}. Elle est entreposée pendant ${t} ${u}. Le seuil fixé dans l’exercice est de ${s} MBq.`,
   data:[['Activité de départ',`${B} MBq`],['Période',`${T} ${u}`],['Durée d’entreposage',`${t} ${u}`],['Seuil',`${s} MBq`]],
   qs:[{t:13,lab:'Nombre de périodes',q:'Calculer le nombre de périodes écoulées.',a:k,unit:'périodes',hints:['Nombre de périodes = durée ÷ période.'],corr:`${t} ÷ ${T} = ${k} périodes.`,tr:[[1/k,'La division est inversée : durée ÷ période.'],[t-T,'Il faut chercher combien de fois la période est contenue dans la durée : c’est une division.']]},
    {t:13,lab:'Activité finale',q:'Calculer l’activité restante.',a:A,unit:'MBq',hints:['À chaque période, l’activité est divisée par 2.',`Diviser par 2, ${k} fois de suite.`],corr:`${B} ÷ 2${SUP[k]} = ${B} ÷ ${2**k} = ${nf(A)} MBq.`,tr:[[B/k,'L’activité n’est pas divisée par le nombre de périodes : elle est divisée par 2 à chaque période.'],[B/(2*k),'Diviser par 2 plusieurs fois de suite, ce n’est pas diviser par 2 × le nombre de périodes.'],[B-A,'Ce résultat est l’activité disparue.'],[B/2,'Ce résultat est l’activité après une seule période.'],[B/2**(k-1),'Il manque une division par 2.'],[B/2**(k+1),'Il y a une division par 2 en trop.']]},
    {t:3,lab:'Activité en Bq',q:'Exprimer cette activité en Bq (écriture du type 2,5×10^6 acceptée).',a:A*1e6,unit:'Bq',hints:['1 MBq = 10⁶ Bq.'],corr:`${nf(A)} MBq = ${nf(A)} × 10⁶ Bq = ${sci(A*1e6)} Bq.`,tr:[[A*1e3,'Facteur 1 000 utilisé : c’est celui de kilo. Méga vaut 10⁶.'],[A*1e9,'Facteur 10⁹ utilisé : c’est celui de giga. Méga vaut 10⁶.']]},
    {t:12,lab:'Seuil',q:'L’activité restante est-elle inférieure ou égale au seuil ?',opts:['Oui','Non, il faut attendre encore'],ok:okk?0:1,why:`Activité restante : ${nf(A)} MBq ; seuil : ${s} MBq.`}],
   bilan:`Après ${k} périodes (${t} ${u}), l’activité passe de ${B} à ${nf(A)} MBq. Le seuil de ${s} MBq ${okk?'est respecté':'n’est pas encore atteint'}.`,
   lien:'La décroissance n’est pas une droite : l’activité est divisée par 2 à chaque période, sans jamais atteindre zéro.'}}}
 ];

 function generate(i,random=Math.random){const I=(a,b)=>Math.floor(random()*(b-a+1))+a,P=a=>a[Math.floor(random()*a.length)],p=PB[i].make(I,P);
  p.qs=p.qs.map(q=>{if(q.opts)return q;const a=Number(q.a.toPrecision(12));return M.polish({theme:q.t,level:3,question:q.q,answer:a,unit:q.unit,hints:q.hints,correction:q.corr,tr:q.tr,lab:q.lab,t:q.t,exact:Number.isInteger(a)})});
  return Object.assign({id:i,titre:PB[i].titre},p)}
 root.MathsProblemes={PB,generate};if(typeof module!=='undefined'&&module.exports)module.exports=root.MathsProblemes;
 if(typeof document==='undefined')return;

 // ================= Affichage =================
 const {THEMES,check}=M,progress=root.MathsProgress,app=root.MathsApp,box=document.querySelector('#pbMount'),$=s=>box.querySelector(s);
 const back=document.querySelector('#pbBack');
 let p=null,k=0,res=[],hint=0,errs=0,shown=false;
 const top=()=>document.querySelector('#problemes').scrollIntoView({block:'start'});
 const uses=x=>[...new Set(x.qs.map(q=>q.t))];
 function list(){p=null;back.textContent='← Parcours';box.innerHTML=`<div class="theme-grid">${PB.map((x,i)=>`<article class="theme-card pb-card"><h2>${x.titre}</h2><p>${x.desc}</p><button type="button" class="btn btn-primary" data-i="${i}">Commencer</button></article>`).join('')}</div>`;
  box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>start(+b.dataset.i))}
 function start(i){p=generate(i);back.textContent='← Tous les problèmes';k=0;res=[];ask();top()}
 const val=q=>q.opts?q.opts[q.ok]:`${resNum(q)} ${q.unit}`;
 const resNum=q=>{const a=q.answer,x=Math.abs(a);return x>=1e6?sci(a):nf(a,x>=100?0:x>=10?1:3)};
 function ask(){const q=p.qs[k];hint=0;errs=0;shown=false;
  box.innerHTML=`<div class="pb-layout"><section class="card pb-ctx"><h2>${p.titre}</h2><p>${p.ctx}</p><dl class="pb-data">${p.data.map(d=>`<div><dt>${d[0]}</dt><dd>${d[1]}</dd></div>`).join('')}</dl>${p.note?`<p class="pb-note">${p.note}</p>`:''}
   ${res.length?`<h3>Résultats déjà obtenus</h3><dl class="pb-data done">${p.qs.slice(0,k).map(x=>`<div><dt>${x.lab}</dt><dd>${val(x)}</dd></div>`).join('')}</dl>`:''}</section>
  <section class="card pb-q"><div class="diag-progress"><span>Question ${k+1} / ${p.qs.length}</span><div><i style="width:${k/p.qs.length*100}%"></i></div></div><p class="question">${q.opts?q.q:q.question}</p>
   ${q.opts?`<div class="choice-grid">${q.opts.map((o,i)=>`<button type="button" data-o="${i}">${o}</button>`).join('')}</div>`:`<form novalidate><label for="pbIn">Réponse</label><div class="answer-row"><input id="pbIn" type="text" inputmode="decimal" autocomplete="off"><span class="unit">${q.unit}</span><button class="btn btn-primary" type="submit">Valider</button></div></form>`}
   <div id="pbFb" class="feedback" role="status" hidden></div>
   ${q.opts?'':'<div class="help-actions"><button type="button" class="btn btn-ghost" id="pbHint">Un indice</button><button type="button" class="btn btn-ghost" id="pbCorr">Voir la correction</button></div><div id="pbHintBox" class="hint-box" hidden></div>'}
   <div id="pbNext" hidden><button type="button" class="btn btn-primary">${k<p.qs.length-1?'Question suivante →':'Voir la synthèse →'}</button></div></section></div>`;
  $('#pbNext button').onclick=()=>{k++;if(k<p.qs.length)ask();else synth();top()};
  if(q.opts){box.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(shown)return;shown=true;const ok=+b.dataset.o===q.ok;b.classList.add(ok?'good':'wrong');box.querySelector(`[data-o="${q.ok}"]`).classList.add('good');progress.record(q.t,3,ok);end(ok,(ok?'Exact. ':'Non. ')+q.why)});return}
  const inp=$('#pbIn');root.MathKeys.attach(inp);if(!matchMedia('(pointer:coarse)').matches)inp.focus({preventScroll:true});
  $('form').onsubmit=e=>{e.preventDefault();if(shown)return;const r=check(q,inp.value);if(r.input)return fb(false,r.message);progress.record(q.t,3,r.ok,hint?.75:1);if(r.ok){shown=true;end(!errs&&!hint,'Correct. '+q.correction,true)}else{errs++;fb(false,r.message)}};
  $('#pbHint').onclick=()=>{const h=$('#pbHintBox');h.textContent=q.hints[Math.min(hint,q.hints.length-1)];h.hidden=false;hint++};
  $('#pbCorr').onclick=()=>{if(shown)return;shown=true;end(false,'Correction : '+q.correction,true)}}
 function fb(ok,m){const f=$('#pbFb');f.className='feedback '+(ok?'ok':'bad');f.textContent=m;f.hidden=false}
 // alone : réussie du premier coup et sans aide
 function end(alone,m,good=alone){res.push(alone);fb(good,m);const h=$('.help-actions'),f=$('form');if(h)h.hidden=true;const hb=$('#pbHintBox');if(hb)hb.hidden=true;if(f)f.hidden=true;$('#pbNext').hidden=false;$('#pbNext').scrollIntoView({block:'nearest'})}
 function synth(){progress.problemDone();const n=res.filter(Boolean).length,u=uses(p);
  box.innerHTML=`<article class="card pb-synth"><p class="tag">Synthèse</p><h2>${p.titre}</h2><p class="pb-bilan">${p.bilan}</p>
   <h3>Résultats</h3><dl class="pb-data">${p.qs.map((q,i)=>`<div><dt>${q.lab}</dt><dd>${val(q)} <small class="${res[i]?'ok':'bad'}">${res[i]?'sans aide':'à revoir'}</small></dd></div>`).join('')}</dl>
   <h3>Le lien avec le métier</h3><p>${p.lien}</p>
   <h3>Maths utilisées</h3><div class="pb-tags">${u.map(t=>`<button type="button" class="btn btn-ghost" data-c="${t}">Cours : ${THEMES[t].short}</button>`).join('')}</div>
   <p class="pb-score"><b>${n} / ${res.length}</b> question${n>1?'s':''} réussie${n>1?'s':''} du premier coup et sans aide.</p>
   <div class="sim-actions"><button type="button" class="btn btn-primary" id="pbAgain">Refaire avec d’autres valeurs</button><button type="button" class="btn btn-ghost" id="pbList">Choisir un autre problème</button></div></article>`;
  box.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>app.openCours(+b.dataset.c));$('#pbAgain').onclick=()=>start(p.id);$('#pbList').onclick=()=>{list();top()}}
 back.onclick=()=>{if(p){list();top()}else app.setTab('parcours')};
 document.querySelector('#startProblem').addEventListener('click',list);
 list();
})(globalThis);
