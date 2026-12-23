// Quran reader and audio library. Text: quran/quran-uthmani.txt, verbatim from Tanzil and never edited here.
// Audio streams from cdn.islamic.network and cdn.mp3quran.net; nothing is stored by the app.
{
const $=i=>document.getElementById(i),ar=n=>Number(n).toLocaleString('ar-u-nu-arab',{useGrouping:false}),CDN='https://cdn.islamic.network/quran/';
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
let M=null,T=null,start=[],st={page:1,size:28,r:'misharyrashidalafasy',ar:'alafasy',s:1};
try{const o=JSON.parse(localStorage.getItem('imsakiya-quran')||'{}');for(const k in st)if(typeof o[k]===typeof st[k])st[k]=o[k]}catch{}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,Math.round(n)||a));
st.page=clamp(st.page,1,604);st.size=clamp(st.size,20,48);st.s=clamp(st.s,1,114);
const save=()=>{try{localStorage.setItem('imsakiya-quran',JSON.stringify(st))}catch{}};
const get=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(u);return r});
const meta=get('quran/meta.json').then(r=>r.json()).then(m=>{M=m;let n=0;for(const s of m.suras){start.push(n);n+=s[1]}});
let textP;const text=()=>textP??=get('quran/quran-uthmani.txt').then(r=>r.text()).then(t=>{T=M.suras.map(()=>[]);for(const l of t.split('\n')){const p=l.trim().split('|');if(p.length===3)T[p[0]-1][p[1]-1]=p[2]}}).catch(e=>{textP=null;throw e});
const cmp=(a,b)=>a[0]-b[0]||a[1]-b[1];
const pageOf=(s,a)=>{let n=1;M.pages.forEach((p,i)=>{if(cmp(p,[s,a])<=0)n=i+1});return n};
const juzOf=p=>M.juz.filter(j=>cmp(j,last(p))<=0).length;
const next=(s,a)=>a<M.suras[s-1][1]?[s,a+1]:s<114?[s+1,1]:null,prev=(s,a)=>a>1?[s,a-1]:s>1?[s-1,M.suras[s-2][1]]:null;
const last=p=>p<604?prev(...M.pages[p]):[114,6];
const sura=s=>'سورة '+M.suras[s-1][0];

// --- Reader
// pg is the page on screen. st.page is where reading stopped: it follows page turns and pages left open for 30 s,
// so jumping around from the index does not move it.
let pg=st.page,stay,sure=0; // sure: the reset button was pressed once
const keep=()=>{clearTimeout(stay);st.page=pg;save();home()},linger=()=>{clearTimeout(stay);stay=setTimeout(()=>open()&&view==='page'&&keep(),30000)};
let view='page',goal=0; // goal: surah to scroll to after drawing
const open=()=>!$('mushaf').hidden;
async function draw(){if(!open())return;await meta;$('qTitle').replaceChildren(...view==='index'?['الفهرس']:[sura(M.pages[pg-1][0]),el('small',{textContent:`الجزء ${ar(juzOf(pg))}`})]);
$('qFoot').hidden=view==='index';$('qIndex').hidden=view!=='index';$('qPage').hidden=view==='index';$('qSwap').textContent=view==='index'?'المصحف':'الفهرس';
if(view==='index')return index();
$('qPage').textContent='جاري تحميل المصحف...';try{await text()}catch{$('qPage').textContent='ما قدرت أحمّل المصحف. تأكد من الإنترنت وحاول مرة ثانية.';return}
const out=[],end=last(pg);let par=el('p'),k=M.pages[pg-1];
for(;k&&cmp(k,end)<=0;k=next(...k)){const[s,a]=k;let t=T[s-1][a-1];
if(a===1){if(par.childNodes.length)out.push(par);const hd=el('h3',{textContent:sura(s)});hd.dataset.s=s;out.push(hd);par=el('p');
// Tanzil keeps the basmala at the head of verse 1; it is shown on its own line, as in the printed mushaf.
if(s!==1&&s!==9){t=t.split(' ').slice(4).join(' ');out.push(el('p',{className:'bas',textContent:T[0][0]}))}}
const v=el('span',{className:'aya',textContent:`${t} \u06dd${ar(a)}`,tabIndex:0});v.setAttribute('role','button');v.dataset.k=s+':'+a;par.append(v,' ')}
if(par.childNodes.length)out.push(par);$('qPage').replaceChildren(...out);$('qPage').scrollTop=0;if(goal){const g=$('qPage').querySelector(`[data-s="${goal}"]`);if(g)$('qPage').scrollTop=g.offsetTop-$('qPage').offsetTop-8;goal=0}$('qPage').style.fontSize=st.size+'px';
$('qNo').value=pg;$('qPrev').disabled=pg<=1;$('qNext').disabled=pg>=604;
const kh=window.imsakiya?.khatma();$('qDone').hidden=!kh;if(kh)$('qDone').textContent=kh.page>=pg?'محسوبة':'خلصتها';$('qDone').disabled=!kh||kh.page>=pg;mark()}
function turn(p,jump){pg=clamp(p,1,604);view='page';jump?linger():keep();draw()}
const norm=x=>x.replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
function index(){const q=norm($('qFind').value).replace(/^سوره /,'');$('qList').replaceChildren(...M.suras.map((x,i)=>[x,i+1]).filter(([x,n])=>!q||norm(x[0]).includes(q)||String(n)===q||ar(n)===q).map(([x,n])=>{const p=pageOf(n,1);
return el('li',{},el('button',{onclick:()=>{goal=n;turn(p,1)}},`${ar(n)}. ${x[0]}`,el('small',{textContent:`${x[2]?'مكية':'مدنية'}، ${ar(x[1])} آية، صفحة ${ar(p)}`})))}))}
function route(){const on=location.hash==='#mushaf';if(on===open())return;$('mushaf').hidden=!on;document.documentElement.classList.toggle('reading',on);if(on){draw();$('qTitle').focus({preventScroll:true})}}
addEventListener('hashchange',route);
const show=v=>{view=v;if(open())draw();else location.hash='mushaf'};
const from=p=>{pg=p;linger();show('page')};$('qGo').onclick=()=>from(1);$('qCont').onclick=()=>from(st.page);
$('qZero').onclick=()=>{clearTimeout(sure);if(sure){sure=0;st.page=pg=1;save();home();$('qGo').focus()}else{sure=setTimeout(()=>{sure=0;home()},5000);home()}};
$('qIdx').onclick=()=>show('index');$('qSwap').onclick=()=>{view=view==='index'?'page':'index';draw()};
$('qClose').onclick=()=>{clearTimeout(stay);location.hash='quran'};
$('qPrev').onclick=()=>turn(pg-1);$('qNext').onclick=()=>turn(pg+1);$('qNo').onchange=e=>turn(e.target.valueAsNumber,1);
$('qDone').onclick=()=>{window.imsakiya.reach(pg);pg<604?turn(pg+1):draw()};
for(const[i,d]of[['qBig',3],['qSmall',-3]])$(i).onclick=()=>{st.size=clamp(st.size+d,20,48);save();$('qPage').style.fontSize=st.size+'px'};
$('qFind').oninput=index;$('qJuz').onchange=e=>{const j=e.target.value;e.target.value='';if(j)turn(pageOf(...M.juz[j-1]),1)};
let x0,y0;$('qPage').addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});
$('qPage').addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy))turn(pg+Math.sign(dx))},{passive:true});
const tap=e=>{const v=e.target.closest('.aya');if(v){const[s,a]=v.dataset.k.split(':').map(Number);play({m:'a',s,a})}};
$('qPage').onclick=tap;$('qPage').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.aya')){e.preventDefault();tap(e)}};
addEventListener('keydown',e=>{if(!open()||view!=='page'||/INPUT|SELECT/.test(e.target.tagName))return;if(e.key==='ArrowLeft')turn(pg+1);if(e.key==='ArrowRight')turn(pg-1);if(e.key==='Escape')$('qClose').click()});

// --- Player: m 's' plays whole surahs, m 'a' goes verse by verse and follows the page.
const au=new Audio(),pre=new Audio();pre.preload='auto';let P=null;
// A reciter is [id, name] or [id, name, folder, missing surahs].
const rec=()=>M.surah.find(x=>x[0]===st.r),has=s=>!rec()[3]?.includes(s),near=s=>{while(!has(s))s=s<114?s+1:1;return s};
// A verse reciter is [id, name, bitrate], or timed: [id, name, 0, folder, timings file, missing surahs].
// Timed means whole-surah files plus the start of each verse; TM[surah-1] is [first verse, start in ms, ...].
let TM=null,cur='';const vr=()=>M.ayah.find(x=>x[0]===st.ar),timed=()=>P?.m==='a'&&!vr()[2];
const slot=(s,f)=>{const t=TM[s-1];let i=0;while(i+2<t.length&&f(t[i+2],t[i+3]))i+=2;return i}; // last entry that still matches
const range=()=>{const t=timed()&&TM?.[P.s-1];if(!t)return[P.a,P.a];const i=slot(P.s,v=>v<=P.a);return[t[i],(t[i+2]??M.suras[P.s-1][1]+1)-1]};
const src=p=>{if(p.m==='s'){const b=rec()[2];return b?`${b}${String(p.s).padStart(3,'0')}.mp3`:`${CDN}audio-surah/128/ar.${st.r}/${p.s}.mp3`}const r=vr();if(!r[2])return`${r[3]}${String(p.s).padStart(3,'0')}.mp3`;return`${CDN}audio/${r[2]}/ar.${r[0]}/${start[p.s-1]+p.a}.mp3`};
const who=p=>(p.m==='s'?rec():vr())[1];
const step=d=>{if(!P)return null;if(P.m==='s'){let s=P.s+d;while(s>=1&&s<=114&&!has(s))s+=d;return s>=1&&s<=114?{m:'s',s}:null}const[a,b]=range(),k=d>0?next(P.s,b):prev(P.s,a);return k&&{m:'a',s:k[0],a:k[1]}};
const mark=()=>{const on=P?.m==='a'&&{s:P.s,r:range()};document.querySelectorAll('.aya').forEach(v=>v.classList.toggle('on',!!on&&on.s===+v.dataset.k.split(':')[0]&&+v.dataset.k.split(':')[1]>=on.r[0]&&+v.dataset.k.split(':')[1]<=on.r[1]))};
const clock=t=>Number.isFinite(t)?`${ar(Math.floor(t/60))}:${ar(Math.floor(t%60)).padStart(2,'٠')}`:'';
function play(p){P=p;if(p.m==='s'){st.s=p.s;save();home()}$('pErr').textContent='';$('pWho').hidden=false;
if(timed())seek(p);else{cur='';au.src=src(p);au.play().catch(()=>{})}
$('player').hidden=false;document.documentElement.classList.add('playing');$('pWho').textContent=who(p);$('pTime').textContent='';$('pSeek').style.visibility=p.m==='a'?'hidden':'';
if(p.m==='a'&&!timed()){const n=step(1);if(n)pre.src=src(n)}label()}
// What the player and the page show for the current verse or surah.
function label(){const p=P,[a,b]=p.m==='a'?range():[];$('pName').textContent=sura(p.s)+(p.m==='a'?a===b?`، الآية ${ar(a)}`:`، الآيات ${ar(a)} إلى ${ar(b)}`:'');
$('pPrev').disabled=!step(-1);$('pNext').disabled=!step(1);
if(p.m==='a'){const g=pageOf(p.s,p.a);if(open()&&view==='page'&&g!==pg)turn(g);else mark();document.querySelector('.aya.on')?.scrollIntoView({block:'nearest'})}
if('mediaSession'in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:$('pName').textContent,artist:who(p),artwork:[{src:'icon-512.png',sizes:'512x512',type:'image/png'}]})}
const fail=t=>{$('pWho').hidden=true;$('pErr').textContent=t};
async function seek(p){const r=vr();if(r[5]?.includes(p.s)){au.pause();return fail(`${sura(p.s)} ما متوفرة بصوت هذا القارئ.`)}
if(!TM){au.pause();try{TM=await get(r[4]).then(x=>x.json())}catch{if(P===p)fail('ما قدرت أحمّل توقيت الآيات. تأكد من الإنترنت.');return}if(P!==p||!timed())return;label()}
const u=src(p),t=TM[p.s-1];if(cur!==u||au.error){cur=u;au.src=u}au.currentTime=t[slot(p.s,v=>v<=p.a)+1]/1000;au.play().catch(()=>{})}
const stop=()=>{cur='';au.pause();au.removeAttribute('src');au.load();P=null;$('player').hidden=true;document.documentElement.classList.remove('playing');mark()};
const toggle=()=>{if(!P)return;if(au.error)return play(P);au.paused?au.play().catch(()=>{}):au.pause()},go=d=>{const n=step(d);if(n)play(n)};
$('pPlay').onclick=toggle;$('pPrev').onclick=()=>go(-1);$('pNext').onclick=()=>go(1);$('pStop').onclick=stop;
au.onended=()=>{if(timed()){let s=P.s+1;while(vr()[5]?.includes(s))s++;return s<=114?play({m:'a',s,a:1}):stop()}step(1)?go(1):stop()};au.onplay=au.onpause=()=>{$('pPlay').textContent=au.paused?'شغّل':'وقّف'};
au.onerror=()=>{if(P)fail('ما اشتغل الصوت. تأكد من الإنترنت.')};
au.ontimeupdate=()=>{if(timed()&&TM?.[P.s-1]&&cur&&!au.seeking&&!au.paused){const v=TM[P.s-1][slot(P.s,(_,t)=>t<=au.currentTime*1000+60)];if(v!==range()[0]){P.a=v;label()}}if(P?.m!=='s')return;$('pTime').textContent=clock(au.currentTime)+(au.duration?' / '+clock(au.duration):'');if(document.activeElement!==$('pBar')||!drag)$('pBar').value=au.duration?au.currentTime/au.duration*1000:0};
let drag=false;$('pBar').oninput=()=>{drag=true};$('pBar').onchange=e=>{drag=false;if(au.duration)au.currentTime=e.target.value/1000*au.duration};
if('mediaSession'in navigator)for(const[a,f]of[['play',toggle],['pause',toggle],['previoustrack',()=>go(-1)],['nexttrack',()=>go(1)],['stop',stop]])try{navigator.mediaSession.setActionHandler(a,f)}catch{}

// --- Home section
function home(){if(!M)return;$('qCont').hidden=$('qZero').hidden=st.page<2;$('qZero').textContent=sure?'أكيد؟ اضغط مرة ثانية':'صفّر القراءة';$('qCont').textContent=`كمّل من صفحة ${ar(st.page)}`;for(const o of $('qSura').options){const ok=has(+o.value);o.disabled=!ok;o.textContent=`${ar(o.value)}. ${M.suras[o.value-1][0]}${ok?'':' (ما متوفرة لهذا القارئ)'}`}$('qSura').value=st.s;$('qRec').value=st.r}
meta.then(()=>{const fill=(i,l)=>$(i).append(...l.map(([v,t])=>el('option',{value:v,textContent:t})));
if(!M.surah.some(x=>x[0]===st.r))st.r=M.surah[0][0];st.s=near(st.s);if(!M.ayah.some(x=>x[0]===st.ar))st.ar=M.ayah[0][0];
// The Warsh reciter gets a group of his own at the top of both lists.
const fillR=(i,l)=>{const w=x=>x[0]==='hichamlharraz',o=([v,t])=>el('option',{value:v,textContent:t});$(i).append(el('optgroup',{label:'رواية ورش عن نافع'},...l.filter(w).map(o)),el('optgroup',{label:'باقي القراء'},...l.filter(x=>!w(x)).map(o)))};
fillR('qRec',M.surah);fill('qSura',M.suras.map((x,i)=>[i+1,`${ar(i+1)}. ${x[0]}`]));fillR('qAya',M.ayah);fill('qJuz',M.juz.map((_,i)=>[i+1,'الجزء '+ar(i+1)]));$('qAya').value=st.ar;$('qCount').textContent=`${ar(M.surah.length)} قارئ`;home();
$('qRec').onchange=e=>{st.r=e.target.value;st.s=near(st.s);save();home();if(P?.m==='s')play({m:'s',s:near(P.s)})};$('qSura').onchange=e=>{st.s=+e.target.value;save()};
$('qAya').onchange=e=>{st.ar=e.target.value;save();if(P?.m==='a')play({...P})};$('qPlay').onclick=()=>play({m:'s',s:st.s});route()}).catch(()=>{$('qCount').textContent='ما قدرت أحمّل بيانات القرآن. حدّث الصفحة.'});
}
