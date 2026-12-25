// Sannreynir gögnin og prógrammsmiðinn: allar vísanir standast, öll myndbönd eru skráð og hver samsetning gefur nothæft prógramm.
const fs=require('fs'),assert=require('assert');
const src=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const {EX,VIDEO,CLASSES,build,load,advice,canDo,dayMin,SPLIT}=new Function(src('data.js')+src('programm.js')+';return {EX,VIDEO,CLASSES,build,load,advice,canDo,dayMin,SPLIT}')();
const G=['Brjóst','Bak','Axlir','Handleggir','Kviður','Rass','Fætur'],yt=/^[\w-]{11}$/;
for(const [i,p] of Object.entries(EX)){for(const x of['is','en','o','b','n','r','rx','mv','s','x','v','e','h'])assert(p[x],i+' vantar '+x);
 assert(/^[a-z0-9-]+$/.test(i)&&!i.includes('--'),i);assert(p.o.every(o=>G.includes(o)),i);assert(/^[htsl]+$/.test(p.b),i);assert(p.m.e,i+' vantar mynd');assert(VIDEO[i]&&yt.test(VIDEO[i][0]),i+' vantar myndband');
 for(const m of(p.e+p.h+p.v).matchAll(/\{([^|}]*)\|?/g))assert(EX[m[1]],i+' vísar á '+m[1])}
for(const i in VIDEO)assert(EX[i],'óþekkt æfing í VIDEO: '+i);
assert.equal(new Set(CLASSES.map(c=>c.id)).size,CLASSES.length);
for(const c of CLASSES){assert(yt.test(c.yt),c.id);assert(c.st.length&&new Set(c.st).size===c.st.length,c.id);for(const s of c.st)assert(EX[s],c.id+' vísar á '+s)}
// Hlutverk sem reyna á sama vöðvahóp mega ekki lenda á tveimur dögum í röð
const DOW=['Mán','Þri','Mið','Fim','Fös','Lau','Sun'],TAG={lp:'brjóst',lp2:'brjóst',vp:'axlir',sl:'axlir',hl:'bak',hl0:'bak',vl:'bak',rd:'bak',bi:'tvíhöfði',tr:'þríhöfði',sq:'fætur',lu:'fætur',hi:'fætur',gl:'fætur',ca:'fætur',co:'kviður'};
let k=0;
for(const d of[1,2,3,4,5,6])for(const n of[1,2,3])for(const min of[20,30,45,60])for(let m=0;m<8;m++)for(let seed=1;seed<6;seed++){
 const b=['h','t','s'].filter((_,j)=>m>>j&1),days=build({d,n,b,min,seed}),q=JSON.stringify({d,n,b,min,seed});k++;
 assert.equal(days.length,d,q);
 for(const D of days){assert(D.ex.length>=4,q+D.name+D.ex.length);assert(new Set(D.ex.map(e=>e.i)).size===D.ex.length,q);for(const e of D.ex){assert(canDo(e.i,b),q+e.i);assert(EX[e.i].n<=n+1,q+e.i)}
  assert(dayMin(D)<=min+6,q+D.name+' '+dayMin(D))}
 if(b.includes('h')||b.includes('t'))for(const l of load(days))assert(l.d>=(d<4?1:2),q+l.g+' '+l.d);
 const tags=days.map(D=>new Set(D.ex.map(e=>TAG[EX[e.i].r])));
 for(let i=0;i<d;i++)for(let j=0;j<d;j++)if((DOW.indexOf(days[j].dow)-DOW.indexOf(days[i].dow)+7)%7===1&&i!==j&&(b.includes('h')||b.includes('t')))for(const t of tags[i])assert(!tags[j].has(t),q+days[i].name+'>'+days[j].name+' '+t)}
for(const d in SPLIT)assert.equal(SPLIT[d].some(x=>/Allur/.test(x[0])),d==='1','allur líkaminn aðeins á eins dags prógrammi');
const e={i:'golfpressa',s:3,lo:8,hi:12};
assert.equal(advice(e,[[10,12],[10,12],[10,12]]).w,12);assert.equal(advice(e,[[10,12],[10,11],[10,12]]).up,0);assert.equal(advice(e,[[10,12],[10,12]]).up,0);assert.equal(advice(e,null),null);
assert.equal(advice({i:'teygjukreppa',s:2,hi:15},[[2,15],[2,16]]).w,3);assert.equal(advice({i:'armbeygja',s:1,hi:15},[[0,15]]).go,'armbeygja-fotahaed');
console.log(`Í lagi: ${Object.keys(EX).length} æfingar, ${CLASSES.length} tímar, ${k} prógrömm`);
