'use strict';{
const m=document.getElementById('m'),$=i=>document.getElementById(i),LV=['','Auðvelt','Miðlungs','Krefjandi'],EQ={h:'Handlóð',t:'Teygjur',s:'Stóll',l:'Líkamsþyngd'};
const UPPER=['Brjóst','Bak','Axlir','Handleggir'],ids=Object.keys(EX),cls=id=>CLASSES.find(c=>c.id===id);
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/þ/g,'th').replace(/ð/g,'d').replace(/æ/g,'ae');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const one=n=>n%10===1&&n%100!==11,pl=(n,a,b)=>`${n} ${one(n)?a:b}`;
const eq=b=>[...b].map(x=>EQ[x]).join(', ');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
// Myndbönd spilast inni á síðunni. Þar sem innfelling er lokuð opnast þau á YouTube.
const INN=/(^|\.)kerfi\.pro$|\.github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const vid=(id,t)=>`<a class="btn go" data-yt="${id}" data-t="${esc(t)}" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">▶ ${INN?t:t+' á YouTube'}</a>`;
document.addEventListener('click',e=>{const a=e.target.closest('[data-yt]');if(!a||!INN||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();cancelAnimationFrame(raf);
 const b=$('sv'),i=document.createElement('iframe');i.src=`https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0&playsinline=1`;i.title=a.dataset.t;i.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';i.allowFullscreen=true;i.referrerPolicy='strict-origin-when-cross-origin';
 b.className='play';b.removeAttribute('style');b.replaceChildren(i);b.scrollIntoView({block:'nearest'})});

// ---- Gögn notandans, geymd í vafranum ----
const KEY='styrkur-v1',fresh=()=>({p:[],l:[],del:{},cur:null});let db=fresh(),saveOk=true;
const int=(v,a,b,d)=>{v=Math.round(+v);return v>=a&&v<=b?v:d},num=v=>{v=+v;return v>=0&&v<=999?v:0},okId=v=>typeof v==='string'&&/^[a-z0-9]{1,24}$/.test(v),str=(v,n=80)=>typeof v==='string'?v.slice(0,n):'';
const okEx=e=>e&&Object.hasOwn(EX,e.i);
const cleanEx=e=>{const d=item(e.i),lo=int(e.lo,1,600,d.lo);return{i:e.i,s:int(e.s,1,10,d.s),lo,hi:Math.max(lo,int(e.hi,1,600,d.hi)),r:int(e.r,0,600,d.r)}};
const arr=x=>Array.isArray(x)?x:[];
// Hreinsar gögn úr skrá eða geymslu svo skemmd færsla geti ekki brotið síðuna
function clean(x){const o=fresh();if(!x||typeof x!=='object')return o;
 o.p=arr(x.p).filter(p=>p&&okId(p.id)).map(p=>({id:p.id,name:str(p.name)||'Prógramm',u:+p.u||0,days:arr(p.days).slice(0,7).map(d=>({name:str(d&&d.name)||'Dagur',dow:str(d&&d.dow,3),ex:arr(d&&d.ex).filter(okEx).slice(0,30).map(cleanEx)}))}));
 o.l=arr(x.l).filter(l=>l&&okId(l.id)&&+l.d>0).map(l=>({id:l.id,d:+l.d,e:+l.e||+l.d,p:okId(l.p)?l.p:'',pn:str(l.pn),dn:str(l.dn),ex:arr(l.ex).filter(okEx).map(e=>({...cleanEx(e),st:arr(e.st).filter(Array.isArray).slice(0,20).map(s=>[num(s[0]),num(s[1])])}))})).sort((a,b)=>a.d-b.d);
 if(x.del&&typeof x.del==='object')for(const k of Object.keys(x.del))if(okId(k))o.del[k]=+x.del[k]||1;
 const c=x.cur;if(c&&okId(c.id)&&arr(c.ex).length)o.cur={id:c.id,d:+c.d||Date.now(),p:okId(c.p)?c.p:'',di:int(c.di,0,9,0),pn:str(c.pn),dn:str(c.dn),at:0,ex:c.ex.filter(okEx).map(e=>({...cleanEx(e),st:arr(e.st).slice(0,20).map(s=>({w:num(s&&s.w),r:num(s&&s.r),ok:!!(s&&s.ok)}))}))},o.cur.at=int(c.at,0,o.cur.ex.length-1,0),o.cur.ex.length||(o.cur=null);
 return o}
const read=()=>{try{db=clean(JSON.parse(localStorage.getItem(KEY)||'null'))}catch{}};read();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db));saveOk=true}catch{saveOk=false}};
addEventListener('storage',e=>{if(e.key===KEY){read();if(!document.body.classList.contains('train'))route()}});
const prog=id=>db.p.find(p=>p.id===id);
const lastOf=(i,not)=>{for(let k=db.l.length-1;k>=0;k--){if(db.l[k].id===not)continue;const e=db.l[k].ex.find(x=>x.i===i&&x.st.length);if(e)return{d:db.l[k].d,st:e.st,l:db.l[k]}}return null};
const DAYS=['sunnudag','mánudag','þriðjudag','miðvikudag','fimmtudag','föstudag','laugardag'],MON=['janúar','febrúar','mars','apríl','maí','júní','júlí','ágúst','september','október','nóvember','desember'];
const date=t=>{const d=new Date(t);return`${d.getDate()}. ${MON[d.getMonth()]}${d.getFullYear()===new Date().getFullYear()?'':' '+d.getFullYear()}`};
const setTxt=(i,[w,r])=>{const k=kind(i);return(k==='t'&&w?BANDS[w]+', ':w&&k!=='s'?kg(w)+' × ':'')+r+(k==='s'?' sek.':k==='t'&&w||!w?' endurt.':'')};
const setsTxt=(i,st)=>{const same=st.every(s=>s[0]===st[0][0]),k=kind(i),w=st[0][0];return same&&k!=='s'?(w?(k==='t'?BANDS[w]+' teygja':kg(w))+': ':'')+st.map(s=>s[1]).join(', ')+' endurt.':st.map(s=>setTxt(i,s)).join(' · ')};
const rx=e=>`${e.s} x ${e.lo===e.hi?e.lo:e.lo+'–'+e.hi}${EX[e.i].u?' sek.':''}`;

// ---- Teikningar ----
const RAD=Math.PI/180,pt=(p,a,r)=>[p[0]+r*Math.cos(a*RAD),p[1]-r*Math.sin(a*RAD)];
// Tveir liðir frá p. Tvær tölur eru horn, þrjár eru endapunktur og átt liðarins (l, r, u, d).
function limb(p,v,r){if(v.length===2){const k=pt(p,v[0],r);return[p,k,pt(k,v[1],r)]}
 let[x,y,w]=v,dx=x-p[0],dy=y-p[1],d=Math.hypot(dx,dy)||.01;const mx=2*r-.01;if(d>mx){x=p[0]+dx*mx/d;y=p[1]+dy*mx/d;dx=x-p[0];dy=y-p[1];d=mx}
 const h=Math.sqrt(Math.max(0,r*r-d*d/4)),a=[(p[0]+x)/2-dy/d*h,(p[1]+y)/2+dx/d*h],b=[(p[0]+x)/2+dy/d*h,(p[1]+y)/2-dx/d*h],s={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]}[w];
 return[p,a[0]*s[0]+a[1]*s[1]>=b[0]*s[0]+b[1]*s[1]?a:b,[x,y]]}
const mix=(a,b,u)=>typeof a==='number'?a+(b-a)*u:Array.isArray(a)?a.map((v,i)=>mix(v,b[i],u)):a;
const n1=v=>Math.round(v*10)/10,line=(p,w,c)=>`<polyline points="${p.map(q=>n1(q[0])+','+n1(q[1])).join(' ')}" stroke="var(--${c})" stroke-width="${w}"/>`;
// Bjöllur og teygjur hafa sinn lit svo búnaðurinn sjáist strax
function bell([x,y],d,ang){const o='stroke="var(--p)" stroke-width="2"';if(d==='o')return`<circle cx="${n1(x)}" cy="${n1(y)}" r="8.5" fill="#ffd257" ${o}/><circle cx="${n1(x)}" cy="${n1(y)}" r="2.5" fill="var(--p)"/>`;
 const r=d==='v'?90:d==='p'?ang+90:0;return`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(-r)})"><path d="M-9 0H9" stroke="#ffd257" stroke-width="4"/><rect x="-15" y="-7" width="7" height="14" rx="2" fill="#ffd257" ${o}/><rect x="8" y="-7" width="7" height="14" rx="2" fill="#ffd257" ${o}/></g>`}
function body(id,u){const M=EX[id].m,E=M.e,S=M.s||E,q={};for(const k of Object.keys(E))q[k]=mix(S[k]??E[k],E[k],u);
 const T=M.tl||40,off=(p,r)=>M.w?pt(p,q.t-90,r):p,sh=pt(q.h,q.t,T),hd=pt(sh,q.t+(q.n||0),M.hl||21);
 const a=limb(off(sh,10),q.a,23),A=q.A&&limb(off(sh,-10),q.A,23),l=limb(off(q.h,6),q.l,33),L=q.L&&limb(off(q.h,-6),q.L,33);
 const R={a:a[2],A:A&&A[2],l:l[2],L:L&&L[2],k:l[1],K:L&&L[1],B:pt(pt(sh,q.t+180,9),q.t+90,13)},far=M.w?'n':'f';
 const ang=v=>Math.atan2(-(v[2][1]-v[1][1]),v[2][0]-v[1][0])/RAD;let o='';
 if(M.c){const[x,side,y=121]=M.c;o+=`<g fill="var(--f)" opacity=".75"><rect x="${x}" y="${y}" width="36" height="7" rx="3"/><rect x="${x+2}" y="${y+5}" width="5" height="${152-y}" rx="2"/><rect x="${x+29}" y="${y+5}" width="5" height="${152-y}" rx="2"/>${side==='l'?`<rect x="${x}" y="${y-46}" width="5" height="50" rx="2"/>`:''}</g>`}
 const band=(M.g||[]).map(g=>line(g.map(k=>R[k]),4,'g')).join('');
 if(A)o+=line(A,9,far);if(L)o+=line(L,M.w?12:13,far);
 if(A&&M.d&&!M.d1)o+=bell(A[2],M.d,ang(A));
 o+=line([sh,q.h],M.w?25:21,'n');
 if(M.ft)o+=line([l[2],[l[2][0]+10,153]],7,'n');
 o+=line(l,M.w?12:13,'n')+`<circle cx="${n1(hd[0])}" cy="${n1(hd[1])}" r="13" fill="var(--n)" stroke="var(--p)" stroke-width="3"/>`;
 o+=band;
 o+=line(a,14,'p')+line(a,9,M.w||A?'n':'f');
 if(M.d)o+=bell(a[2],M.d,ang(a));
 return o}
const fig=(id,label,u)=>{const M=EX[id].m;return`<svg viewBox="0 -14 220 180" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'} fill="none" stroke-linecap="round" stroke-linejoin="round">${M.top?'<rect x="8" y="12" width="204" height="126" rx="10" fill="var(--f)" opacity=".28"/>':'<path d="M8 157H212" stroke="var(--f)" stroke-width="5" opacity=".6"/>'}<g class="bd">${body(id,u??(M.card==='s'?0:1))}</g></svg>`};
// Á æfingasíðu hreyfist teikningin milli upphafs- og lokastöðu, nema beðið sé um minni hreyfingu
let raf=0;const still=matchMedia('(prefers-reduced-motion:reduce)');
function animate(id,el){cancelAnimationFrame(raf);const g=el&&el.querySelector('.bd');if(!g||!EX[id].m.s||still.matches)return;const t0=performance.now();
 const f=t=>{if(!g.isConnected)return;const c=((t-t0)%4000)/4000,u=c<.38?c/.38:c<.5?1:c<.88?1-(c-.5)/.38:0;g.innerHTML=body(id,u*u*(3-2*u));raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}

// ---- Spjöld ----
const tone=id=>UPPER.includes(EX[id].o[0])?'y':'a',ctone=c=>/Neðri|Kviður/.test(c.f)?'a':'y';
const lv=n=>`<span class="lv"><i aria-hidden="true">${[1,2,3].map(i=>`<u${i<=n?' class="on"':''}></u>`).join('')}</i>${LV[n]}</span>`;
const card=id=>`<a class="c" href="#aefing-${id}"><span class="pic ${tone(id)}">${fig(id)}</span><h3>${EX[id].is}</h3><p class="soft sm">${eq(EX[id].b)}</p>${lv(EX[id].n)}</a>`;
const tcard=c=>`<a class="c" href="#timi-${c.id}"><span class="strip ${ctone(c)}">${[0,Math.floor(c.st.length/2),c.st.length-1].map(i=>fig(c.st[i])).join('')}</span><h3>${c.is}</h3><p class="soft sm">${c.f}, ${c.min} mín, ${eq(c.b).toLowerCase()}</p>${lv(c.n)}</a>`;

// ---- Leitarreitur með fellilista ----
const f={b:'',n:0,o:'',q:''};
const box=(id,ph,v,lbl='Leita að æfingu')=>`<div class="combo"><input id="${id}" type="search" role="combobox" aria-label="${lbl}" aria-expanded="false" aria-controls="${id}-l" aria-autocomplete="list" placeholder="${ph}" autocomplete="off" value="${esc(v)}"><div id="${id}-l" class="hl" role="listbox" aria-label="${lbl}" hidden></div></div>`;
const OPT=[...ids.map(i=>{const p=EX[i];return{g:'Æfingar',h:'aefing-'+i,i,k:tone(i),is:p.is,sub:p.en,n:p.n,t:norm(p.is+' '+p.en),s:norm([p.is,p.en,...p.o,eq(p.b),p.mv].join(' '))}}).sort((a,b)=>a.is.localeCompare(b.is,'is')),
 ...CLASSES.map(c=>({g:'Æfingatímar',h:'timi-'+c.id,i:c.st[0],k:ctone(c),is:c.is,sub:c.f+', '+c.min+' mín',n:c.n,c,t:norm(c.is+' '+c.en),s:norm([c.is,c.en,c.f,c.ch,eq(c.b)].join(' '))}))];
// Orð sem byrja á leitarorðinu koma á undan öðrum, og heiti á undan vöðvum og búnaði.
const hits=v=>{const q=norm(v.trim());if(!q)return OPT;const rank=o=>{const t=norm(o.is);return t.startsWith(q)?0:t.includes(' '+q)?1:o.t.includes(q)?2:3};return OPT.filter(o=>o.s.includes(q)).map(o=>[rank(o),o]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])};
// ok: sía sem valmöguleikar þurfa að standast. typed: keyrt þegar textinn breytist. take: velur æfingu í stað þess að opna hana.
// first: æfingar sem eiga að koma efst áður en skrifað er.
function combo(q,{ok=()=>true,typed,take,first}={}){const l=$(q.id+'-l');let act=-1;
 const els=()=>[...l.querySelectorAll('[role=option]')];
 const open=on=>{l.hidden=!on;q.setAttribute('aria-expanded',on);if(!on)mark(-1)};
 const mark=i=>{act=i;els().forEach((e,j)=>e.setAttribute('aria-selected',j===i));const e=els()[i];if(e){q.setAttribute('aria-activedescendant',e.id);e.scrollIntoView({block:'nearest'})}else q.removeAttribute('aria-activedescendant')};
 const draw=()=>{let r=hits(q.value).filter(ok);if(take)r=r.filter(o=>!o.c);let n=0;const near=first&&!q.value.trim()?r.filter(o=>first(o.i)):[];
  const gr=[['Svipaðar æfingar',near],['Æfingar',r.filter(o=>!o.c&&!near.includes(o))],['Æfingatímar',r.filter(o=>o.c)]];
  l.innerHTML=gr.map(([g,x])=>x.length?`<div role="group" aria-label="${g}"><b aria-hidden="true">${g} (${x.length})</b>${x.map(o=>{const at=`role="option" aria-selected="false" tabindex="-1" id="${q.id}-${n++}"`,inn=`<span class="pic ${o.k}">${fig(o.i)}</span><span><strong>${o.is}</strong><span class="soft sm">${o.sub}</span></span>${lv(o.n)}`;return take?`<button type="button" ${at} data-i="${o.i}">${inn}</button>`:`<a ${at} href="#${o.h}">${inn}</a>`}).join('')}</div>`:'').join('')||'<p>Ekkert fannst. Prófaðu annað orð.</p>';l.scrollTop=0;act=-1;q.removeAttribute('aria-activedescendant');open(true)};
 const show=()=>{if(!l.hidden)return;draw();if(matchMedia('(max-width:1100px)').matches||l.getBoundingClientRect().bottom>innerHeight)q.closest('.find,.bar').scrollIntoView({block:'start'})};
 q.onfocus=q.onclick=show;q.oninput=()=>{if(typed)typed(q.value);draw()};
 l.onmousedown=e=>e.preventDefault();if(take)l.onclick=e=>{const b=e.target.closest('[data-i]');if(b)take(b.dataset.i)};
 q.onblur=()=>open(false);
 q.onkeydown=e=>{const n=els().length;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(l.hidden)draw();else if(n)mark(e.key==='ArrowDown'?(act+1)%n:(act<=0?n:act)-1)}else if(e.key==='Escape'&&!l.hidden){e.preventDefault();open(false)}else if(e.key==='Enter'&&act>=0){e.preventDefault();els()[act].click()}else if(e.key==='Enter'&&typed)open(false)}}

// ---- Forsíða, safn og tímar ----
const nextDay=p=>{const l=db.l.filter(x=>x.p===p.id).pop(),i=l?p.days.findIndex(d=>d.name===l.dn):-1;return p.days.length?(i+1)%p.days.length:0};
const banner=()=>db.cur?`<div class="note a"><p><strong>Æfing í gangi:</strong> ${esc(db.cur.dn)}</p><p style="margin-top:10px"><a class="btn go" href="#dagur">Halda áfram</a></p></div>`:'';
function home(){const p=db.p.slice().sort((a,b)=>(db.l.filter(l=>l.p===b.id).pop()?.d||b.u)-(db.l.filter(l=>l.p===a.id).pop()?.d||a.u))[0];const nd=p&&p.days.length?nextDay(p):-1;
 m.innerHTML=`<h1 class="w" style="padding-block:22px 18px">Byggðu upp styrk heima</h1>
<div class="duo"><a href="#programm"><b>Prógramm</b><span>Vikan þín, sett fyrir sett</span>${fig('axlapressa')}</a><a href="#safn-allt"><b>Æfingar</b><span>${ids.length} æfingar með myndbandi</span>${fig('bikarbeygja')}</a></div>
<div class="w">${db.cur?`<div style="padding-top:24px">${banner()}</div>`:nd>=0?`<div style="padding-top:24px"><div class="note"><p><strong>Næst á dagskrá:</strong> ${esc(p.days[nd].name)} <span class="soft">(${esc(p.name)})</span></p><p class="row" style="margin-top:10px"><button class="btn go" data-start="${p.id}|${nd}">Byrja æfingu</button><a href="#prog-${p.id}">Sjá prógrammið</a></p></div></div>`:''}
<div class="find"><label for="hq"><strong>Leita að æfingu</strong></label><form id="hf">${box('hq','Til dæmis armbeygja, squat eða teygjur','')}<button class="btn">Leita</button></form></div>
<section style="padding-top:8px"><h2>Æfingatímar</h2><div class="t">${['standandi-20','teygjutimi-30','eigin-thyngd'].map(i=>tcard(cls(i))).join('')}</div><p style="padding-top:20px"><a href="#timar">Sjá alla ${CLASSES.length} tímana</a></p></section></div>`;
 const q=$('hq');combo(q);
 $('hf').onsubmit=e=>{e.preventDefault();const r=hits(q.value);if(r.length&&r.every(o=>o.c)){location.hash=r[0].h;return}Object.assign(f,{b:'',n:0,o:'',q:q.value});location.hash='safn'}}

const seg=(name,opts)=>`<div class="seg" role="group" aria-label="${name}">${opts.map(([v,t])=>`<button type="button" data-f="${name}" data-v="${v}">${t}</button>`).join('')}</div>`;
const pass=i=>{const p=EX[i];return(!f.b||p.b.includes(f.b))&&(!f.n||p.n===f.n)&&(!f.o||p.o.includes(f.o))};
function lib(){m.innerHTML=`<div class="w"><h1 style="padding-top:26px">Æfingasafn</h1><div class="bar">${box('q','Leita að æfingu',f.q)}
${seg('Búnaður',[['','Allt'],...Object.entries(EQ)])}${seg('Stig',[[0,'Öll stig'],[1,LV[1]],[2,LV[2]],[3,LV[3]]])}
<select id="o" aria-label="Vöðvahópur"><option value="">Allir vöðvahópar</option>${GROUPS.map(a=>`<option${f.o===a?' selected':''}>${a}</option>`).join('')}</select></div><p class="soft" id="cnt" aria-live="polite"></p><div class="g" id="g" style="padding-top:14px"></div></div>`;
 const draw=()=>{const s=new Set(hits(f.q).filter(o=>!o.c).map(o=>o.i));let r=ids.filter(i=>pass(i)&&s.has(i));if(f.o)r=[...r.filter(i=>EX[i].o[0]===f.o),...r.filter(i=>EX[i].o[0]!==f.o)];
  $('g').innerHTML=r.map(card).join('');$('cnt').innerHTML=r.length?pl(r.length,'æfing','æfingar'):'Engin æfing fannst. <button class="btn" id="clr" type="button">Hreinsa síur</button>';
  const c=$('clr');if(c)c.onclick=()=>{Object.assign(f,{b:'',n:0,o:'',q:''});lib()};
  m.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f==='Stig'?+b.dataset.v===f.n:b.dataset.v===f.b))};
 combo($('q'),{ok:o=>o.c?(!f.b||o.c.b.includes(f.b))&&(!f.n||o.n===f.n)&&!f.o:pass(o.i),typed:v=>{f.q=v;draw()}});$('o').onchange=e=>{f.o=e.target.value;draw()};
 m.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{b.dataset.f==='Stig'?f.n=+b.dataset.v:f.b=b.dataset.v;draw()});draw()}

function classes(){m.innerHTML=`<div class="w"><h1 style="padding-top:26px">Æfingatímar</h1><p style="padding-top:8px">Heilir tímar á myndbandi. Opnaðu tíma til að sjá æfingarnar í honum.</p>${[['h','Með handlóðum'],['t','Með teygjum'],['ls','Með eigin þyngd eða stól']].map(([k,t])=>`<section><h2>${t}</h2><div class="t">${CLASSES.filter(c=>k.includes(c.b)).map(tcard).join('')}</div></section>`).join('')}</div>`}

let last='';
function klass(c){m.innerHTML=`<div class="w"><div class="top"><div id="sv" class="strip ${ctone(c)}" style="padding-block:28px">${[...new Set([0,1,2,3,4,5].map(i=>c.st[Math.round(i*(c.st.length-1)/5)]))].map(i=>fig(i)).join('')}</div>
<div class="info"><h1>${c.is}</h1><p>${c.f}, ${c.min} mínútur. ${lv(c.n)}</p><p>${c.um}</p><p><strong>Búnaður:</strong> ${eq(c.b)}</p>${vid(c.yt,'Horfa á tímann')}<p class="soft sm">${esc(c.ch)}: ${esc(c.en)}. Á ensku.</p></div></div>
<section><h2>Æfingarnar í tímanum</h2><ol class="st">${c.st.map(i=>`<li><a class="${last==='t'+c.id+i?'last':''}" href="#aefing-${i}--t-${c.id}"><span class="pic ${tone(i)}">${fig(i)}</span><span><strong>${EX[i].is}</strong><span class="soft sm">${EX[i].en}</span></span></a></li>`).join('')}</ol>
<p style="padding-top:18px"><strong>Líka í tímanum:</strong> ${c.fl}.</p><p class="soft sm" style="padding-top:6px">Sumar æfingar eru í aðeins annarri útgáfu en í safninu. <a href="${c.src}" target="_blank" rel="noopener">Listi kennarans</a></p></section></div>`}

// ---- Æfingasíða ----
// Samhengi: t = tími, p = vistað prógramm, n = óvistuð tillaga, d = æfing í gangi. Ræður tenglinum til baka.
function ctx(s){if(!s)return null;const k=s[0],v=s.slice(2);let x;
 if(k==='t'&&(x=cls(v)))return{back:'timi-'+v,t:'Til baka í tímann: '+x.is,st:x.st,tag:'t'+v,nav:'timar'};
 if(k==='p'){const[a,b]=v.split('-'),p=prog(a),d=p&&p.days[b];if(d)return{back:'prog-'+a,t:'Til baka í prógrammið: '+p.name,st:d.ex.map(e=>e.i),tag:'p'+v,nav:'programm'}}
 if(k==='n'&&gen.days&&gen.days[v])return{back:'nytt',t:'Til baka í tillöguna',st:gen.days[v].ex.map(e=>e.i),tag:'n'+v,nav:'programm'};
 if(k==='d'&&db.cur)return{back:'dagur',t:'Til baka í æfinguna',st:db.cur.ex.map(e=>e.i),tag:'d',nav:'programm'};
 return null}
const links=(s,sfx)=>s.replace(/\{([^|}]+)\|([^}]+)\}/g,(_,i,t)=>`<a href="#aefing-${i}">${t}</a>`);
function exercise(id,raw){const p=EX[id],c0=ctx(raw),c=c0&&c0.st.includes(id)?c0:null,i=c?c.st.indexOf(id):-1,uses=CLASSES.filter(x=>x.st.includes(id)),V=VIDEO[id],hist=db.l.filter(l=>l.ex.some(e=>e.i===id&&e.st.length)).slice(-5).reverse();
 const pn=(j,t)=>c&&c.st[j]?`<a class="btn" href="#aefing-${c.st[j]}--${raw}">${t}: ${EX[c.st[j]].is}</a>`:'<span></span>';if(c)last=c.tag+id;
 m.innerHTML=`${c?`<div class="back"><div class="w"><a href="#${c.back}">← ${esc(c.t)}</a><span class="x">${i+1} af ${c.st.length}</span></div></div>`:`<div class="w" style="padding-top:12px"><a href="#safn">← Æfingasafn</a></div>`}
<div class="w"><div class="top"><div id="sv" class="pic ${tone(id)}">${fig(id,'Teikning af æfingunni '+p.is)}</div><div class="info"><h1>${p.is}</h1><p class="soft">${p.en}</p><p>${p.o.join(', ')}. ${lv(p.n)}</p><p><strong>Búnaður:</strong> ${eq(p.b)}</p><p><strong>Vöðvar:</strong> ${p.mv}</p>${vid(V[0],'Horfa á kennslumyndband')}<p class="soft sm">${esc(V[1])}, ${V[2]} mín, á ensku.${V[3]?' '+V[3]:''}</p></div></div>
<section class="two"><div><h2 style="margin-bottom:10px">Skref fyrir skref</h2><ol class="s">${p.s.split('|').map(s=>`<li>${s}</li>`).join('')}</ol><p style="padding-top:16px"><strong>Magn:</strong> ${rx(item(id))}${p.hl?(p.u?' á hvora hlið':' á hvorri hlið'):''} með ${p.rx[2]} sek. hvíld.</p></div><dl><dt>Algeng mistök</dt><dd>${p.x.split('|').join('<br>')}</dd><dt>Varúð</dt><dd>${links(p.v)}</dd><dt>Léttari útgáfa</dt><dd>${links(p.e)}</dd><dt>Erfiðari útgáfa</dt><dd>${links(p.h)}</dd></dl></section>
${c?`<div class="pn">${pn(i-1,'Fyrri')}${pn(i+1,'Næsta')}</div>`:''}
${hist.length?`<section><h2>Síðustu skipti</h2><ul class="log">${hist.map(l=>`<li><a href="#saga-${l.id}"><strong>${date(l.d)}</strong><span>${setsTxt(id,l.ex.find(e=>e.i===id&&e.st.length).st)}</span></a></li>`).join('')}</ul></section>`:''}
<section><h2>Æfingatímar með þessari æfingu</h2>${uses.length?`<div class="t">${uses.map(tcard).join('')}</div>`:'<p>Æfingin er ekki skráð í neinum tíma enn.</p>'}</section></div>`;
 animate(id,$('sv'))}

// ---- Prógrömm ----
const gen={d:3,n:1,b:['h','t','s'],min:45,seed:1,days:null};
const plRow=(e,tag,href,ed='')=>`<li${last===tag+e.i?' class="last"':''}><a class="e" href="#aefing-${e.i}--${href}"><span class="pic ${tone(e.i)}">${fig(e.i)}</span><span><strong>${EX[e.i].is}</strong><span class="soft sm">${EX[e.i].o[0]}${EX[e.i].hl?', hvor hlið':''}</span></span><span class="rx">${rx(e)}<span class="soft sm">${e.r} sek. hvíld</span></span></a>${ed}</li>`;
const balance=days=>`<section><h2>${days.length===1?'Álag í hverri æfingu':'Álag á viku'}</h2><dl class="bal">${load(days).map(l=>`<div><dt>${l.g}</dt><dd>${l.d?`${days.length===1?'':pl(l.d,'dagur','dagar')+', '}${String(l.s).replace('.',',')} sett`:'Ekkert álag'}</dd></div>`).join('')}</dl><p class="soft sm" style="padding-top:10px">Hjálparvöðvar telja sem hálft sett.</p></section>`;
function programs(){m.innerHTML=`<div class="w"><h1 style="padding-top:26px">Prógramm</h1>${saveOk?'':'<div class="note a" style="margin-top:16px"><p>Vafrinn leyfir ekki vistun. Gögnin týnast þegar þú lokar síðunni.</p></div>'}
<div style="padding-top:18px">${banner()}</div>
${db.p.length?`<div class="mine" style="padding-top:18px">${db.p.map(p=>{const n=nextDay(p);return`<div class="it"><h2><a href="#prog-${p.id}" style="color:inherit">${esc(p.name)}</a></h2><p class="soft">${p.days.length===1?'Ein æfing, eins oft og þú vilt':pl(p.days.length,'dagur','dagar')+' í viku'}</p>${p.days.length?`<p>Næst: <strong>${esc(p.days[n].name)}</strong></p>`:''}<p class="row">${p.days.length&&!db.cur?`<button class="btn go" data-start="${p.id}|${n}">Byrja æfingu</button>`:''}<a class="btn o" href="#prog-${p.id}">Opna</a></p></div>`}).join('')}</div>`:'<p>Veldu daga, stig, búnað og tíma og fáðu tillögu að viku sem þú getur breytt að vild.</p>'}
<p style="padding-top:20px"><a class="btn${db.p.length?'':' go'}" href="#nytt">Búa til nýtt prógramm</a></p>
${db.l.length?`<section><h2>Æfingadagbók</h2><ul class="log">${db.l.slice(-30).reverse().map(l=>`<li><a href="#saga-${l.id}"><strong>${esc(l.dn)}</strong><span class="soft">${DAYS[new Date(l.d).getDay()].replace(/dag$/,'dagur')} ${date(l.d)}</span></a></li>`).join('')}</ul></section>`:''}
<section><h2>Færa gögn milli tækja</h2><p>Prógrömmin og skráningarnar eru aðeins geymd í þessum vafra. Flyttu þau út í skrá og lestu hana inn í hinu tækinu. Það sem fyrir er þar helst inni.</p><p class="row" style="padding-top:14px"><button class="btn" id="out">Flytja út</button><button class="btn o" id="in">Flytja inn</button><input type="file" id="file" accept=".json,application/json" hidden></p><p id="io" role="status" style="padding-top:10px"></p></section></div>`;
 $('out').onclick=exportData;$('in').onclick=()=>$('file').click();$('file').onchange=importData}
async function exportData(){const n=new Date(),name=`styrkur-${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}.json`,txt=JSON.stringify({app:'styrkur',v:1,...db,cur:null},null,1);
 const file=new File([txt],name,{type:'application/json'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);$('io').textContent=`Skráin ${name} er komin í niðurhal.`}
async function importData(e){const fl=e.target.files[0];if(!fl)return;let x;try{x=JSON.parse(await fl.text());if(x.app!=='styrkur')throw 0}catch{$('io').textContent='Þetta er ekki skrá úr Styrktarsafninu. Veldu skrá sem þú fluttir út héðan.';e.target.value='';return}
 const o=clean(x);let np=0,nl=0;
 for(const[k,t]of Object.entries(o.del))db.del[k]=Math.max(db.del[k]||0,t);
 for(const p of o.p){const c=prog(p.id);if((db.del[p.id]||0)>=p.u)continue;if(!c){db.p.push(p);np++}else if(p.u>c.u){Object.assign(c,p);np++}}
 for(const l of o.l)if(!db.del[l.id]&&!db.l.some(y=>y.id===l.id)){db.l.push(l);nl++}
 db.p=db.p.filter(p=>!(db.del[p.id]>=p.u));db.l=db.l.filter(l=>!db.del[l.id]).sort((a,b)=>a.d-b.d);save();programs();$('io').textContent=np||nl?`Búið að lesa inn: ${pl(np,'prógramm','prógrömm')} og ${pl(nl,'æfingadagur','æfingadagar')}.`:'Allt í skránni var þegar til hér.';$('io').scrollIntoView({block:'center'})}

// Prentútgáfa: ein tafla á dag með auðum reitum til að skrifa þyngd og endurtekningar í hvert sett
const sheet=(name,days)=>`<div class="pr"><h1>${esc(name)}</h1>${days.filter(d=>d.ex.length).map(d=>{const n=Math.min(6,Math.max(...d.ex.map(e=>e.s)));return`<section><h2>${esc(d.name)}<small>${d.dow?dowName(d.dow)+', ':''}um ${dayMin(d)} mín</small><small class="dt">Dagsetning:</small></h2><p class="vh">${dayGroups(d)}</p><table><thead><tr><th colspan="2">Æfing</th><th>Magn</th><th>Hvíld</th>${Array.from({length:n},(_,k)=>`<th class="ps">Sett ${k+1}</th>`).join('')}</tr></thead><tbody>${d.ex.map(e=>`<tr><td class="fg ${tone(e.i)}">${fig(e.i)}</td><td><strong>${EX[e.i].is}</strong>${EX[e.i].hl?'<br>hvor hlið':''}</td><td>${rx(e)}</td><td>${e.r} sek.</td>${Array.from({length:n},(_,k)=>`<td class="ps${k<e.s?'':' px'}"></td>`).join('')}</tr>`).join('')}</tbody></table></section>`}).join('')}<p>Skrifaðu þyngd eða teygju og endurtekningar í reitina. styrkur.kerfi.pro</p></div>`;
const onPrint=()=>m.querySelectorAll('[data-print]').forEach(b=>b.onclick=()=>print());
const genName=d=>d.d===1?`Allur líkaminn, ${LV[d.n].toLowerCase()}`:`${d.d} dagar, ${LV[d.n].toLowerCase()}`;
function generator(){if(!gen.days)gen.days=build(gen);const d=gen;
 const grp=(t,k,o)=>`<fieldset class="f"><legend>${t}</legend><div class="seg">${o.map(([v,l])=>`<button type="button" data-g="${k}" data-v="${v}" aria-pressed="${k==='b'?d.b.includes(v):d[k]===v}">${l}</button>`).join('')}</div></fieldset>`;
 m.innerHTML=`<div class="w np" style="padding-top:12px"><a href="#programm">← Prógramm</a><h1 style="padding-top:8px">Nýtt prógramm</h1><div class="gen">${grp('Æfingadagar á viku','d',[1,2,3,4,5,6].map(x=>[x,x]))}${grp('Stig','n',[1,2,3].map(x=>[x,LV[x]]))}${grp('Búnaður sem þú átt','b',[['h','Handlóð'],['t','Teygjur'],['s','Stóll']])}${grp('Lengd æfingar','min',[20,30,45,60].map(x=>[x,x+' mín']))}</div>
${!d.b.includes('h')&&!d.b.includes('t')?`<div class="note a" style="margin-top:20px"><p>Án lóða og teygja fá bak og tvíhöfði lítið álag.${d.d>4||d.d===3?' Togdagar verða stuttir og því henta 1, 2 eða 4 dagar betur.':''}</p></div>`:''}
<p style="padding-top:20px">${d.d===1?'Ein æfing fyrir allan líkamann. Endurtaktu hana eins oft og þú vilt, en hvíldu helst einn dag á milli.':d.d<4?'Vöðvahóparnir skiptast á dagana og hver þeirra fær álag um einu sinni í viku.':'Vöðvahóparnir skiptast á dagana og hver þeirra fær álag um tvisvar í viku.'}</p>
<p class="row" style="padding-top:20px"><button class="btn go" id="sv1">Vista prógramm</button><button class="btn o" id="re">Fá aðra tillögu</button><button class="btn o" data-print>Prenta</button></p>
<p class="soft sm" style="padding-top:8px">Þú getur skipt út æfingum og breytt öllu eftir að þú vistar.</p>
${d.days.map((x,j)=>`<div class="day"><header><h2>${x.name}</h2><span class="soft">${dowName(x.dow)}, um ${dayMin(x)} mín</span><p class="vh">${dayGroups(x)}</p></header><ul class="pl">${x.ex.map(e=>plRow(e,'n'+j,'n-'+j)).join('')}</ul></div>`).join('')}
${balance(d.days)}</div>${sheet(genName(d),d.days)}`;onPrint();
 m.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const k=b.dataset.g,v=b.dataset.v;if(k==='b')d.b=d.b.includes(v)?d.b.filter(x=>x!==v):[...d.b,v];else d[k]=+v;d.days=build(d);const y=scrollY;generator();scrollTo(0,y);m.querySelector(`[data-g="${k}"][data-v="${v}"]`).focus({preventScroll:true})});
 $('re').onclick=()=>{d.seed++;d.days=build(d);const y=scrollY;generator();scrollTo(0,y);$('re').focus({preventScroll:true})};
 $('sv1').onclick=()=>{const base=genName(d);let n=base,k=2;while(db.p.some(p=>p.name===n))n=base+' '+k++;const p={id:uid(),name:n,u:Date.now(),days:structuredClone(d.days)};db.p.push(p);save();d.seed++;d.days=null;location.hash='prog-'+p.id}}
const dowName=d=>({Mán:'mánudagur',Þri:'þriðjudagur',Mið:'miðvikudagur',Fim:'fimmtudagur',Fös:'föstudagur',Lau:'laugardagur',Sun:'sunnudagur'}[d]||'hvenær sem er');

let edit=null,undo=null,swap=null;
function program(p){const E=edit===p.id,touch=()=>{p.u=Date.now();save()},re=()=>{const y=scrollY;program(p);scrollTo(0,y)};
 m.innerHTML=`<div class="w np" style="padding-top:12px"><a href="#programm">← Prógramm</a>${E?`<div style="padding-top:12px"><label for="pn"><strong>Heiti</strong></label><br><input id="pn" value="${esc(p.name)}" maxlength="60" style="width:min(100%,420px);font-weight:700"></div>`:`<h1 style="padding-top:8px">${esc(p.name)}</h1>`}
<p class="row" style="padding-top:16px"><button class="btn${E?' go':''}" id="ed">${E?'Lokið við breytingar':'Breyta'}</button>${E?`<button class="btn o" id="addd"${p.days.length>6?' disabled':''}>Bæta við degi</button><button class="btn o" id="dup">Afrita prógramm</button><button class="btn o" id="rm">Eyða prógrammi</button>`:p.days.some(d=>d.ex.length)?'<button class="btn o" data-print>Prenta</button>':''}</p>
<div role="status">${undo&&undo.id===p.id?`<p class="note" style="margin-top:14px">${undo.t} <button class="btn o" id="un" style="margin-left:8px;border-color:currentColor">Afturkalla</button></p>`:''}</div>
${p.days.map((d,j)=>`<div class="day"><header>${E?`<input data-dn="${j}" value="${esc(d.name)}" maxlength="40" aria-label="Heiti dags" style="font-weight:700;flex:1 1 200px;max-width:320px"><select data-dow="${j}" aria-label="Vikudagur">${['','Mán','Þri','Mið','Fim','Fös','Lau','Sun'].map(x=>`<option value="${x}"${x===d.dow?' selected':''}>${dowName(x)}</option>`).join('')}</select><button class="btn o" data-rd="${j}">Eyða degi</button>`:`<h2>${esc(d.name)}</h2><span class="soft">${dowName(d.dow)}, um ${dayMin(d)} mín</span>${d.ex.length?`<button class="btn go" data-start="${p.id}|${j}">Byrja æfingu</button>`:''}`}${d.ex.length?`<p class="vh">${dayGroups(d)}</p>`:''}</header>
<ul class="pl">${d.ex.map((e,k)=>plRow(e,'p'+p.id+'-'+j,`p-${p.id}-${j}`,E?`<div class="ed"><button class="btn o" data-mv="${j},${k},-1" aria-label="Færa ${EX[e.i].is} upp"${k?'':' disabled'}>↑</button><button class="btn o" data-mv="${j},${k},1" aria-label="Færa ${EX[e.i].is} niður"${k<d.ex.length-1?'':' disabled'}>↓</button><button class="btn o" data-sw="${j},${k}">Skipta út</button><button class="btn o" data-rx="${j},${k}">Fjarlægja</button>${[['s','Sett',10],['lo','Frá',600],['hi','Til',600],['r','Hvíld (sek.)',600]].map(([q,t,mx])=>`<label>${t}<input type="number" inputmode="numeric" min="${q==='r'?0:1}" max="${mx}" value="${e[q]}" data-nu="${j},${k},${q}"></label>`).join('')}</div>${swap===j+','+k?`<div class="bar">${box('swq','Veldu æfingu í staðinn','','Veldu æfingu í staðinn')}<button class="btn o" id="swx">Hætta við</button></div>`:''}`:'')).join('')}</ul>${E?`<div class="bar">${box('add'+j,'Bæta við æfingu','','Bæta við æfingu')}</div>`:d.ex.length?'':'<p class="soft">Engin æfing á þessum degi. Ýttu á Breyta til að bæta við.</p>'}</div>`).join('')}
${balance(p.days)}</div>${sheet(p.name,p.days)}`;onPrint();
 const keep=t=>{undo={id:p.id,t,days:JSON.stringify(p.days)}};
 $('ed').onclick=()=>{edit=E?null:p.id;undo=swap=null;re()};const un=$('un');if(un)un.onclick=()=>{p.days=JSON.parse(undo.days);undo=null;touch();re()};
 if(!E)return;const jk=s=>s.split(',').map(Number),on=(s,ev,fn)=>m.querySelectorAll(s).forEach(x=>x[ev]=()=>fn(x));
 $('pn').onchange=e=>{p.name=e.target.value.trim()||p.name;touch()};
 $('dup').onclick=()=>{const c=structuredClone(p);c.id=uid();c.name=(p.name+' (afrit)').slice(0,80);c.u=Date.now();db.p.push(c);save();edit=c.id;location.hash='prog-'+c.id};
 $('addd').onclick=()=>{p.days.push({name:'Dagur '+(p.days.length+1),dow:'',ex:[]});touch();re()};
 twice($('rm'),'Eyða alveg?',()=>{db.p=db.p.filter(x=>x!==p);db.del[p.id]=Date.now();save();edit=null;location.hash='programm'});
 on('[data-dn]','onchange',x=>{p.days[x.dataset.dn].name=x.value.trim()||'Dagur';touch()});on('[data-dow]','onchange',x=>{p.days[x.dataset.dow].dow=x.value;touch()});
 on('[data-rd]','onclick',x=>{const j=+x.dataset.rd;keep(esc(p.days[j].name)+' var eytt.');p.days.splice(j,1);touch();re()});
 on('[data-mv]','onclick',x=>{const[j,k,v]=jk(x.dataset.mv),a=p.days[j].ex;[a[k],a[k+v]]=[a[k+v],a[k]];touch();re();const b=m.querySelector(`[data-mv="${j},${k+v},${v}"]`);if(b&&!b.disabled)b.focus({preventScroll:true})});
 on('[data-rx]','onclick',x=>{const[j,k]=jk(x.dataset.rx);keep(EX[p.days[j].ex[k].i].is+' var fjarlægð.');p.days[j].ex.splice(k,1);touch();re()});
 on('[data-nu]','onchange',x=>{const[j,k]=jk(x.dataset.nu),q=x.dataset.nu.split(',')[2],e=p.days[j].ex[k];e[q]=int(x.value,+x.min,+x.max,e[q]);if(q==='lo'&&e.lo>e.hi)e.hi=e.lo;if(q==='hi'&&e.hi<e.lo)e.lo=e.hi;touch();re()});
 on('[data-sw]','onclick',x=>{swap=x.dataset.sw;re();$('swq').focus()});
 if(swap){const[j,k]=jk(swap),e=p.days[j].ex[k];$('swx').onclick=()=>{swap=null;re()};const have=p.days[j].ex.map(y=>y.i);
  combo($('swq'),{ok:o=>!have.includes(o.i),first:i=>EX[i].r===EX[e.i].r||EX[i].o[0]===EX[e.i].o[0],take:i=>{keep(`${EX[e.i].is} fór út og ${EX[i].is} kom inn.`);const nw=item(i,e.s);p.days[j].ex[k]=nw;swap=null;touch();re()}})}
 p.days.forEach((d,j)=>combo($('add'+j),{ok:o=>!d.ex.some(y=>y.i===o.i),take:i=>{keep(EX[i].is+' var bætt við.');d.ex.push(item(i));touch();re()}}))}
// Hnappur sem þarf að ýta tvisvar á áður en einhverju er eytt
function twice(b,t,fn){const o=b.textContent;let k=0;b.onclick=()=>{if(k)return fn();k=1;b.textContent=t;b.classList.add('go');b.classList.remove('o');setTimeout(()=>{if(b.isConnected){k=0;b.textContent=o;b.classList.remove('go');b.classList.add('o')}},5000)}}

// ---- Æfingadagur ----
document.addEventListener('click',e=>{const b=e.target.closest('[data-start]');if(!b)return;const[a,j]=b.dataset.start.split('|');if(db.cur&&(db.cur.p!==a||db.cur.di!==+j)&&db.cur.ex.some(x=>x.st.some(s=>s.ok))){location.hash='byrja-'+a+'-'+j;return}begin(a,+j)});
function begin(a,j){const p=prog(a),d=p&&p.days[j];if(!d||!d.ex.length)return;if(!db.cur||db.cur.p!==a||db.cur.di!==j||!db.cur.ex.some(x=>x.st.some(s=>s.ok)))
 db.cur={id:uid(),d:Date.now(),p:a,di:j,pn:p.name,dn:d.name,at:0,ex:d.ex.map(e=>{const L=lastOf(e.i),k=kind(e.i);return{...e,st:Array.from({length:e.s},(_,n)=>{const q=L&&L.st[Math.min(n,L.st.length-1)];return{w:q?q[0]:k==='t'?2:0,r:q?q[1]:k==='s'?e.lo:e.lo,ok:false}})}})};
 save();stopClock();location.hash='dagur';if(location.hash==='#dagur')route()}
function conflict(a,j){m.innerHTML=`<div class="w" style="padding-top:26px"><h1>Þú ert í miðri æfingu</h1><p style="padding-block:12px 18px">${esc(db.cur.dn)} er enn í gangi. Viltu klára hana fyrst?</p><p class="row"><a class="btn go" href="#dagur">Halda áfram</a><button class="btn o" id="sf">Vista hana og byrja á nýrri</button></p></div>`;$('sf').onclick=()=>{finish();begin(a,+j)}}

let ac=null,clock=null,tick=0,wake=null,curSet=null;
const beep=(n=3)=>{try{if(ac)for(let i=0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.28;o.frequency.value=i===n-1?1040:780;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.4,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.24)}}catch{}try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch{}};
const unlock=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}};
const awake=async()=>{try{if('wakeLock'in navigator&&!wake&&document.visibilityState==='visible'&&location.hash==='#dagur'){wake=await navigator.wakeLock.request('screen');wake.onrelease=()=>{wake=null}}}catch{}};
document.addEventListener('visibilitychange',()=>{awake();paint()});
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
// Klukkan miðar við raunverulegan tíma svo hún haldi réttum takti þótt skjárinn læsist
function startClock(sec,label,done,hold){clearInterval(tick);clock={end:Date.now()+sec*1000,tot:sec,label,done,hold,over:false};tick=setInterval(paint,250);paint()}
function stopClock(){clearInterval(tick);clock=null;paint()}
function paint(){const c=$('clk');if(clock&&!clock.over&&Date.now()>=clock.end){clock.over=true;const d=clock.done;beep();if(d){d();return}}
 if(!c)return;c.hidden=!clock;const tr=$('track');if(!clock){tr.style.width='0';return}
 const left=Math.max(0,Math.ceil((clock.end-Date.now())/1000));$('clt').textContent=mmss(left);$('cll').textContent=clock.over?'Hvíldin er búin':clock.label;$('cl15').hidden=clock.hold||clock.over;$('clx').textContent=clock.over?'Loka':clock.hold?'Stoppa':'Sleppa';tr.style.width=Math.min(100,100*(1-(clock.end-Date.now())/1000/clock.tot))+'%'}
const undone=e=>e.st.findIndex(s=>!s.ok);
function train(){const c=db.cur;if(!c){location.replace('#programm');return}document.body.classList.add('train');awake();
 const e=c.ex[c.at],p=EX[e.i],k=kind(e.i),L=lastOf(e.i,c.id),ad=advice(e,L&&L.st),cs=curSet??undone(e),sfx=`d-x`,left=c.ex.some(x=>undone(x)>=0);
 const wLab=k==='h'?'kg':'kg aukalega';
 m.innerHTML=`<div class="go2"><p class="row" style="justify-content:space-between"><strong>${esc(c.dn)}</strong><span class="soft">Æfing ${c.at+1} af ${c.ex.length}</span></p>
<div class="dots" role="group" aria-label="Æfingar dagsins">${c.ex.map((x,i)=>`<button data-at="${i}"${undone(x)<0?' class="ok"':''}${i===c.at?' aria-current="step"':''} aria-label="${EX[x.i].is}${undone(x)<0?', lokið':''}">${undone(x)<0?'✓':i+1}</button>`).join('')}</div>
<div class="now"><a class="pic ${tone(e.i)}" href="#aefing-${e.i}--${sfx}" id="tv" tabindex="-1" aria-hidden="true" style="display:block">${fig(e.i)}</a><div><h1>${p.is}</h1><p style="font-size:20px;padding-top:4px"><strong>${rx(e)}</strong>${p.hl?' <span class="soft">hvor hlið</span>':''}</p><a href="#aefing-${e.i}--${sfx}">Leiðbeiningar og myndband</a></div></div>
<div class="note${ad&&ad.up?' a':''}" style="margin-top:12px">${L?`<p><strong>Síðast, ${date(L.d)}:</strong> ${setsTxt(e.i,L.st)}</p><p>${ad.t}</p>${ad.up&&ad.w?`<p><button class="btn" id="use">Nota ${k==='t'?BANDS[ad.w].toLowerCase()+' teygju':kg(ad.w)}</button></p>`:''}${ad.go?`<p><a href="#aefing-${ad.go}">Skoða: ${EX[ad.go].is}</a></p>`:''}`:`<p>Fyrsta skiptið. ${k==='h'?'Veldu þyngd sem þú ræður við með góðri tækni og átt eina til tvær endurtekningar eftir í lokin.':k==='t'?'Veldu teygju sem þú ræður við með góðri tækni.':'Hættu þegar tæknin byrjar að gefa sig.'}</p>`}</div>
<ol class="sets">${e.st.map((s,i)=>i===cs?`<li class="cur"><strong>Sett ${i+1} af ${e.st.length}</strong>
${k==='t'?`<div class="stp"><button data-d="w,-1" aria-label="Léttari teygja">−</button><label>Teygja<select id="iw">${BANDS.map((b,j)=>j?`<option value="${j}"${s.w===j?' selected':''}>${b}</option>`:'').join('')}</select></label><button data-d="w,1" aria-label="Stífari teygja">+</button></div>`:k==='h'||k==='k'?`<div class="stp"><button data-d="w,-1" aria-label="Minni þyngd">−</button><label>${wLab}<input id="iw" inputmode="decimal" autocomplete="off" value="${String(s.w).replace('.',',')}"></label><button data-d="w,1" aria-label="Meiri þyngd">+</button></div>`:''}
<div class="stp"><button data-d="r,-1" aria-label="Færri">−</button><label>${k==='s'?'sekúndur':'endurtekningar'}<input id="ir" inputmode="numeric" autocomplete="off" value="${s.r}"></label><button data-d="r,1" aria-label="Fleiri">+</button></div>
${k==='s'&&!s.ok?`<button class="btn big" id="hold">Setja klukku á ${s.r} sek.</button>`:''}<button class="btn go big" id="ok">${s.ok?'Vista sett':'✓ Klára sett '+(i+1)}</button></li>`
:`<li class="${s.ok?'done':''}"><div class="ln"><button data-ed="${i}"><strong>${i+1}.</strong> ${s.ok?setTxt(e.i,[s.w,s.r]):`<span class="soft">${setTxt(e.i,[s.w,s.r])}</span>`}</button><button class="ck" data-ck="${i}" role="checkbox" aria-checked="${s.ok}" aria-label="Sett ${i+1} klárað">${s.ok?'✓':''}</button></div></li>`).join('')}</ol>
<p class="row"><button class="btn o" id="more">Bæta við setti</button>${e.st.length>1&&!e.st[e.st.length-1].ok?'<button class="btn o" id="less">Fækka um sett</button>':''}</p>
<p style="padding-top:24px"><button class="btn o" id="quit">Hætta án þess að vista</button></p></div>
<div class="dock"><div class="track" id="track"></div><div class="in"><div class="clk" id="clk" hidden><b id="clt" role="timer"></b><span id="cll"></span><button class="btn" id="cl15">+15 sek.</button><button class="btn" id="clx">Sleppa</button></div>
<button class="btn o" id="pv"${c.at?'':' disabled'}>← Fyrri</button>${c.at<c.ex.length-1&&left?`<button class="btn${undone(e)<0?' go':' o'}" id="nx">Næsta →</button>`:`<button class="btn go" id="fin">Ljúka æfingu</button>`}</div></div>`;
 const cur=e.st[cs],re=()=>{save();const y=scrollY;train();scrollTo(0,y)},go=i=>{c.at=i;curSet=null;save();train();scrollTo(0,0)};
 const take=()=>{if(!cur)return;const w=$('iw'),r=$('ir');if(w)cur.w=num(String(w.value).replace(',','.'));cur.r=Math.round(num(r.value.replace(',','.')))};
 // Ný þyngd eða teygja á einu setti færist á settin sem eru eftir
 const spread=()=>{for(let i=cs+1;i<e.st.length;i++)if(!e.st[i].ok)e.st[i].w=cur.w};
 const finishSet=i=>{unlock();const s=e.st[i];s.ok=true;curSet=null;const n=undone(e),nx=c.ex.findIndex((x,j)=>j>c.at&&undone(x)>=0);save();
  if(n>=0||nx>=0){if(e.r)startClock(e.r,n>=0?`Hvíld fyrir sett ${n+1}`:`Hvíld. Næst: ${EX[c.ex[nx].i].is}`)}else stopClock();re();seen()};
 // Hnappurinn fyrir næsta sett má ekki lenda undir klukkunni
 const seen=()=>{const b=$('ok'),k=m.querySelector('.dock');if(!b)return;const d=b.getBoundingClientRect().bottom+12-k.getBoundingClientRect().top;if(d>0)scrollBy(0,d)};
 m.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>go(+b.dataset.at));m.querySelector('.dots [aria-current]').scrollIntoView({block:'nearest',inline:'center'});
 m.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{take();const[q,v]=b.dataset.d.split(',');if(q==='r')cur.r=Math.max(0,cur.r+v*(k==='s'?5:1));else if(k==='t')cur.w=Math.min(5,Math.max(1,cur.w+ +v));else cur.w=Math.max(0,Math.round((cur.w+v*(cur.w<10||cur.w===10&&v<0?.5:1))*100)/100);spread();
  if($('iw'))$('iw').value=k==='t'?cur.w:String(cur.w).replace('.',',');$('ir').value=cur.r;const h=$('hold');if(h)h.textContent=`Setja klukku á ${cur.r} sek.`;save()});
 for(const i of['iw','ir'])if($(i)){$(i).onchange=()=>{take();if(i==='iw')spread();save();const h=$('hold');if(h)h.textContent=`Setja klukku á ${cur.r} sek.`};if($(i).select)$(i).onfocus=x=>x.target.select()}
 if($('ok'))$('ok').onclick=()=>{take();spread();if(cur.ok){curSet=null;re()}else finishSet(cs)};
 if($('hold'))$('hold').onclick=()=>{take();unlock();if(cur.r)startClock(cur.r,'Haltu stöðunni',()=>finishSetSafe(c.at,cs),true)};
 const at=c.at;function finishSetSafe(a,i){if(db.cur!==c)return stopClock();if(c.at!==a||!$('clk')){const x=c.ex[a];x.st[i].ok=true;save();stopClock();if($('clk'))train();return}finishSet(i)}
 m.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{curSet=+b.dataset.ed;re()});
 m.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ck;if(e.st[i].ok){e.st[i].ok=false;curSet=null;re()}else{take();finishSet(i)}});
 if($('use'))$('use').onclick=()=>{for(const s of e.st)if(!s.ok){s.w=ad.w;s.r=e.lo}re()};
 $('more').onclick=()=>{take();const s=e.st[e.st.length-1];e.st.push({w:s.w,r:s.r,ok:false});re()};if($('less'))$('less').onclick=()=>{e.st.pop();curSet=null;re()};
 $('pv').onclick=()=>go(c.at-1);if($('nx'))$('nx').onclick=()=>{take();go(undone(e)<0?c.ex.findIndex((x,j)=>j>c.at&&undone(x)>=0)>0?c.ex.findIndex((x,j)=>j>c.at&&undone(x)>=0):c.at+1:c.at+1)};
 if($('fin'))$('fin').onclick=()=>{take();const id=finish();location.hash=id?'saga-'+id:'programm'};
 twice($('quit'),'Henda þessari æfingu?',()=>{db.cur=null;save();stopClock();location.hash='programm'});
 $('cl15').onclick=()=>{clock.end+=15000;clock.tot+=15;paint()};$('clx').onclick=stopClock;paint();animate(e.i,$('tv'))}
function finish(){const c=db.cur;if(!c)return'';const ex=c.ex.map(({st,...e})=>({...e,st:st.filter(s=>s.ok).map(s=>[s.w,s.r])})).filter(e=>e.st.length);db.cur=null;stopClock();if(ex.length)db.l.push({id:c.id,d:c.d,e:Date.now(),p:c.p,pn:c.pn,dn:c.dn,ex});save();return ex.length?c.id:''}
function saga(l){const n=l.ex.reduce((a,e)=>a+e.st.length,0),min=Math.round((l.e-l.d)/60000),fr=Date.now()-l.e<6e5;
 m.innerHTML=`<div class="w" style="padding-top:12px"><a href="#programm">← Prógramm</a><h1 style="padding-top:8px">${fr?'Vel gert!':esc(l.dn)}</h1><p style="padding-top:6px">${fr?esc(l.dn)+', ':''}${date(l.d)}. ${pl(n,'sett','sett')}${min>0&&min<300?` á ${pl(min,'mínútu','mínútum')}`:''}.</p>
<ul class="pl" style="margin-top:20px">${l.ex.map(e=>{const a=advice(e,e.st);return`<li><a class="e" href="#aefing-${e.i}"><span class="pic ${tone(e.i)}">${fig(e.i)}</span><span><strong>${EX[e.i].is}</strong><span>${setsTxt(e.i,e.st)}</span>${a.up?`<br><span class="soft sm">Næst: ${a.w?(kind(e.i)==='t'?BANDS[a.w].toLowerCase()+' teygja':kg(a.w)):'erfiðari útgáfa'}</span>`:''}</span><span class="rx">${rx(e)}</span></a></li>`}).join('')}</ul>
<p style="padding-top:24px"><button class="btn o" id="dl">Eyða úr dagbók</button></p></div>`;
 twice($('dl'),'Eyða alveg?',()=>{db.l=db.l.filter(x=>x!==l);db.del[l.id]=Date.now();save();location.hash='programm'})}

// ---- Leiðir ----
const pos={};let cur='';addEventListener('scroll',()=>{pos[cur]=scrollY},{passive:true});
function route(){cancelAnimationFrame(raf);const h=location.hash.slice(1),prev=cur;let t='',n='',restore=false;cur=h;curSet=null;document.body.classList.remove('train');if(wake&&h!=='dagur')wake.release().catch(()=>{});
 const g=(r)=>{const x=h.match(r);return x&&x.slice(1)},keep=pos[h]||0;let x;
 if(!h.startsWith('prog-')&&!h.startsWith('aefing-')){edit=null;undo=null;swap=null}
 if((x=g(/^aefing-(.+?)(?:--(.+))?$/))&&Object.hasOwn(EX,x[0])){exercise(x[0],x[1]);t=EX[x[0]].is;n=(ctx(x[1])||{}).nav||'safn'}
 else if((x=g(/^timi-(.+)$/))&&cls(x[0])){klass(cls(x[0]));t=cls(x[0]).is;n='timar';restore=prev.endsWith('--t-'+x[0])}
 else if(/^safn/.test(h)){if(h==='safn-allt')Object.assign(f,{b:'',n:0,o:'',q:''});lib();t='Æfingasafn';n='safn';restore=prev.startsWith('aefing')}
 else if(h==='timar'){classes();t='Æfingatímar';n='timar';restore=prev.startsWith('timi')}
 else if(h==='programm'){programs();t='Prógramm';n='programm'}
 else if(h==='nytt'){generator();t='Nýtt prógramm';n='programm';restore=prev.includes('--n-')}
 else if((x=g(/^prog-(.+)$/))&&prog(x[0])){program(prog(x[0]));t=prog(x[0]).name;n='programm';restore=prev.includes('--p-'+x[0])}
 else if((x=g(/^saga-(.+)$/))&&db.l.find(l=>l.id===x[0])){saga(db.l.find(l=>l.id===x[0]));t='Æfingadagbók';n='programm';restore=prev.startsWith('aefing')}
 else if((x=g(/^byrja-(.+)-(\d)$/))&&db.cur){conflict(x[0],x[1]);t='Æfing í gangi';n='programm'}
 else if(h==='dagur'&&db.cur){train();t=db.cur.dn;n='programm';restore=prev.endsWith('--d-x')}
 else home();
 document.title=t?t+' – Styrktarsafnið':'Styrktarsafnið';
 for(const y of['safn','timar','programm']){const e=$('n-'+y);y===n?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current')}
 scrollTo(0,restore?keep:0);if(prev!==h)m.focus({preventScroll:true})}
addEventListener('hashchange',route);route();
}
