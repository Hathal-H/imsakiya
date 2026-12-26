// Adhkar and supplications. Texts: dhikr.json, copied as they are from the sources in README.md and never edited here.
{
const $=i=>document.getElementById(i),ar=n=>Number(n).toLocaleString('ar-u-nu-arab',{useGrouping:false});
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
// key: [title, chapters of 'hisn' or a list name, counted, tracker item]
const SETS={am:['أذكار الصباح',[26],1,'am'],pm:['أذكار المساء',[27],1,'pm'],salah:['بعد الصلاة',[24],1],sleep:['أذكار النوم',[28],1],ramadan:['أدعية رمضان والصائم',[67,68,73,74,75,32,33]],quran:['أدعية من القرآن','quran'],sunnah:['أدعية من السنة','sunnah']};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
// Adhkar said after some prayers only, by place in the after-prayer chapter; they are shown at those prayers.
const ONLY={6:['fajr','maghrib'],7:['fajr']};
let D=null,view='all',loading,C={}; // C: by set, {k: the day or prayer the taps belong to, n: taps by item}
try{const o=JSON.parse(localStorage.getItem('imsakiya-dhikr')||'{}');if(o.day===today()&&o.n){for(const v of['am','pm','sleep'])if(o.n[v])C[v]={k:o.day,n:o.n[v]}}else if(!o.day)for(const v in SETS)if(o[v]?.k&&typeof o[v].n==='object')C[v]=o[v]}catch{}
const save=()=>{try{localStorage.setItem('imsakiya-dhikr',JSON.stringify(C))}catch{}};
const load=()=>loading??=fetch('dhikr.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{D=d}).catch(e=>{loading=null;throw e});
const norm=x=>x.normalize('NFKD').replace(/[\u0300-\u036f\u0610-\u061a\u0640\u064b-\u065f\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
const open=()=>!$('dhikr').hidden;
// Counters start again each day, and the after-prayer ones at each prayer time.
const period=()=>view==='salah'&&window.imsakiya?window.imsakiya.prayer().key:today();
const taps=()=>{const k=period();if(C[view]?.k!==k)C[view]={k,n:{}};return C[view].n};
const due=i=>view!=='salah'||!ONLY[i]||!window.imsakiya||ONLY[i].includes(window.imsakiya.prayer().id);
let shown=''; // period of the counters on screen
const fresh=()=>{if(D&&open()&&SETS[view]?.[2]&&shown!==period()){draw();return true}};
function card([text,count,ref],i,counted){const c=el('li',{},el('p',{className:'dt',textContent:text}));if(ref)c.append(el('small',{textContent:ref}));
if(!counted&&count<2)return c;
const n=counted?taps():{},b=el('button',{className:'go2'}),all=el('button',{textContent:'خلصتها'}),show=()=>{const left=Math.max(0,count-(n[i]||0));b.textContent=left?(count===1?'قريته':`باقي ${ar(left)} من ${ar(count)}`):'تم';b.disabled=!left;all.hidden=!left||count<10;c.classList.toggle('done',!left)};
const hit=v=>{if(counted&&fresh())return;n[i]=Math.min(count,(n[i]||0)+v);show();if(counted){save();finish()}};
b.onclick=()=>hit(1);all.onclick=()=>hit(count);show();c.append(el('div',{className:'row'},b,all));return c}
function finish(){const s=SETS[view];if(!s?.[2])return;const L=D.hisn[s[1][0]][1],n=taps(),ok=L.every((x,i)=>!due(i)||(n[i]||0)>=x[1]);$('dDone').textContent=ok?`خلصت ${view==='salah'?'أذكار بعد الصلاة':s[0]}، تقبّل الله.`+(s[3]?' وتأشرت بالمتتبع.':''):'';if(ok&&s[3])window.imsakiya?.mark(s[3])}
function draw(){const s=SETS[view];$('dTitle').textContent=view==='salah'&&window.imsakiya?`بعد صلاة ${window.imsakiya.prayer().name}`:s?s[0]:typeof view==='number'?'حصن المسلم':'كل الأذكار والأدعية';$('dBack').hidden=view==='all';$('dSearch').hidden=view!=='all';$('dDone').textContent='';
if(!D){$('dBody').textContent='جاري التحميل...';load().then(()=>open()&&draw()).catch(()=>{$('dBody').textContent='ما قدرت أحمّل الأذكار. تأكد من الإنترنت وحاول مرة ثانية.'});return}
$('dBody').parentNode.scrollTop=0;if(view==='all')return list();
if(typeof s?.[1]==='string')return $('dBody').replaceChildren(el('ul',{},...D[s[1]].map((x,i)=>card(x,i))));
if(s?.[2])shown=period();
$('dBody').replaceChildren(...(view==='salah'?[el('p',{className:'dn'},'العدّاد يبدأ من جديد وحده من يدخل وقت الصلاة الجاية. ',el('button',{textContent:'ابدأ من جديد',onclick:()=>{delete C.salah;save();draw()}}))]:[]),...(s?s[1]:[view]).flatMap(k=>{const[t,L]=D.hisn[k];return[...(s?.[2]?[]:[el('h3',{textContent:t})]),el('ul',{},...L.flatMap((x,i)=>due(i)?[card(x,i,s?.[2])]:[]))]}));finish()}
function list(){const q=norm($('dFind').value),btn=(t,v,n,w)=>el('li',{},el('button',{onclick:()=>{view=v;draw()}},t,el('small',{textContent:w?`${ar(n)} ${w}`:n>2?`${ar(n)} ${n<=10?'أذكار':'ذكر'}`:n===2?'ذكرين':'ذكر واحد'})));
const hit=L=>L.some(x=>norm(x[0]).includes(q));
const top=['quran','sunnah'].filter(k=>!q||norm(SETS[k][0]).includes(q)||hit(D[k])).map(k=>btn(SETS[k][0],k,D[k].length,'دعاء'));
const rows=D.hisn.map((c,i)=>[c,i]).filter(([c])=>!q||norm(c[0]).includes(q)||hit(c[1])).map(([c,i])=>btn(c[0],{26:'am',27:'pm',24:'salah',28:'sleep'}[i]||i,c[1].length));
$('dBody').replaceChildren(top.length+rows.length?el('ul',{className:'grid'},...top,...rows):el('p',{textContent:'ما لگيت شي بهذا البحث.'}))}
function route(){const on=location.hash==='#dhikr-open';if(on===open())return;$('dhikr').hidden=!on;document.documentElement.classList.toggle('praying',on);if(on){draw();$('dTitle').focus({preventScroll:true})}}
addEventListener('hashchange',route);
// Buttons elsewhere on the page that open one chapter.
document.addEventListener('click',e=>{const k=e.target.dataset?.dua;if(k){view=+k;location.hash='dhikr-open'}});document.addEventListener('visibilitychange',()=>document.hidden||fresh());setInterval(fresh,20000);
$('dSets').append(...Object.entries(SETS).map(([k,s])=>el('button',{textContent:s[0],onclick:()=>{view=k;location.hash='dhikr-open'}})),el('button',{textContent:'كل الأبواب والبحث',className:'go2',onclick:()=>{view='all';location.hash='dhikr-open'}}));
$('dClose').onclick=()=>{location.hash='adhkar'};$('dBack').onclick=()=>{view='all';draw()};$('dFind').oninput=()=>D&&list();
addEventListener('keydown',e=>{if(open()&&e.key==='Escape')$('dClose').click()});route();
}
