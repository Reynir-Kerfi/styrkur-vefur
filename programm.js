// Prógrammsmiðurinn: velur æfingar, sett og hvíld út frá dögum, stigi, búnaði og tíma, og reiknar næstu þyngd.
const GROUPS=['Brjóst','Bak','Axlir','Handleggir','Kviður','Rass','Fætur'];
const BANDS=['','Mjög létt','Létt','Miðlungs','Stíf','Mjög stíf'];
// Hlutverk: lp lárétt pressa, vp axlapressa, sl hliðarlyfta, tr þríhöfði, hl róður, vl niðurtog, rd aftanverðar axlir, bi tvíhöfði,
// sq hnébeygja, lu framstig, hi réttstaða, gl rass, ca kálfar, co kviður. Þau mikilvægustu eru fremst og falla síðast út þegar tíminn er stuttur.
// Einn dagur er allur líkaminn og má endurtaka að vild. Frá tveimur dögum skiptast vöðvahóparnir á daga.
const SPLIT={
 1:[['Allur líkaminn','','sq lp hl vp co hi bi tr sl gl ca']],
 2:[['Efri hluti','Mán','lp hl vp bi tr vl sl rd'],['Neðri hluti og kviður','Fim','sq hi co lu gl ca co']],
 3:[['Ýta','Mán','lp vp tr sl lp2 tr'],['Toga','Mið','hl vl bi rd hl bi'],['Fætur og kviður','Fös','sq hi co lu gl ca co']],
 4:[['Efri hluti A','Mán','lp hl vp bi tr vl sl rd'],['Neðri hluti A','Þri','sq hi co lu gl ca co'],['Efri hluti B','Fim','vp vl lp hl tr bi rd sl'],['Neðri hluti B','Fös','hi lu co sq gl ca co']],
 5:[['Ýta','Mán','lp vp tr sl lp2 tr'],['Toga','Þri','hl vl bi rd hl bi'],['Fætur','Mið','sq hi co lu gl ca co'],['Ýta og fætur','Fös','lp sq vp lu tr gl sl'],['Toga og kviður','Lau','hl co vl bi rd co bi']],
 6:[['Ýta A','Mán','lp vp tr sl lp2 tr'],['Toga A','Þri','hl vl bi rd hl bi'],['Fætur A','Mið','sq hi co lu gl ca co'],['Ýta B','Fim','vp lp tr lp2 sl tr'],['Toga B','Fös','vl hl bi rd hl bi'],['Fætur B','Lau','hi lu co sq gl ca co']]};
const ALT={vp:['lp'],hl:['hl0','rd'],vl:['hl','hl0','rd'],hi:['gl'],sl:['rd'],lp2:['lp'],lu:['sq'],tr:['lp2']};
const COMPOUND=['lp','vp','hl','vl','sq','lu','hi'];
const canDo=(i,b)=>[...EX[i].b].every(x=>x==='l'||b.includes(x));
// Tími æfingar í sekúndum: vinna, hvíld og ein mínúta í að skipta um æfingu
const secs=e=>{const x=EX[e.i],w=(x.u?e.hi:Math.max(30,e.hi*3))*(x.hl?2:1);return e.s*w+(e.s-1)*e.r+60};
const dayMin=d=>Math.round((180+d.ex.reduce((a,e)=>a+secs(e),0))/60);
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const item=(i,s=3)=>{const[lo,hi,r]=EX[i].rx;return{i,s,lo,hi,r}};
function build({d,n,b,min,seed=1}){const R=rng(seed),used={},weights=b.includes('h')||b.includes('t');
 const pick=(slot,day,core)=>{const get=(rs,lv)=>Object.keys(EX).filter(i=>rs.includes(EX[i].r)&&EX[i].n<=lv&&canDo(i,b)&&!day.some(e=>e.i===i));
  let c=get([slot],n);if(!c.length)c=get([slot],n+1).filter(i=>/[ht]/.test(EX[i].b));if(!c.length)for(const a of ALT[slot]||[]){c=get([a],n);if(c.length)break}
  if(!c.length)c=get([slot],n+1);if(!c.length)return null;
  const score=i=>(used[i]||0)*6+(n-EX[i].n)*2+(weights&&!/[ht]/.test(EX[i].b)&&!['co','ca','gl'].includes(slot)?4:0)+R()*2.5;
  return c.map(i=>[score(i),i]).sort((x,y)=>x[0]-y[0])[0][1]};
 const sets=min>=45?3:2,budget=min*60-180;
 const days=SPLIT[d].map(([name,dow,sl])=>{const ex=[];let t=0;
  const slots=sl.split(' '),least=d===1?5:4;
  for(const s of slots){const i=pick(s,ex);if(!i)continue;const e=item(i,sets);if(min<=20)e.r=Math.min(e.r,45);else if(min<=30)e.r=Math.min(e.r,60);
   if(ex.length>=least&&t+secs(e)>budget)continue;ex.push(e);t+=secs(e);used[i]=(used[i]||0)+1}
  // Án lóða og teygja verða sumir dagar stuttir og þá er fyllt upp með kviðæfingum
  while(ex.length<4){const i=pick('co',ex);if(!i)break;const e=item(i,sets);ex.push(e);t+=secs(e);used[i]=(used[i]||0)+1}
  // Tími sem er eftir fer í aukasett, fyrst á stóru æfingarnar
  for(const max of[3,4])for(const e of ex.slice().sort((x,y)=>COMPOUND.includes(EX[y.i].r)-COMPOUND.includes(EX[x.i].r))){if(e.s>=max||max===4&&(n<2||!COMPOUND.includes(EX[e.i].r)))continue;const t0=secs(e);e.s++;const dt=secs(e)-t0;if(t+dt>budget)e.s--;else t+=dt}
  return{name,dow,ex}});
 return days}
// Álag á viku: fjöldi daga og setta á hvern vöðvahóp. Hjálparvöðvar telja hálft sett.
function load(days){return GROUPS.map(g=>{let dn=0,s=0;for(const d of days){let hit=0;for(const e of d.ex){const k=EX[e.i].o.indexOf(g);if(k>=0){hit=1;s+=k?e.s/2:e.s}}dn+=hit}return{g,d:dn,s}})}
// Vöðvahópar dagsins: aðalvöðvahópur hverrar æfingar, í föstri röð
const dayGroups=d=>GROUPS.filter(g=>d.ex.some(e=>EX[e.i].o[0]===g)).map((g,i)=>i?g.toLowerCase():g).join(', ').replace(/, ([^,]*)$/,' og $1');
const kind=i=>EX[i].u?'s':EX[i].b.includes('t')?'t':EX[i].b.includes('h')?'h':EX[i].kg?'k':'l';
const harder=i=>{const m=EX[i].h.match(/\{([^|}]+)\|/);return m&&m[1]};
const kg=w=>String(Math.round(w*100)/100).replace('.',',')+' kg';
const step=w=>w<10?1:w<20?2:2.5;
// Ráð fyrir næsta skipti út frá síðustu settum [[þyngd, endurtekningar], ...]. w er ný þyngd eða teygja ef á að þyngja.
function advice(e,last){if(!last||!last.length)return null;const k=kind(e.i),full=last.length>=e.s&&last.every(([,r])=>r>=e.hi),w=Math.min(...last.map(x=>x[0]||0)),u=k==='s'?'sekúndum':'endurtekningum';
 if(!full)return{up:0,t:k==='l'||k==='s'?`Stefndu að ${e.hi} ${u} í öllum settum.`:`Haltu sömu ${k==='t'?'teygju':'þyngd'} þar til þú nærð ${e.hi} ${u} í öllum settum.`};
 const go=harder(e.i);
 if(k==='h'&&w){const nw=w+step(w);return{up:1,w:nw,t:`Þú náðir efri mörkum í öllum settum. Þyngdu í ${kg(nw)}.`}}
 if(k==='h')return{up:1,t:'Þú náðir efri mörkum í öllum settum. Veldu þyngra lóð.'};
 if(k==='t'&&w&&w<5)return{up:1,w:w+1,t:`Þú náðir efri mörkum í öllum settum. Prófaðu næstu teygju: ${BANDS[w+1].toLowerCase()}.`};
 if(k==='k'){const nw=w?w+step(w):2;return{up:1,w:nw,go,t:`Þú náðir efri mörkum í öllum settum. Bættu við þyngd: ${kg(nw)}.`}}
 return{up:1,go,t:`Þú náðir efri mörkum í öllum settum.${go?' Tími til að prófa erfiðari útgáfu.':' Farðu hægar niður til að þyngja æfinguna.'}`}}
