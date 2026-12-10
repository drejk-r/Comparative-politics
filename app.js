// App logic. Data comes from data/log.js (WEEKS, LOG, QZ) and data/tests.js (TESTS): the built-in subject.
// Subjects uploaded in the app (a JSON file, see SUBJECTS.md) swap their own WEEKS/LOG/QZ/TESTS in.
const CP_BASE={weeks:WEEKS,log:LOG,qz:QZ,tests:TESTS};
{
let WEEKS,LOG,QZ,TESTS;   // the current subject's data (set by useSubject)

/* ---------- storage ---------- */
const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
// profiles: each person studying gets their own progress. "main" keeps the original keys.
const cleanProfiles=l=>{l=(Array.isArray(l)?l:[]).filter(p=>p&&/^[a-z0-9]{1,16}$/.test(p.id)&&typeof p.name==="string").map(p=>{const o={id:p.id,name:p.name.slice(0,30)};if(p.log)o.log=1;if(typeof p.pw==="string"&&/^[0-9a-f]{64}$/.test(p.pw))o.pw=p.pw;return o});if(!l.length)l=[{id:"main",name:"Drejk"}];
  // the concept log in data/log.js is one student's own mistakes: only the profile marked log:1 sees it (the original "main" profile, by default)
  if(!l.some(p=>p.log)){const o=l.find(p=>p.id==="main")||l[0];o.log=1}
  l.forEach(p=>{if(p.log&&p.name==="Me")p.name="Drejk"});return l};
let profiles=cleanProfiles(ld("cp-profiles",null)),profAt=ld("cp-profiles-at",0);
let pid=ld("cp-profile","main");if(!profiles.some(p=>p.id===pid))pid=profiles[0].id;
const KP=(id,k)=>id==="main"?k:"cp-"+id+k.slice(2);
// subjects: "cp" is the built-in one and keeps the original keys; others add "~<subject id>" after the profile
const BASE="cp",BASE_NAME="Comparative Politics";
let subjects=ld("cp-subjects",{});if(!subjects||typeof subjects!=="object"||Array.isArray(subjects))subjects={};
let sub=ld("cp-subject",BASE);if(sub!==BASE&&!(subjects[sub]&&!subjects[sub].del))sub=BASE;
const KS=(id,s,k)=>s===BASE?KP(id,k):"cp-"+id+"~"+s+k.slice(2);
const K=k=>KS(pid,sub,k);   // "cp-missed" → "cp-p1a2b-missed" → "cp-p1a2b~macro-missed"
const pname=()=>(profiles.find(p=>p.id===pid)||{name:"Drejk"}).name;
const L=()=>sub!==BASE||(profiles.find(p=>p.id===pid)||{}).log?LOG:[];   // this profile's concept log (indices match LOG); an uploaded subject's concepts are for everyone
const isOwner=id=>!!(profiles.find(p=>p.id===id)||{}).log;    // the owner profile: sees the concept log and everyone's stats
const isLocked=id=>{const p=profiles.find(x=>x.id===id)||{};return!!(p.pw||p.log)};   // needs a password to open
let unlocked=ld("cp-unlocked",null);                           // id of the locked profile this device opened (until it leaves it)
if(unlocked===true)unlocked=(profiles.find(p=>p.log)||{}).id||null;if(typeof unlocked!=="string")unlocked=null;
const isOpen=id=>!isLocked(id)||unlocked===id;
let known,missed,scores,run,alog,at,resetAt;    // known titles · missed refs "testId:index" · testId→[{d,s,n}] · test in progress · every answer · last change · last stats reset
function loadState(){known=ld(K("cp-mistakes-known"),[]);missed=ld(K("cp-missed"),[]).filter(r=>getQ(r));scores=ld(K("cp-scores"),{});run=ld(K("cp-run"),null);alog=ld(K("cp-answers"),[]);at=ld(K("cp-at"),0);resetAt=ld(K("cp-reset"),0)}
let dev=ld("cp-dev",null);if(!dev){dev=Math.random().toString(36).slice(2,10);sv("cp-dev",dev)}
const persist=()=>{sv(K("cp-mistakes-known"),known);sv(K("cp-missed"),missed);sv(K("cp-scores"),scores);sv(K("cp-run"),run);sv(K("cp-answers"),alog);sv(K("cp-at"),at);sv(K("cp-reset"),resetAt)};
const saveAll=()=>{at=Date.now();persist();sync.push()};
const saveProfiles=()=>{profAt=Date.now();sv("cp-profiles",profiles);sv("cp-profiles-at",profAt);sync.profiles()};
function logAns(it,s){const d=today();alog.push({d,t:Date.now(),v:dev,w:it.q.w,ok:isOk(it),s,r:it.q.ref||null,c:it.q.concept||null});if(alog.length>5000)alog=alog.slice(-5000);sv(K("cp-answers"),alog);sync.ans(d)}

const $=id=>document.getElementById(id);
const strip=h=>String(h).replace(/<[^>]+>/g,"");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};

/* ---------- subjects ---------- */
// keep only plain formatting tags in uploaded text (it is shared with everyone through the database)
const san=h=>esc(h==null?"":h).replace(/&lt;(\/?)(b|i|em|strong|u|br|sub|sup)\s*\/?&gt;/gi,"<$1$2>");
const subjName=()=>sub===BASE?BASE_NAME:(subjects[sub]||{}).name||"Subject";
const subjList=()=>[{id:BASE,name:BASE_NAME},...Object.values(subjects).filter(x=>x&&!x.del&&x.json).sort((a,b)=>a.name.localeCompare(b.name))];
// check an uploaded subject file and return its clean form, or throw an Error listing what is wrong
function readSubject(text){
  text=String(text||"").replace(/^\uFEFF/,"").trim().replace(/^```[a-z]*\s*/i,"").replace(/```\s*$/,"").trim();
  let d;try{d=JSON.parse(text)}catch(e){throw new Error("This isn't valid JSON ("+e.message+"). Ask Claude to send the file again, as plain JSON.")}
  const errs=[],bad=(at,m)=>{if(errs.length<8)errs.push(at+": "+m)},str=v=>typeof v==="string"&&v.trim()!=="";
  if(!d||typeof d!=="object"||Array.isArray(d))throw new Error("The file should be one JSON object with name, weeks, concepts and tests.");
  const name=str(d.name)?d.name.trim().slice(0,60):"";if(!name)bad("name","missing");
  const weeks={};if(d.weeks&&typeof d.weeks==="object")for(const[k,v]of Object.entries(d.weeks)){const n=+k;if(Number.isInteger(n)&&n>=0&&n<1000&&str(v))weeks[n]=v.trim().slice(0,80);else bad("weeks."+k,"keys are lecture numbers, values are short topic names")}
  const wk=(v,at)=>{const n=+v;if(!Number.isInteger(n)||n<0||n>=1000){bad(at,"\"week\" must be a lecture number");return 0}if(!(n in weeks))weeks[n]="Lecture "+n;return n};
  const opts=(o,at)=>{if(!Array.isArray(o)||o.length<2||o.length>6||!o.every(str)){bad(at,"\"options\" needs 2–6 answers, the correct one first");return null}return o.map(x=>x.trim())};
  const concepts=[],titles=new Set();
  (Array.isArray(d.concepts)?d.concepts:d.concepts==null?[]:(bad("concepts","must be a list"),[])).forEach((c,i)=>{const at=`concepts[${i}]`;
    if(!c||typeof c!=="object"){bad(at,"not an object");return}
    if(!str(c.title)){bad(at,"missing title");return}const title=c.title.trim().slice(0,120);
    if(titles.has(title.toLowerCase())){bad(at,`duplicate title “${title}”`);return}titles.add(title.toLowerCase());
    if(!str(c.definition))bad(at,"missing definition");
    const quiz=(Array.isArray(c.quiz)?c.quiz:[]).map((q,j)=>{const o=q&&opts(q.options,`${at}.quiz[${j}]`);if(!q||!str(q.q)){bad(`${at}.quiz[${j}]`,"missing \"q\"");return null}return o&&{q:q.q.trim(),options:o}}).filter(Boolean);
    concepts.push({week:wk(c.week,at),title,definition:String(c.definition||""),example:str(c.example)?c.example:"",hook:str(c.hook)?c.hook:"",quiz});
  });
  const tests=[],ids=new Set(["drill"]);
  (Array.isArray(d.tests)?d.tests:d.tests==null?[]:(bad("tests","must be a list"),[])).forEach((t,i)=>{const at=`tests[${i}]`;
    if(!t||typeof t!=="object"){bad(at,"not an object");return}
    let id=String(t.id||"").toLowerCase().replace(/[^a-z0-9_-]/g,"").slice(0,24)||"t"+(i+1);while(ids.has(id))id+="x";ids.add(id);
    const type=t.type==="tf"?"tf":t.type==="mc"||t.type==null?"mc":(bad(at,"\"type\" must be \"mc\" or \"tf\""),"mc");
    const qs=(Array.isArray(t.questions)?t.questions:[]).map((q,j)=>{const aq=`${at}.questions[${j}]`;if(!q||typeof q!=="object"){bad(aq,"not an object");return null}
      if(type==="mc"){if(!str(q.q)){bad(aq,"missing \"q\"");return null}const o=opts(q.options,aq);return o&&{week:wk(q.week,aq),q:q.q.trim(),options:o,explain:str(q.explain)?q.explain.trim():""}}
      const ss=(Array.isArray(q.statements)?q.statements:[]).filter(s=>s&&str(s.text)).map(s=>({text:s.text.trim(),isTrue:s.isTrue===true||s.isTrue===1,correction:str(s.correction)?s.correction.trim():""}));
      if(ss.length<2){bad(aq,"needs \"statements\": a list of {text, isTrue, correction}");return null}
      return{week:wk(q.week,aq),lead:str(q.lead)?q.lead.trim():"Which statements are false?",statements:ss}}).filter(Boolean);
    if(!qs.length){bad(at,"has no usable questions");return}
    tests.push({id,title:str(t.title)?t.title.trim().slice(0,80):"Test "+(i+1),sub:str(t.sub)?t.sub.trim().slice(0,160):"",type,questions:qs});
  });
  if(!concepts.length&&!tests.length)bad("file","has no concepts and no tests");
  if(errs.length)throw new Error("The file has problems:\n• "+errs.join("\n• "));
  return{format:"study-subject",version:1,name,weeks,concepts,tests};
}
// clean subject → the app's own shapes (the same as data/log.js and data/tests.js)
function buildSubject(d,date){
  const log=[],qz={};
  d.concepts.forEach(c=>{const t=san(c.title);log.push([c.week,t,"asked","",san(c.definition),san(c.example),san(c.hook),date]);if(c.quiz.length)qz[t]=c.quiz.map(q=>[san(q.q),q.options.map(san)])});
  const tests=d.tests.map(t=>({id:t.id,title:t.title,sub:t.sub,type:t.type,Q:t.questions.map(q=>t.type==="mc"?[q.week,q.q,q.options,q.explain]:[q.week,q.lead,q.statements.map(s=>[s.text,s.isTrue?1:0,s.correction])])}));
  return{weeks:d.weeks,log,qz,tests};
}
const subjId=name=>{let id=String(name).toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g,"").slice(0,16)||"s"+Date.now().toString(36);if(id===BASE)id+="2";return id};
function useSubject(s){
  let b=null;
  if(s!==BASE){const r=subjects[s];try{if(r&&!r.del)b=buildSubject(readSubject(r.json),new Date(+r.at||Date.now()).toISOString().slice(0,10))}catch(e){b=null}}
  if(!b){s=BASE;b=CP_BASE}
  sub=s;WEEKS=b.weeks;LOG=b.log;QZ=b.qz;TESTS=b.tests;
  const h=$("subjn");if(h)h.textContent=subjName();document.title=subjName()+" Study";
  const tl=$("tablog");if(tl)tl.textContent=sub===BASE?"Mistakes Log":"Study log";
}
useSubject(sub);
loadState();

/* ---------- questions ---------- */
// normalised question: {k:"mc"|"tf", ref, src, w, t, o|s, ex}; text is HTML-safe
function getQ(ref){
  const [tid,ix]=String(ref).split(":"),T=TESTS.find(t=>t.id===tid),q=T&&T.Q[+ix];if(!q)return null;
  return T.type==="mc"?{k:"mc",ref,src:T.title,w:q[0],t:esc(q[1]),o:q[2].map(esc),ex:esc(q[3])}
                      :{k:"tf",ref,src:T.title,w:q[0],t:esc(q[1]),s:q[2].map(s=>[esc(s[0]),s[1],s[2]?esc(s[2]):""])};
}
const conceptQs=c=>{const e=LOG.find(x=>x[1]===c);return(QZ[c]||[]).map(q=>({k:"mc",ref:null,concept:c,src:"Mistakes Log",w:e?e[0]:0,t:q[0],o:q[1],ex:`From your Mistakes Log card “${c}”.`}))};
const item=q=>({q,ord:shuf((q.k==="mc"?q.o:q.s).map((_,i)=>i)),a:q.k==="mc"?null:[],chk:false});
const isOk=it=>it.q.k==="mc"?it.a===0:it.q.s.every((s,k)=>(!s[1])===it.a.includes(k));
const answered=it=>it.chk;

function qBody(it){
  const q=it.q,c=it.chk;let opts;
  if(q.k==="mc"){
    opts=it.ord.map(o=>{let cl="";if(c){if(o===0)cl="right";else if(o===it.a)cl="wrong"}return`<button class="opt ${cl}" data-o="${o}" ${c?"disabled":""}><span class="t">${q.o[o]}</span></button>`}).join("");
  }else{
    opts=it.ord.map(k=>{const s=q.s[k],on=it.a.includes(k);let cl="",tag="",note="";
      if(c){if(!s[1]&&on)cl="right";else if(!s[1])cl="miss";else if(on)cl="wrong";tag=`<span class="tf ${s[1]?"ist":"isf"}">${s[1]?"True":"False"}</span>`;if(!s[1])note=`<small>${s[2]}</small>`}
      return`<button class="opt ${cl}" data-s="${k}" aria-pressed="${on}" ${c?"disabled":""}><span class="t">${s[0]}${note}</span>${tag}</button>`}).join("");
  }
  let fb="";
  if(c){const ok=isOk(it);
    if(q.k==="mc")fb=`<div class="fb ${ok?"":"no"}"><strong>${ok?"Correct.":"Not quite. Correct answer: "+q.o[0]}</strong>${q.ex}</div>`;
    else{const nf=q.s.filter(s=>!s[1]).length;fb=`<div class="fb ${ok?"":"no"}"><strong>${ok?"All correct.":"Not all correct."}</strong>There ${nf===1?"was 1 false statement":"were "+nf+" false statements"}. Green = false and caught, dashed red = false and missed, solid red = true but flagged.</div>`}
  }
  return`<p class="qt" id="mq">${q.t}</p>${q.k==="tf"?`<p class="hint">Select every false statement, then press Check.</p>`:""}<div class="opts">${opts}</div>${fb}`;
}
// record an answer in the shared log: wrong test questions go in, right ones come out
function record(it){
  const r=it.q.ref;if(!r)return;
  missed=missed.filter(x=>x!==r);if(!isOk(it))missed.push(r);
}

/* ---------- tabs ---------- */
let tab=ld("cp-tab","log");
const TABS=["log","tests","notes","stats"];
function setTab(t){if(!TABS.includes(t))t="log";tab=t;sv("cp-tab",t);TABS.forEach(x=>$("tab"+x).setAttribute("aria-selected",t===x));$("tools").hidden=t!=="log";$("app").hidden=t!=="log";$("tapp").hidden=t!=="tests";$("napp").hidden=t!=="notes";$("sapp").hidden=t!=="stats";t==="log"?draw():t==="tests"?drawT():t==="notes"?drawN():drawS()}
function sumLine(){$("whon").textContent=pname();const nk=L().filter(e=>known.includes(e[1])).length;$("sum").textContent=`${L().length-nk} to learn · ${nk} known · ${missed.length} missed questions`}

/* ---------- Mistakes Log ---------- */
let view="learn",cur=null;
function items(){
  const t=$("q").value.trim().toLowerCase(),s=$("sort").value;
  if(view==="tests"){
    let es=missed.map((r,i)=>({r,q:getQ(r),i})).filter(x=>!t||strip([x.q.t,x.q.ex||"",(x.q.o||[]).join(" "),(x.q.s||[]).map(s=>s[0]+" "+s[2]).join(" "),x.q.src,WEEKS[x.q.w]].join(" ")).toLowerCase().includes(t));
    es.sort(s==="az"?(a,b)=>strip(a.q.t).localeCompare(strip(b.q.t)):s==="wk"?(a,b)=>a.q.w-b.q.w||a.i-b.i:(a,b)=>b.i-a.i);
    return es.map(x=>({id:x.r,q:x.q}));
  }
  let es=L().map((e,i)=>({e,i})).filter(({e})=>(view==="known")===known.includes(e[1])).filter(({e})=>!t||strip([e[1],e[4],e[5],e[6],WEEKS[e[0]]].join(" ")).toLowerCase().includes(t));
  es.sort(s==="az"?(a,b)=>a.e[1].localeCompare(b.e[1]):s==="wk"?(a,b)=>a.e[0]-b.e[0]||a.i-b.i:(a,b)=>b.e[7].localeCompare(a.e[7])||b.i-a.i);
  return es.map(x=>({id:x.i,e:x.e}));
}
function draw(){
  sumLine();
  const nk=L().filter(e=>known.includes(e[1])).length;
  $("seg").innerHTML=[["learn",`To learn ${L().length-nk}`],["known",`Known ${nk}`],["tests",`Missed in tests ${missed.length}`]].map(([k,l])=>`<button data-v="${k}" aria-pressed="${view===k}">${l}</button>`).join("");
  const es=items();
  if(cur===null||!es.some(x=>x.id===cur))cur=es.length?es[0].id:null;
  $("list").innerHTML=es.map(x=>x.e?`<button class="item" data-i="${x.id}" aria-current="${x.id===cur}"><b>${x.e[1]}</b><span>Lecture ${x.e[0]} · ${WEEKS[x.e[0]]}</span></button>`
    :`<button class="item" data-i="${x.id}" aria-current="${x.id===cur}"><b class="clip">${x.q.t}</b><span>Lecture ${x.q.w} · ${esc(x.q.src)}</span></button>`).join("")
    ||`<p class="empty">${$("q").value?"No matches.":view==="known"?"Nothing marked as known yet.":view==="tests"?"No missed test questions. Wrong answers from the Tests tab land here.":L().length?"Everything is marked as known.":"This profile's log starts empty. Questions you get wrong in the Tests tab land in Missed in tests."}</p>`;
  if(cur===null){$("detail").innerHTML=`<div class="paper"><p class="tag">${view==="known"?"Cards you mark with “I know this” appear here, and you can bring them back any time.":view==="tests"?"Every question you get wrong in a test is saved here with the right answer. Answer it right later (here or in any test) and it leaves the list.":"Nothing to show."}</p></div>`;return}
  const pos=es.findIndex(x=>x.id===cur),nav=`<div class="nav"><button id="prev" ${pos<=0?"disabled":""}>‹ Previous</button><button id="next" ${pos>=es.length-1?"disabled":""}>Next ›</button></div>`;
  if(view==="tests"){
    const q=getQ(cur);
    const body=q.k==="mc"?`<div class="sec"><h3>Correct answer</h3><p>${q.o[0]}</p></div><div class="sec hook"><h3>Why</h3><p>${q.ex}</p></div>`
      :`<div class="sec"><h3>Statements</h3><ul class="stl">${q.s.map(s=>`<li><span class="tf ${s[1]?"ist":"isf"}">${s[1]?"True":"False"}</span><span>${s[0]}${s[1]?"":`<small>${s[2]}</small>`}</span></li>`).join("")}</ul></div>`;
    $("detail").innerHTML=`<div class="paper"><button class="back" id="back">‹ All items</button><div class="meta"><span class="tag">Lecture ${q.w} · ${WEEKS[q.w]} · ${esc(q.src)}</span><button class="act" id="retry">↻ Retry this question</button></div><h2 class="q">${q.t}</h2>${body}${nav}</div><p class="note">Answer it right once and it leaves this list. Saved in this browser.</p>`;
    return;
  }
  const e=LOG[cur],k=known.includes(e[1]);
  $("detail").innerHTML=`<div class="paper"><button class="back" id="back">‹ All concepts</button><div class="meta"><span class="tag">Lecture ${e[0]} · ${WEEKS[e[0]]}</span><button class="act${k?" on":""}" id="kn">${k?"↩ Bring back":"✓ I know this (quiz)"}</button></div><h2>${e[1]}</h2><div class="sec"><h3>Definition</h3><p>${e[4]}</p></div><div class="sec"><h3>Example</h3><p>${e[5]}</p></div><div class="sec hook"><h3>Remember it</h3><p>${e[6]}</p></div>${nav}</div><p class="note">Your “known” marks are saved in this browser.</p>`;
}
function toggle(c){const es=items(),p=es.findIndex(x=>x.id===cur),nx=es[p+1]||es[p-1];known=known.includes(c)?known.filter(x=>x!==c):[...known,c];saveAll();cur=nx?nx.id:null;draw()}
function go(d){const es=items(),p=es.findIndex(x=>x.id===cur);const n=es[p+d];if(n){cur=n.id;draw();$("detail").scrollTop=0;const el=document.querySelector(`#list .item[data-i="${CSS.escape(String(cur))}"]`);el&&el.scrollIntoView({block:"nearest"})}}

/* ---------- modal quiz (concept proof, or retry one missed question) ---------- */
let mq=null;
function openModal(kind,key){
  const qs=kind==="concept"?conceptQs(key):[getQ(key)];
  mq={kind,key,k:0,its:qs.map(item)};$("ov").hidden=false;drawM();
}
function closeModal(){mq=null;$("ov").hidden=true;const k=$("kn")||$("retry");k&&k.focus()}
function drawM(){
  const m=$("modal"),n=mq.its.length,title=mq.kind==="concept"?mq.key:"Retry";
  const pips=`<span class="pips">${mq.its.map((it,i)=>`<i class="${!it.chk?(i===mq.k?"cur":""):isOk(it)?"ok":"bad"}"></i>`).join("")}</span>`;
  if(mq.k>=n){
    const r=mq.its.filter(isOk).length,pass=r===n;
    if(mq.kind==="concept"){
      m.innerHTML=`<div class="mt"><span>${title}</span>${pips}</div><p class="res" id="mq">${r}/${n}</p><p class="msg">${pass?"All correct. You can move it to Known.":"Not yet. It stays in To learn so you can review it first."}</p>${pass?"":`<div class="opts" style="margin-top:14px">${mq.its.filter(it=>!isOk(it)).map(it=>`<div class="opt right" style="cursor:default"><span class="t"><b>${it.q.t}</b><br>${it.q.o[0]}</span></div>`).join("")}</div>`}<div class="mf">${pass?`<span></span><button class="mb pri" id="qmark">Mark as known</button>`:`<button class="mb" id="qclose">Back to the concept</button><button class="mb pri" id="qretry">Try again</button>`}</div>`;
    }else{
      m.innerHTML=`<div class="mt"><span>Retry</span>${pips}</div><p class="res" id="mq">${pass?"Got it.":"Not yet."}</p><p class="msg">${pass?"It leaves your missed list.":"It stays in your missed list."}</p><div class="mf"><span></span><button class="mb pri" id="qclose">Done</button></div>`;
    }
    m.querySelector(".mb.pri").focus();return;
  }
  const it=mq.its[mq.k],last=mq.k===n-1;
  m.innerHTML=`<div class="mt"><span>${mq.kind==="concept"?"Prove it: "+title:"Retry · Lecture "+it.q.w}</span>${pips}</div>${qBody(it)}<div class="mf"><button class="mb" id="qcancel">Cancel</button>${it.chk?`<button class="mb pri" id="qnext">${last?"See result":"Next"}</button>`:it.q.k==="tf"?`<button class="mb pri" id="qcheck" ${it.a.length?"":"disabled"}>Check</button>`:""}</div>`;
  const f=m.querySelector(it.chk?"#qnext":".opt");f&&f.focus();
}
function finishModal(){
  if(mq.kind==="retry"){mq.its.forEach(record);saveAll()}
}

/* ---------- Tests ---------- */
let tsel=ld("cp-tsel","drill"),tview="intro";  // intro | run
if(tsel!=="drill"&&!TESTS.some(t=>t.id===tsel))tsel="drill";
function drillItems(){
  const m=shuf(missed).map(getQ).filter(Boolean);
  const c=shuf(L().filter(e=>!known.includes(e[1])&&QZ[e[1]]).map(e=>shuf(conceptQs(e[1]))[0]));
  return [...m,...c].slice(0,Math.max(20,m.length)).map(item);
}
const tinfo=id=>id==="drill"?{id,title:"Mistakes drill",sub:"Your missed test questions plus one question for each concept you're still learning. Built fresh every time.",type:"mix"}:TESTS.find(t=>t.id===id);
function lastScore(id){const h=hist(id);return h.length?h[h.length-1]:null}
function drawT(){
  sumLine();
  const nL=L().filter(e=>!known.includes(e[1])&&QZ[e[1]]).length;
  const row=(id,t,sub)=>`<button class="item" data-t="${id}" aria-current="${tsel===id}"><b>${t}</b><span>${sub}</span></button>`;
  const ls=id=>{const l=lastScore(id),live=run&&run.id===id&&!run.done;return live?"In progress":l?`Last: ${l.s}/${l.n} · ${l.d}`:"Not taken yet"};
  $("tlist").innerHTML=`<p class="lh">FROM YOUR LOG</p>`+row("drill","Mistakes drill",run&&run.id==="drill"&&!run.done?"In progress":`${missed.length} missed questions · ${nL} concepts`)
    +`<p class="lh">PRACTICE TESTS</p>`+TESTS.map(t=>row(t.id,esc(t.title),ls(t.id))).join("");
  const T=tinfo(tsel),d=$("tdetail");
  if(run&&run.id===tsel&&tview==="run"){drawRun();return}
  const h=hist(tsel).slice(-5).reverse();
  const live=run&&!run.done;
  const n=tsel==="drill"?Math.min(Math.max(20,missed.length),missed.length+nL):T.Q.length;
  d.innerHTML=`<div class="paper"><button class="back" id="tback">‹ All tests</button><p class="tag">${tsel==="drill"?"Built from your Mistakes Log":T.type==="tf"?"Select the false statements":"Multiple choice"} · ${n} questions</p><h2>${esc(T.title)}</h2><p>${esc(T.sub)}.</p>
  <div class="sec"><h3>How it links to your log</h3><p>Every question you get wrong goes into <b>Mistakes Log → Missed in tests</b> with the right answer. Get it right later, in any test or with Retry, and it leaves the list.</p></div>
  ${h.length?`<div class="sec"><h3>Recent scores</h3><ul class="hist">${h.map(x=>`<li>${x.d}: ${x.s}/${x.n}${x.old?" (before the app)":""}</li>`).join("")}</ul></div>`:""}
  <div class="nav">${run&&run.id===tsel&&!run.done?`<button class="pri" id="tresume">Continue (${run.its.filter(answered).length}/${run.its.length})</button><button id="tstart">Start over</button>`:`<span class="tag">${live?`Starting replaces your unfinished “${esc(run.title)}”.`:""}</span><button class="pri" id="tstart" ${n?"":"disabled"}>${n?"Start":"Nothing to drill yet"}</button>`}</div></div>`;
}
function startRun(id){
  const T=tinfo(id);
  const its=id==="drill"?drillItems():T.Q.map((_,i)=>item(getQ(id+":"+i)));
  run={id,title:T.title,its,cur:0,done:false};tview="run";saveAll();drawT();$("tdetail").scrollTop=0;
}
function drawRun(){
  const d=$("tdetail"),n=run.its.length;
  if(run.done){drawResults();return}
  const it=run.its[run.cur],na=run.its.filter(answered).length;
  const dots=`<div class="pdots" aria-label="Questions">${run.its.map((x,i)=>`<button class="pd ${x.chk?(isOk(x)?"ok":"bad"):""} ${i===run.cur?"cur":""}" data-p="${i}" aria-label="Question ${i+1}"></button>`).join("")}</div>`;
  const right=!it.chk?(it.q.k==="tf"?`<button class="pri" id="tcheck" ${it.a.length?"":"disabled"}>Check</button>`:`<span></span>`):na===n?`<button class="pri" id="tfin">See results</button>`:`<button class="pri" id="tnext">Next</button>`;
  d.innerHTML=`<div class="paper"><button class="back" id="tback">‹ All tests</button><div class="meta"><span class="tag">${esc(run.title)} · Lecture ${it.q.w} · ${WEEKS[it.q.w]||""}</span><span class="tag">${run.cur+1} of ${n} · ${na} answered</span></div>${dots}${qBody(it)}<div class="nav"><button id="tprev" ${run.cur===0?"disabled":""}>‹ Back</button>${right}</div></div><p class="note">Progress is saved in this browser, so you can leave and come back.</p>`;
}
function drawResults(){
  const its=run.its,n=its.length,r=its.filter(isOk).length;
  const wks=[...new Set(its.map(x=>x.q.w))].sort((a,b)=>a-b);
  const rows=wks.map(w=>{const xs=its.filter(x=>x.q.w===w),k=xs.filter(isOk).length,p=k/xs.length;return`<div class="row"><span>L${w} ${WEEKS[w]}</span><div class="rb"><i style="width:${p*100}%;background:${p>=1?"#2ea043":p>=.67?"var(--gold)":"var(--red)"}"></i></div><span>${k}/${xs.length}</span></div>`}).join("");
  const wrong=its.filter(x=>!isOk(x));
  const ml=wrong.map(x=>x.q.k==="mc"?`<li><b>L${x.q.w}:</b> ${x.q.t}<br><em>${x.q.o[0]}</em></li>`:`<li><b>L${x.q.w}:</b> ${x.q.t}<br>${x.q.s.filter(s=>!s[1]).map(s=>`False: ${s[0]}<br><em>${s[2]}</em>`).join("<br>")}</li>`).join("");
  const added=wrong.filter(x=>x.q.ref).length,fromLog=wrong.filter(x=>x.q.concept).map(x=>x.q.concept);
  $("tdetail").innerHTML=`<div class="paper"><button class="back" id="tback">‹ All tests</button><p class="tag">${esc(run.title)} · results</p><p class="big">${r}/${n}</p><p>${Math.round(r/n*100)}%. ${added?`<b>${added}</b> question${added>1?"s":""} saved to <b>Missed in tests</b> in your log.`:"Nothing new for your log."}${fromLog.length?` Still shaky on: ${[...new Set(fromLog)].map(esc).join(", ")}.`:""}</p>
  <div class="nav" style="justify-content:flex-start"><button class="pri" id="tagain">Retake</button>${added?`<button id="tgolog">Open missed questions</button>`:""}<button id="tcopy">Copy results</button></div><p class="tag" id="tcmsg" aria-live="polite"></p>
  <div class="sec"><h3>By lecture</h3><div class="rows">${rows}</div></div>${ml?`<div class="sec"><h3>What you missed</h3><ul class="ml">${ml}</ul></div>`:""}</div>`;
}
function finishRun(){
  run.done=true;run.its.forEach(record);
  (scores[run.id]=scores[run.id]||[]).push({d:today(),s:run.its.filter(isOk).length,n:run.its.length});
  saveAll();drawT();$("tdetail").scrollTop=0;
}
function summary(){
  const its=run.its,wks=[...new Set(its.map(x=>x.q.w))].sort((a,b)=>a-b);
  const lines=wks.map(w=>{const xs=its.filter(x=>x.q.w===w);return`L${w} ${WEEKS[w]}: ${xs.filter(isOk).length}/${xs.length}`});
  const m=its.filter(x=>!isOk(x)).map(x=>`- L${x.q.w}: ${strip(x.q.t)}`);
  return`${run.title} results: ${its.filter(isOk).length}/${its.length}\n${lines.join("\n")}${m.length?"\nMissed:\n"+m.join("\n"):""}`;
}

/* ---------- Stats ---------- */
// results from before this app existed (taken as separate pages)
const PAST={diag:[{d:"2026-12-06",s:15,n:30,old:1}],w25a:[{d:"2026-12-06",s:20,n:24,old:1}],w25b:[{d:"2026-12-06",s:16,n:24,old:1}]};
const hist=id=>scores[id]||[];
const imported=()=>Object.values(scores).some(h=>h.some(x=>x.old));
function mastery(){
  const last={};alog.forEach(a=>{if(a.r)last[a.r]=a.ok});
  const allQ=[];TESTS.forEach(T=>T.Q.forEach((q,i)=>allQ.push({r:T.id+":"+i,w:q[0]})));
  return Object.keys(WEEKS).map(Number).map(w=>{
    const cs=L().filter(e=>e[0]===w),ck=cs.filter(e=>known.includes(e[1])).length;
    const qs=allQ.filter(q=>q.w===w),qm=qs.filter(q=>last[q.r]===true&&!missed.includes(q.r)).length;
    return{w,ct:cs.length,ck,qt:qs.length,qm,tot:cs.length+qs.length,got:ck+qm};
  });
}
const pct=(a,b)=>b?Math.round(a/b*100):0;
// owner only: how everyone else is doing
function othersBox(){
  const E=sync.everyone();
  const rows=E.map(x=>{const acc=x.n?pct(x.ok,x.n):null,T=x.lastT&&tinfo(x.lastT.id);
    return`<div class="orow"><div class="srow ${acc!==null&&acc<60?"lo":""}"><span>${esc(x.name)}</span><div class="rb"><i style="width:${acc||0}%"></i></div><span>${acc===null?"no answers yet":acc+"% right · "+x.n+" answers"}</span></div>
    <p class="muted">${x.tests} test${x.tests===1?"":"s"} finished${T?` · last: ${esc(T.title)} ${+x.lastT.s||0}/${+x.lastT.n||0}`:""} · ${x.missed} open mistake${x.missed===1?"":"s"}${x.known?` · ${x.known} concepts known`:""}${x.lastDay?` · active ${esc(x.lastDay)}`:""}</p></div>`}).join("");
  return`<section class="box"><h3>Everyone's progress</h3><div class="in">${rows||`<p class="muted">No other profiles yet. Friends add theirs with the profile button at the top.</p>`}<p class="muted" style="margin-top:10px">${sync.on()?"Live from the shared database.":"From this browser only. Friends' progress on their own devices shows up once sync works."} Only you see this.</p></div></section>`;
}
function drawS(){
  sumLine();
  const n=alog.length,ok=alog.filter(a=>a.ok).length,nk=L().filter(e=>known.includes(e[1])).length;
  const runs=Object.values(scores).reduce((a,h)=>a+h.length,0);
  const days=new Set(alog.map(a=>a.d));let streak=0;{const d=new Date();for(;;){const s=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;if(days.has(s)){streak++;d.setDate(d.getDate()-1)}else break}}
  const tile=(l,v,s)=>`<div class="tile"><small>${l}</small><b>${v}</b><span>${s}</span></div>`;
  const M=mastery(),mt=M.reduce((a,x)=>a+x.tot,0),mg=M.reduce((a,x)=>a+x.got,0),qT=M.reduce((a,x)=>a+x.qt,0),qM=M.reduce((a,x)=>a+x.qm,0);
  const tiles=tile("Overall mastery",pct(mg,mt)+"%",`${mg} of ${mt} items`)+tile("Questions answered",n,`${days.size} study day${days.size===1?"":"s"}`)+tile("Accuracy",n?pct(ok,n)+"%":"–",`${ok} right · ${n-ok} wrong`)+tile("Concepts known",`${nk}/${L().length}`,`${pct(nk,L().length)}% of the log`)+tile("Questions mastered",`${qM}/${qT}`,"last answer right")+tile("Missed questions open",missed.length,"waiting in your log")+tile("Tests finished",runs,`streak: ${streak} day${streak===1?"":"s"}`);
  // by lecture
  const wk=Object.keys(WEEKS).map(Number).map(w=>{const xs=alog.filter(a=>a.w===w),k=xs.filter(a=>a.ok).length;return{w,n:xs.length,k,p:xs.length?k/xs.length:null}});
  const byL=wk.map(x=>`<div class="srow ${x.p!==null&&x.p<.6?"lo":""}" title="Lecture ${x.w}: ${x.k} of ${x.n} right"><span>L${x.w} ${WEEKS[x.w]}</span><div class="rb"><i style="width:${x.p===null?0:x.p*100}%"></i></div><span>${x.n?pct(x.k,x.n)+"% · "+x.k+"/"+x.n:"no answers"}</span></div>`).join("");
  const weak=wk.filter(x=>x.n>=3).sort((a,b)=>a.p-b.p).slice(0,3).filter(x=>x.p<.8);
  // last 14 days
  const dd=[];for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const s=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;const xs=alog.filter(a=>a.d===s);dd.push({s,lab:d.getDate()+"."+(d.getMonth()+1)+".",n:xs.length,k:xs.filter(a=>a.ok).length})}
  const mx=Math.max(1,...dd.map(x=>x.n));
  const cols=`<div class="cols">${dd.map(x=>`<div title="${x.lab}: ${x.n} answers, ${x.k} right"><i style="height:${x.n/mx*100}%"></i></div>`).join("")}</div><div class="cx">${dd.map(x=>`<span>${x.lab}</span>`).join("")}</div>`;
  // test history
  const ids=["drill",...TESTS.map(t=>t.id)];
  const th=ids.map(id=>{const h=hist(id),T=tinfo(id);if(!h.length)return`<div class="trow"><span><b>${esc(T.title)}</b><br><span class="muted">not taken yet</span></span><span></span><span class="v muted">–</span></div>`;
    const best=Math.max(...h.map(x=>x.s/x.n)),l=h[h.length-1];
    return`<div class="trow"><span><b>${esc(T.title)}</b><br><span class="muted">${h.length} attempt${h.length>1?"s":""} · best ${pct(best,1)}%</span></span><span class="th" aria-label="Score history">${h.slice(-10).map(x=>`<i style="height:${Math.max(4,x.s/x.n*100)}%" title="${x.d}: ${x.s}/${x.n}${x.old?" (before the app)":""}"></i>`).join("")}</span><span class="v">${l.s}/${l.n}<br><span class="muted">${pct(l.s,l.n)}% last</span></span></div>`}).join("");
  // most-missed questions
  const cnt={};alog.filter(a=>!a.ok&&a.r).forEach(a=>cnt[a.r]=(cnt[a.r]||0)+1);
  const top=Object.entries(cnt).filter(([r])=>getQ(r)).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const cc={};alog.filter(a=>!a.ok&&a.c).forEach(a=>cc[a.c]=(cc[a.c]||0)+1);
  const topc=Object.entries(cc).sort((a,b)=>b[1]-a[1]).slice(0,6);
  $("sapp").innerHTML=`<div class="sw"><div class="tiles">${tiles}</div>
  ${n?"":`<p class="muted">No answers recorded in this app yet. Per-answer stats start counting from now: every answer in a test, the drill, a retry or an “I know this” quiz is saved in this browser.</p>`}
  ${isOwner(pid)?othersBox():""}
  <section class="box"><h3>Overall learning by lecture</h3><div class="in">${M.map(x=>`<div class="srow wide" title="Lecture ${x.w}: ${x.ck}/${x.ct} concepts known, ${x.qm}/${x.qt} test questions mastered"><span>L${x.w} ${WEEKS[x.w]}</span><div class="rb"><i style="width:${x.tot?x.got/x.tot*100:0}%;background:${x.tot&&x.got/x.tot>=.8?"#2ea043":"#9a9a9a"}"></i></div><span>${pct(x.got,x.tot)}% · ${x.ck}/${x.ct} concepts · ${x.qm}/${x.qt} questions</span></div>`).join("")}<p class="muted" style="margin-top:10px">Mastery = concepts you've marked as known (passed the 3-question quiz) plus test questions whose last answer was right and that aren't in your missed list. Green = 80% or more.</p></div></section>
  <div class="two"><section class="box"><h3>Accuracy by lecture</h3><div class="in">${byL}${weak.length?`<p class="muted" style="margin-top:10px">Weakest: ${weak.map(x=>`L${x.w} ${WEEKS[x.w]} (${pct(x.k,x.n)}%)`).join(", ")}. Red = under 60%.</p>`:`<p class="muted" style="margin-top:10px">Red bars = under 60% right.</p>`}</div></section>
  <section class="box"><h3>Answers in the last 14 days</h3><div class="in">${cols}<p class="muted" style="margin-top:10px">${dd.reduce((a,x)=>a+x.n,0)} answers in 14 days · today ${dd[13].n}</p></div></section></div>
  <div class="two"><section class="box"><h3>Test scores</h3><div class="in">${th}</div></section>
  <section class="box"><h3>Most missed</h3><div class="in">${top.length||topc.length?`<ul class="ql">${top.map(([r,c])=>`<li><span>${getQ(r).t}</span><span>${c}×</span></li>`).join("")}${topc.map(([c,k])=>`<li><span>Concept quiz: ${esc(c)}</span><span>${k}×</span></li>`).join("")}</ul>`:`<p class="muted">Nothing missed yet.</p>`}</div></section></div>
  ${sub!==BASE||imported()||!L().length?"":`<section class="box"><h3>Earlier results</h3><div class="in"><p class="muted">Took the tests before this app existed? Add those scores to your history: Diagnostic 15/30, Weeks 2–5 test 20/24 and round 2 16/24 (6 Dec). Only adds to this browser.</p><div class="nav" style="justify-content:flex-start;margin-top:10px"><button id="simport">Add my earlier scores</button></div></div></section>`}<button class="reset" id="sreset">Reset stats</button></div>`;
}

/* ---------- Notes: only what you don't know yet ----------
   Concepts still in "To learn" + questions in "Missed in tests", grouped by lecture. They drop out as you learn them. */
let nopt=Object.assign({c:true,q:true,w:"all"},ld("cp-notes",{}));
const txt=h=>new DOMParser().parseFromString(String(h).replace(/<br\s*\/?>/gi," "),"text/html").body.textContent.replace(/\s+/g," ").trim();
function notesData(){
  const cs=L().filter(e=>!known.includes(e[1])),qs=missed.map(getQ).filter(Boolean);
  const ws=[...new Set([...cs.map(e=>e[0]),...qs.map(q=>q.w)])].sort((a,b)=>a-b);
  const w=nopt.w!=="all"&&ws.includes(+nopt.w)?+nopt.w:null;
  const gs=ws.filter(x=>w===null||x===w).map(x=>({w:x,cs:nopt.c?cs.filter(e=>e[0]===x):[],qs:nopt.q?qs.filter(q=>q.w===x):[]})).filter(g=>g.cs.length||g.qs.length);
  return{cs,qs,ws,w,gs,nc:gs.reduce((a,g)=>a+g.cs.length,0),nq:gs.reduce((a,g)=>a+g.qs.length,0)};
}
const falseS=q=>q.s.filter(s=>!s[1]);
function drawN(){
  sumLine();
  const D=notesData();
  const tools=`<div class="ntools"><label class="chk"><input type="checkbox" id="nc" ${nopt.c?"checked":""}> Concepts to learn <b>${D.cs.length}</b></label><label class="chk"><input type="checkbox" id="nq" ${nopt.q?"checked":""}> Missed questions <b>${D.qs.length}</b></label>
  <select id="nw" aria-label="Lecture"><option value="all">All lectures</option>${D.ws.map(w=>`<option value="${w}" ${D.w===w?"selected":""}>Lecture ${w} · ${WEEKS[w]||""}</option>`).join("")}</select>
  <span class="nsp"></span><button id="nprint" ${D.gs.length?"":"disabled"}>Print / PDF</button><button id="ndl" ${D.gs.length?"":"disabled"}>Download</button><button id="ncopy" ${D.gs.length?"":"disabled"}>Copy</button></div><p class="tag" id="nmsg" aria-live="polite"></p>`;
  const con=e=>`<div class="nc"><h4>${e[1]}</h4><p>${e[4]}</p>${e[5]?`<p><span class="nk">Example</span>${e[5]}</p>`:""}${e[6]?`<p class="nh"><span class="nk">Remember it</span>${e[6]}</p>`:""}</div>`;
  const que=q=>q.k==="mc"?`<div class="nq"><p class="nqq"><span class="nk">Missed question</span>${q.t}</p><p class="na">${q.o[0]}</p>${q.ex?`<p class="nx">${q.ex}</p>`:""}</div>`
    :`<div class="nq"><p class="nqq"><span class="nk">Missed true/false</span>${q.t}</p><ul class="nf">${falseS(q).map(s=>`<li><s>${s[0]}</s>${s[2]?`<span class="na">${s[2]}</span>`:""}</li>`).join("")}</ul><p class="nx">${falseS(q).length===1?"That one is false; the rest are true.":"Those are false; the rest are true."}</p></div>`;
  const body=D.gs.map(g=>`<section class="nl"><h3>Lecture ${g.w} · ${WEEKS[g.w]||""}</h3>${g.cs.map(con).join("")}${g.qs.map(que).join("")}</section>`).join("");
  const empty=!D.cs.length&&!D.qs.length?(L().length?"Nothing left to note: every concept is marked as known and no test question is missed. Well done.":"Nothing to note yet. Take a test: every question you get wrong shows up here as a note with the right answer.")
    :"Nothing selected. Tick concepts or missed questions above.";
  $("napp").innerHTML=`<div class="sw">${tools}<article class="paper nsheet"><p class="tag">${esc(subjName())} · ${today()}</p><h2>What I still need to learn</h2>
  <p class="muted">${D.gs.length?`${D.nc} concept${D.nc===1?"":"s"} · ${D.nq} missed question${D.nq===1?"":"s"}${D.w!==null?` · Lecture ${D.w} only`:""}. `:""}Only what you don't know yet: mark a concept as known or answer a question right and it leaves these notes.</p>
  ${body||`<p class="empty">${empty}</p>`}</article></div>`;
}
function notesText(){
  const D=notesData(),o=[`# What I still need to learn: ${txt(subjName())}`,`${today()} · ${D.nc} concepts · ${D.nq} missed questions`];
  D.gs.forEach(g=>{o.push("",`## Lecture ${g.w}: ${txt(WEEKS[g.w]||"")}`);
    g.cs.forEach(e=>{o.push("",`### ${txt(e[1])}`,txt(e[4]));if(e[5])o.push(`- Example: ${txt(e[5])}`);if(e[6])o.push(`- Remember it: ${txt(e[6])}`)});
    g.qs.forEach(q=>{o.push("",`**Missed question:** ${txt(q.t)}`);
      if(q.k==="mc"){o.push(`- Answer: ${txt(q.o[0])}`);if(q.ex)o.push(`- Why: ${txt(q.ex)}`)}
      else{falseS(q).forEach(s=>o.push(`- False: ${txt(s[0])}${s[2]?` → ${txt(s[2])}`:""}`));o.push("- The other statements are true.")}});
  });
  return o.join("\n")+"\n";
}
function notesMsg(t){const m=$("nmsg");if(m)m.textContent=t}
function downloadNotes(){
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([notesText()],{type:"text/markdown"}));
  a.download=`Notes - ${txt(subjName()).replace(/[\\/:*?"<>|]/g,"")} - ${today()}.md`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  notesMsg("Downloaded. Open it in any text editor, Notion or Obsidian.");
}
function copyNotes(){
  const t=notesText();
  navigator.clipboard.writeText(t).then(()=>notesMsg("Copied."),()=>{notesMsg("Copy was blocked. Select and copy this instead:");const pre=document.createElement("pre");pre.style.whiteSpace="pre-wrap";pre.textContent=t;$("nmsg").after(pre)});
}
document.addEventListener("change",ev=>{
  const id=ev.target.id;if(!["nc","nq","nw"].includes(id))return;
  if(id==="nc")nopt.c=ev.target.checked;if(id==="nq")nopt.q=ev.target.checked;if(id==="nw")nopt.w=ev.target.value;
  sv("cp-notes",nopt);drawN();const el=$(id);el&&el.focus();
});

/* ---------- events ---------- */
function pick(it,el,src){
  if(it.chk)return false;
  if(it.q.k==="mc"){it.a=+el.dataset.o;it.chk=true;logAns(it,src);return true}
  const k=+el.dataset.s,x=it.a.indexOf(k);x>=0?it.a.splice(x,1):it.a.push(k);return true;
}
document.addEventListener("click",ev=>{
  const tb=ev.target.closest(".tabs button");if(tb){setTab(tb.dataset.tab);return}
  // profiles
  if(ev.target.closest("#who")){openProf();return}
  if(ev.target.closest("#syncb")){sync.syncNow();return}
  // subjects
  if(ev.target.closest("#subj")){openSub();return}
  if(sm){
    if(ev.target.id==="ov"){closeSub();return}
    const sb=ev.target.closest("[data-sid]");if(sb){pickSubject(sb.dataset.sid);return}
    const b=ev.target.closest("button");if(!b)return;
    if(b.id==="sclose")closeSub();
    if(b.id==="scopy")copyPrompt();
    if(b.id==="sdl")downloadPrompt();
    if(b.id==="sup")$("sfile").click();
    if(b.id==="spaste"){smPaste=!smPaste;drawSub();if(smPaste)$("stext").focus()}
    if(b.id==="sdel")removeSubject(b);
    return;
  }
  if(pm){
    if(ev.target.id==="ov"){closeProf();return}
    const pb=ev.target.closest("[data-pid]");if(pb){pickProfile(pb.dataset.pid);return}
    const b=ev.target.closest("button");if(!b)return;
    if(b.id==="pclose")closeProf();
    if(b.id==="pwcancel"){pwFor=null;drawP()}
    if(b.id==="pchg"){pwMode=true;drawP()}
    if(b.id==="pwback"){pwMode=false;drawP()}
    if(b.id==="pwrm")savePassword(true);
    if(b.id==="pren")renameProfile();
    if(b.id==="pdel")deleteProfile(b);
    return;
  }
  // modal
  if(mq&&ev.target.closest("#modal")){
    const o=ev.target.closest(".opt");if(o&&!o.disabled){pick(mq.its[mq.k],o,mq.kind==="concept"?"concept":"retry");drawM();return}
    const b=ev.target.closest("button");if(!b)return;
    if(b.id==="qcheck"){const it=mq.its[mq.k];it.chk=true;logAns(it,"retry");drawM()}
    if(b.id==="qnext"){mq.k++;if(mq.k>=mq.its.length)finishModal();drawM()}
    if(b.id==="qcancel"){closeModal()}
    if(b.id==="qclose"){const wasRetry=mq.kind==="retry";closeModal();if(wasRetry){draw()}}
    if(b.id==="qmark"){const c=mq.key;closeModal();toggle(c)}
    if(b.id==="qretry"){openModal("concept",mq.key)}
    return;
  }
  // log
  const sb=ev.target.closest(".seg button");if(sb){view=sb.dataset.v;cur=null;$("app").classList.remove("open");draw();return}
  const li=ev.target.closest("#list .item");if(li){cur=view==="tests"?li.dataset.i:+li.dataset.i;$("app").classList.add("open");draw();$("detail").scrollTop=0;return}
  // tests list
  const ti=ev.target.closest("#tlist .item");if(ti){tsel=ti.dataset.t;sv("cp-tsel",tsel);tview=run&&run.id===tsel&&!run.done?"run":"intro";$("tapp").classList.add("open");drawT();$("tdetail").scrollTop=0;return}
  // running test
  if(run&&ev.target.closest("#tdetail")){
    const o=ev.target.closest(".opt");if(o&&!o.disabled){if(pick(run.its[run.cur],o,run.id)){saveAll();drawRun()}return}
    const p=ev.target.closest(".pd");if(p){run.cur=+p.dataset.p;drawRun();return}
  }
  const b=ev.target.closest("button");if(!b)return;
  switch(b.id){
    case"kn":{const c=LOG[cur][1];if(known.includes(c)||!QZ[c])toggle(c);else openModal("concept",c);break}
    case"retry":openModal("retry",cur);break;
    case"prev":go(-1);break;
    case"next":go(1);break;
    case"back":$("app").classList.remove("open");break;
    case"tback":$("tapp").classList.remove("open");tview="intro";drawT();break;
    case"tstart":startRun(tsel);break;
    case"tresume":tview="run";drawT();break;
    case"tcheck":{const it=run.its[run.cur];it.chk=true;logAns(it,run.id);saveAll();drawRun();break}
    case"tnext":{const nx=run.its.findIndex((x,i)=>i>run.cur&&!x.chk);run.cur=nx>=0?nx:run.its.findIndex(x=>!x.chk);saveAll();drawRun();$("tdetail").scrollTop=0;break}
    case"tprev":run.cur--;drawRun();break;
    case"tfin":finishRun();break;
    case"tagain":startRun(run.id);break;
    case"simport":Object.entries(PAST).forEach(([id,h])=>{scores[id]=[...h,...(scores[id]||[])]});saveAll();drawS();break;
    case"sreset":if(b.dataset.c){alog.forEach(a=>{if((a.v||dev)===dev)sync.ans(a.d)});alog=[];scores={};resetAt=Date.now();saveAll();drawS()}else{b.dataset.c=1;b.textContent="Click again to erase all stats (log and known marks stay)"}break;
    case"tgolog":view="tests";cur=null;setTab("log");break;
    case"nprint":window.print();break;
    case"ndl":downloadNotes();break;
    case"ncopy":copyNotes();break;
    case"tcopy":{const t=summary(),m=$("tcmsg");navigator.clipboard.writeText(t).then(()=>m.textContent="Copied. Paste it into the chat.",()=>{m.textContent="Copy was blocked. Select and copy this instead:";const pre=document.createElement("pre");pre.style.whiteSpace="pre-wrap";pre.textContent=t;m.after(pre)});break}
  }
});
$("q").addEventListener("input",()=>{cur=null;draw()});
$("sort").addEventListener("change",()=>{cur=null;draw()});
document.addEventListener("keydown",ev=>{
  if(sm){if(ev.key==="Escape")closeSub();return}
  if(pm){if(ev.key==="Escape")closeProf();return}
  if(mq){if(ev.key==="Escape")closeModal();return}
  if(ev.target.closest("input,select"))return;
  if(tab==="log"){if(ev.key==="ArrowDown"||ev.key==="ArrowRight"){ev.preventDefault();go(1)}if(ev.key==="ArrowUp"||ev.key==="ArrowLeft"){ev.preventDefault();go(-1)}return}
  if(run&&!run.done&&tview==="run"&&run.id===tsel){const it=run.its[run.cur],k="12345".indexOf(ev.key);
    if(k>=0&&!it.chk&&k<it.ord.length){const el=document.querySelectorAll("#tdetail .opt")[k];el&&el.click()}
    if(ev.key==="Enter"&&!ev.target.closest("button")){const b=$("tcheck")||$("tnext")||$("tfin");b&&!b.disabled&&b.click()}}
});
/* ---------- sync (falls back to this browser only) ----------
   Backend: on GitHub Pages / locally, the shared Firebase Firestore collection "cp" (everyone with the link shares the
   profile list); on claude.ai, the artifact's own db under data/users/<id> (the CSP blocks Firebase there).
   progress            {known, missed, scores, run (JSON string), resetAt, at}  newest "at" wins
   a-<day>-<dev>       {a:[answers]}  one doc per day per device, so devices never overwrite each other
   Other profiles: progress-<pid> and a-<pid>-<day>-<dev>. The profile list: profiles {list, at}.
   Uploaded subjects: subj-<sid> {id, name, json, by, at, del?}; progress in them: progress-<pid>~<sid>, a-<pid>~<sid>-<day>-<dev>. */
const FIREBASE={apiKey:"AIzaSyA6BCkspkg3gKepsUzsifaQcrOImLDd830",authDomain:"comparative-politics-cc069.firebaseapp.com",projectId:"comparative-politics-cc069",storageBucket:"comparative-politics-cc069.firebasestorage.app",messagingSenderId:"563821743881",appId:"1:563821743881:web:10cb0bf70e56437256cdd8"};
const sync=(()=>{
  let central=false;
  let col=null,busy=false,again=false,pend=false,ppend=false,timer=null,live=false,othersKey="",last=null,eKey="",subSeen=false,subErr="";
  const days=new Set(),spend=new Set();
  const st=t=>{$("sync").textContent=t;const b=$("syncb");b.title=(t||"Sync")+" · click to save and load everything now";b.dataset.s=t.startsWith("✓")?"ok":t.endsWith("…")?"busy":"off"};
  const own=a=>(a.v||dev)===dev;
  const fresh=a=>(a.t||0)>=resetAt;
  const scope=(id,s=sub)=>s===BASE?id:id+"~"+s;
  const pdocOf=(id,s=sub)=>s===BASE&&id==="main"?"progress":"progress-"+scope(id,s);
  const mineOf=(id,doc)=>sub===BASE&&id==="main"?/^a-\d{4}-/.test(doc):doc.startsWith(`a-${scope(id)}-`);
  const pdoc=()=>pdocOf(pid);
  const adoc=d=>sub===BASE&&pid==="main"?`a-${d}-${dev}`:`a-${scope(pid)}-${d}-${dev}`;
  const mine=doc=>mineOf(pid,doc);
  async function flush(){
    if(!col)return;if(busy){again=true;return}busy=true;
    try{
      if(ppend){ppend=false;await col.doc("profiles").set({list:profiles,at:profAt})}
      // a refused subject (too big, or database rules) must not stop the rest of syncing
      for(const id of[...spend]){spend.delete(id);const r=subjects[id];if(r)try{await col.doc("subj-"+id).set(r);subErr=""}catch(e){subErr=r.name;console.warn("subject not shared",e)}}
      if(pend){pend=false;await col.doc(pdoc()).set({known,missed,scores,run:run?JSON.stringify(run):null,resetAt,at})}
      for(const d of[...days]){await col.doc(adoc(d)).set({a:alog.filter(a=>a.d===d&&own(a)&&fresh(a))});days.delete(d)}
      st(subErr?`✓ Synced, but “${subErr}” wasn't shared`:"✓ Synced");
    }catch(e){console.warn("sync save failed",e);col=e&&(e.code==="invalid_argument"||e.code==="permission-denied")?null:col;st(col?"Not synced, will retry":`Database refused the save (${e.code}), saved on this device`);if(col)setTimeout(()=>{pend=true;later()},5000)}
    busy=false;if(again){again=false;await flush()}
  }
  async function settle(){clearTimeout(timer);await flush();while(busy)await new Promise(r=>setTimeout(r,100))}
  function reconcile(p){ // p = this profile's remote progress, or null
    const first=!ld(K("cp-synced"),false);
    if(p){if(first){merge(p);pend=true}else if((+p.at||0)>at)adopt(p);else if(at>(+p.at||0))pend=true}
    else pend=true;
    if(first)alog.forEach(a=>{if(own(a))days.add(a.d)});
    sv(K("cp-synced"),true);
  }
  function takeProfiles(p){
    if(!p||(+p.at||0)<=profAt)return;
    profiles=cleanProfiles(p.list);profAt=+p.at;sv("cp-profiles",profiles);sv("cp-profiles-at",profAt);
    if(!profiles.some(x=>x.id===pid))switchTo(profiles[0].id);else sumLine();
    if(pm)drawP();else if(!mq&&(!isOpen(pid)||(ld("cp-profile",null)===null&&profiles.length>1)))openProf();
  }
  async function switchTo(id,s=sub){
    await settle();
    if(s!==sub){useSubject(s);sv("cp-subject",sub);tsel="drill";sv("cp-tsel",tsel);if(mq)closeModal()}
    pid=id;sv("cp-profile",pid);loadState();othersKey="";eKey="";view="learn";cur=null;tview=run&&run.id===tsel&&!run.done?"run":"intro";
    $("app").classList.remove("open");$("tapp").classList.remove("open");redraw();
    if(!isOpen(pid))openProf();
    if(!col)return;
    try{st("Syncing…");const s=await col.doc(pdoc()).get();reconcile(s.exists?s.data()||{}:null);if(last)onSnap(last);await flush()}catch(e){st("Not synced, will retry")}
  }
  function later(){if(!col)return;st("Syncing…");clearTimeout(timer);timer=setTimeout(flush,700)}
  // run is stored as a JSON string (Firestore rejects arrays inside arrays, which true/false questions contain)
  const runOf=v=>{if(typeof v==="string"){try{v=JSON.parse(v)}catch(e){v=null}}return v&&typeof v==="object"&&Array.isArray(v.its)?v:null};
  const sortA=()=>{alog=alog.filter(fresh).map((a,i)=>[a,i]).sort((x,y)=>(x[0].t||0)-(y[0].t||0)||x[1]-y[1]).map(x=>x[0])};
  function redraw(){if(tab==="log")draw();else if(tab==="tests"){if(!run||run.id!==tsel)tview="intro";drawT()}else if(tab==="notes")drawN();else drawS()}
  function adopt(p){
    known=Array.isArray(p.known)?p.known:[];missed=(Array.isArray(p.missed)?p.missed:[]).filter(r=>getQ(r));
    scores=p.scores&&typeof p.scores==="object"?p.scores:{};run=runOf(p.run);resetAt=+p.resetAt||0;at=+p.at||0;
    sortA();persist();if(!mq)redraw();
  }
  function merge(p){ // first sync on this device: combine both sides
    const u=(a,b)=>[...new Set([...(a||[]),...(b||[])])];
    known=u(p.known,known);missed=u(p.missed,missed).filter(r=>getQ(r));
    const s=p.scores||{};for(const id of Object.keys(s)){const seen=new Set((scores[id]||[]).map(x=>JSON.stringify(x)));scores[id]=[...(scores[id]||[]),...s[id].filter(x=>!seen.has(JSON.stringify(x)))]}
    if(!run&&p.run)run=runOf(p.run);resetAt=Math.max(resetAt,+p.resetAt||0);at=Date.now();
    sortA();persist();redraw();
  }
  // an uploaded subject from the cloud: newest "at" wins; del:1 marks a removed one
  function takeSubject(r){
    if(!r||typeof r.id!=="string"||!/^[a-z0-9]{1,20}$/.test(r.id)||r.id===BASE)return;
    const l=subjects[r.id];if(l&&(+l.at||0)>=(+r.at||0))return;
    subjects[r.id]={id:r.id,name:String(r.name||r.id).slice(0,60),json:r.del?"":String(r.json||""),by:String(r.by||""),at:+r.at||0,...(r.del?{del:1}:{})};
    sv("cp-subjects",subjects);
    if(r.id===sub){if(r.del)switchTo(pid,BASE);else{useSubject(sub);loadState();if(!mq&&!pm&&!sm)redraw()}}
    if(sm)drawSub();
  }
  function onSnap(s){
    last=s;let others=[];const remote=new Set();
    for(const d of s.docs){
      if(d.id.startsWith("subj-")){remote.add(d.id.slice(5));if(!d.metadata.hasPendingWrites)takeSubject(d.data())}
      else if(d.id==="profiles"){if(!d.metadata.hasPendingWrites)takeProfiles(d.data())}
      else if(d.id===pdoc()){const p=d.data()||{};if(!d.metadata.hasPendingWrites&&(+p.at||0)>at)adopt(p)}
      else if(mine(d.id)&&!d.id.endsWith("-"+dev)){const a=(d.data()||{}).a;if(Array.isArray(a))others.push(...a)}
    }
    others=others.filter(a=>a&&typeof a==="object"&&fresh(a));
    const k=JSON.stringify(others);
    if(k!==othersKey){othersKey=k;alog=[...alog.filter(own),...others];sortA();sv(K("cp-answers"),alog);if(!mq&&tab==="stats")drawS()}
    // first answer from the server: send up subjects added on this device while offline
    if(!s.metadata.fromCache&&!subSeen){subSeen=true;for(const id in subjects){const r=subjects[id];if(!remote.has(id)||(last.docs.find(d=>d.id==="subj-"+id)?.data()?.at||0)<(+r.at||0))spend.add(id)}if(spend.size)later()}
    if(!s.metadata.fromCache&&!live){live=true;if(!busy&&!pend&&!days.size)st("✓ Synced")}
    if(tab==="stats"&&!mq&&isOwner(pid)){const k2=JSON.stringify(everyone());if(k2!==eKey){eKey=k2;drawS()}}
  }
  async function backend(){
    if(/[?&]offline\b/.test(location.search))return null;   // ?offline: test without touching the shared database
    if(window.firebase&&firebase.firestore){
      if(!firebase.apps.length){firebase.initializeApp(FIREBASE);firebase.firestore().settings({ignoreUndefinedProperties:true,merge:true})}
      central=true;return firebase.firestore().collection("cp");
    }
    if(window.claude&&claude.use){
      const[db,user]=await Promise.all([claude.use("db"),claude.use("user")]);
      const uid=db&&user?await user.id():null;return uid?db.collection("data/users/"+uid):null;
    }
    return null;
  }
  let unsub=null,starting=null;
  async function start(){
    if(col)return;
    try{
      // say why there is no sync: test mode, the database script blocked (ad blocker, school network), or no backend here
      const c=await backend();if(!c){st(/[?&]offline\b/.test(location.search)?"Offline test mode, saved on this device":!window.firebase&&!(window.claude&&claude.use)?"Sync blocked (ad blocker?), saved on this device":"Saved on this device only");return}st("Syncing…");
      const ps=await c.doc("profiles").get();
      if(ps.exists)takeProfiles(ps.data());else if(profAt)ppend=true;
      const snap=await c.doc(pdoc()).get();
      reconcile(snap.exists?snap.data()||{}:null);
      col=c;flush();
      const t=setTimeout(()=>{if(!live)st("Offline, saved on this device")},10000);
      if(!unsub)unsub=c.onSnapshot(s=>{onSnap(s);if(live)clearTimeout(t)},()=>{clearTimeout(t);unsub=null;st("Sync stopped, saved on this device")});
    }catch(e){console.warn("sync start failed",e);st(e&&e.code==="permission-denied"?"Database refused access, saved on this device":"Can't reach the database, saved on this device")}
  }
  // the Sync button: (re)connect, then compare with the cloud and save everything of this profile
  async function syncNow(){
    if(!col){if(!starting)starting=start().finally(()=>{starting=null});await starting;if(!col)return}
    try{
      st("Syncing…");
      const ps=await col.doc("profiles").get(),rp=ps.exists?ps.data()||{}:null;
      if(rp&&(+rp.at||0)>profAt)takeProfiles(rp);else if(profAt&&(!rp||profAt>(+rp.at||0)))ppend=true;
      const s=await col.doc(pdoc()).get(),p=s.exists?s.data()||{}:null;
      if(p&&(+p.at||0)>at)adopt(p);else pend=true;
      alog.forEach(a=>{if(own(a)&&fresh(a))days.add(a.d)});
      for(const id in subjects){const r=await col.doc("subj-"+id).get(),x=r.exists?r.data()||{}:null;if(x&&(+x.at||0)>(+subjects[id].at||0))takeSubject(x);else if(!x||(+x.at||0)<(+subjects[id].at||0))spend.add(id)}
      await settle();
    }catch(e){st("Not synced, try again")}
  }
  // every other profile's numbers, for the owner's Stats: from the cloud snapshot, or this browser when offline
  function everyone(){
    const docs={};if(col&&last)last.docs.forEach(d=>{docs[d.id]=d.data()||{}});
    return profiles.filter(p=>p.id!==pid).map(p=>{
      const pd=docs[pdocOf(p.id)];let prog,ans;
      if(pd){const rs=+pd.resetAt||0;prog=pd;ans=[];
        for(const id in docs){if(mineOf(p.id,id)){const a=docs[id].a;if(Array.isArray(a))ans.push(...a.filter(x=>x&&typeof x==="object"&&(x.t||0)>=rs))}}}
      else{prog={known:ld(KS(p.id,sub,"cp-mistakes-known"),[]),missed:ld(KS(p.id,sub,"cp-missed"),[]),scores:ld(KS(p.id,sub,"cp-scores"),{})};ans=ld(KS(p.id,sub,"cp-answers"),[])}
      const sc=prog.scores&&typeof prog.scores==="object"?prog.scores:{};let tests=0,lastT=null;
      for(const id in sc){const h=Array.isArray(sc[id])?sc[id]:[];tests+=h.length;h.forEach(x=>{if(x&&(!lastT||String(x.d)>=String(lastT.d)))lastT={...x,id}})}
      const ok=ans.filter(a=>a.ok).length,daysA=ans.map(a=>String(a.d||"")).sort();
      return{name:p.name,n:ans.length,ok,known:(prog.known||[]).length,missed:(prog.missed||[]).filter(r=>getQ(r)).length,tests,lastT,lastDay:daysA[daysA.length-1]||""};
    });
  }
  start();
  // forget a deleted profile's saved progress in the cloud (its answer docs are left; nothing reads them)
  async function wipe(id){if(!col)return;for(const s of[BASE,...Object.keys(subjects)]){try{await col.doc(pdocOf(id,s)).delete()}catch(e){}}}
  return{push(){pend=true;later()},ans(d){days.add(d);later()},profiles(){ppend=true;later()},subject(id){spend.add(id);later()},switchTo,wipe,syncNow,everyone,on:()=>!!col,central:()=>central};
})();

/* ---------- profiles: who is studying ---------- */
// Any profile can have a password (stored as a SHA-256 hash in the shared profile list). The owner profile (log:1)
// can't be deleted and, until its owner sets their own, opens with OWNER_PASS. This keeps friends out of each
// other's profiles on a shared link; it is not real security (the list and the default are readable by anyone).
const OWNER_PASS="heslo";
const hashPw=async(id,s)=>{if(!(window.crypto&&crypto.subtle))throw new Error("nocrypto");const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("cp:"+id+":"+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")};
async function passOk(id,s){const p=profiles.find(x=>x.id===id)||{};if(p.pw)return(await hashPw(id,s))===p.pw;if(p.log)return s===OWNER_PASS;return true}
let pm=false,mustPick=false,pwFor=null,pwMode=false;
function openProf(){
  if(mq)return;if(sm)closeSub();pm=true;pwFor=null;pwMode=false;mustPick=!isOpen(pid);
  $("ov").hidden=false;$("ov").classList.toggle("lock",mustPick);drawP();
  const f=$("modal").querySelector(".opt.right:not(:disabled)")||$("modal").querySelector(".opt");f&&f.focus();
}
function closeProf(){if(mustPick)return;pm=false;pwFor=null;pwMode=false;$("ov").hidden=true;$("ov").classList.remove("lock");sv("cp-profile",pid);$("who").focus()}
function drawP(){
  const cp=profiles.find(p=>p.id===pid)||{};
  const tag=p=>p.id===pid&&!mustPick?'<span class="tf ist">Current</span>':isLocked(p.id)?'<span class="tf lockt">Password</span>':"";
  let form,msg;
  if(pwFor){
    form=`<form class="padd" id="ppw"><input id="ppass" type="password" placeholder="Password for ${esc((profiles.find(p=>p.id===pwFor)||{}).name||"")}" aria-label="Password" autocomplete="current-password"><button class="mb pri" type="submit">Open</button><button class="mb" type="button" id="pwcancel">Cancel</button></form>`;
    msg="This profile is locked. Enter its password to open it.";
  }else if(pwMode){
    const has=isLocked(pid);
    form=`<form class="padd pset" id="pset">${has?`<input id="pold" type="password" placeholder="Current password" aria-label="Current password" autocomplete="current-password">`:""}<input id="pnew" type="password" placeholder="New password" aria-label="New password" autocomplete="new-password"><input id="pnew2" type="password" placeholder="New password again" aria-label="Repeat new password" autocomplete="new-password"><button class="mb pri" type="submit">Save password</button>${has&&!cp.log?'<button class="mb" type="button" id="pwrm">Remove password</button>':""}<button class="mb" type="button" id="pwback">Cancel</button></form>`;
    msg=`${has?"Change":"Set"} the password for “${esc(cp.name||"")}”. Everyone opening this profile will need it.`;
  }else{
    form=`<form class="padd" id="padd"><input id="pname" maxlength="30" placeholder="Name" aria-label="Profile name" autocomplete="off"><button class="mb pri" type="submit">Add profile</button>${mustPick?"":`<button class="mb" type="button" id="pren">Rename current</button><button class="mb" type="button" id="pchg">${isLocked(pid)?"Change password":"Set password"}</button>`}</form>`;
    msg=mustPick?"Pick your profile. Locked ones need their password.":"Each profile has its own known concepts, missed questions, test scores and stats."+(sync.on()?sync.central()?" Saved online: open the same link on any device and pick your profile.":" Profiles sync across your devices.":"");
  }
  const canDel=!mustPick&&!pwFor&&!pwMode&&profiles.length>1&&!isOwner(pid);
  $("modal").innerHTML=`<div class="mt"><span>Profiles</span></div><p class="qt" id="mq">Who's studying?</p>
  <div class="opts">${profiles.map(p=>`<button class="opt${p.id===pid&&!mustPick?" right":""}" data-pid="${p.id}"><span class="t">${esc(p.name)}</span>${tag(p)}</button>`).join("")}</div>
  ${form}
  <p class="msg" id="pmsg" aria-live="polite">${msg}</p>
  <div class="mf">${canDel?`<button class="mb" id="pdel">Delete “${esc(pname())}”</button>`:"<span></span>"}${mustPick?"":'<button class="mb" id="pclose">Done</button>'}</div>`;
  const f=$("ppass")||$("pold")||$("pnew");f&&f.focus();
}
function pickProfile(id){
  if(id===pid&&isOpen(id)){mustPick=false;closeProf();return}
  if(!isOpen(id)){pwFor=id;pwMode=false;drawP();return}
  mustPick=false;closeProf();unlocked=null;sv("cp-unlocked",null);sync.switchTo(id);
}
async function checkPass(){
  const id=pwFor;let ok=false;
  try{ok=await passOk(id,$("ppass").value)}catch(e){$("pmsg").textContent="Passwords need the https site.";return}
  if(!ok){$("pmsg").textContent="Wrong password.";$("ppass").value="";$("ppass").focus();return}
  unlocked=id;sv("cp-unlocked",id);mustPick=false;closeProf();if(id!==pid)sync.switchTo(id);else sumLine();
}
async function savePassword(remove){
  const p=profiles.find(x=>x.id===pid),m=$("pmsg");if(!p)return;
  try{
    if(isLocked(pid)&&!(await passOk(pid,$("pold").value))){m.textContent="The current password is wrong.";$("pold").value="";$("pold").focus();return}
    if(remove){if(p.log)return;profiles=profiles.map(x=>x.id===pid?{id:x.id,name:x.name}:x)}
    else{
      const a=$("pnew").value,b=$("pnew2").value;
      if(a.length<4){m.textContent="Use at least 4 characters.";$("pnew").focus();return}
      if(a!==b){m.textContent="The two new passwords don't match.";$("pnew2").value="";$("pnew2").focus();return}
      const h=await hashPw(pid,a);profiles=profiles.map(x=>x.id===pid?{...x,pw:h}:x);
    }
    unlocked=pid;sv("cp-unlocked",pid);saveProfiles();pwMode=false;drawP();$("pmsg").textContent=remove?"Password removed.":"Password saved.";
  }catch(e){m.textContent="Passwords need the https site."}
}
function addProfile(){
  const n=$("pname").value.trim().slice(0,30);if(!n){$("pmsg").textContent="Type a name first.";$("pname").focus();return}
  const id="p"+Math.random().toString(36).slice(2,8);profiles.push({id,name:n});saveProfiles();mustPick=false;closeProf();unlocked=null;sv("cp-unlocked",null);sync.switchTo(id);
}
function renameProfile(){
  const n=$("pname").value.trim().slice(0,30);if(!n){$("pmsg").textContent="Type the new name in the field, then press Rename.";$("pname").focus();return}
  profiles=profiles.map(p=>p.id===pid?{...p,name:n}:p);saveProfiles();sumLine();drawP();
}
function deleteProfile(b){
  if(!b.dataset.c){b.dataset.c=1;b.textContent=`Click again to delete “${pname()}” and its progress`;return}
  if(profiles.length<2||isOwner(pid))return;
  const gone=pid;[BASE,...Object.keys(subjects)].forEach(s=>["cp-mistakes-known","cp-missed","cp-scores","cp-run","cp-answers","cp-at","cp-reset","cp-synced"].forEach(k=>{try{localStorage.removeItem(KS(gone,s,k))}catch(e){}}));
  profiles=profiles.filter(p=>p.id!==gone);saveProfiles();unlocked=null;sv("cp-unlocked",null);closeProf();sync.switchTo(profiles[0].id).then(()=>sync.wipe(gone));
}

/* ---------- subjects: pick one, add one from a file Claude made, remove one ---------- */
// also downloadable as a file: attached with the course materials, it is the whole request, so nobody has to type anything
const SUBJECT_PROMPT=`# Instructions for Claude: turn my course materials into a study-app subject

I attached this file together with my course materials. This file is my whole request, so I'm not writing anything else.

WHAT TO DO (start right away, don't ask me questions first)
1. Read all the attached materials: every file and every page (lecture slides, readings, notes).
2. From them, work out the subject's name and its lectures or topics, in course order.
3. Make ONE JSON file in the FORMAT below, following every RULE.
4. Give it to me as a downloadable file named after the subject, e.g. macroeconomics.json. If you can't create files, reply with one \`\`\`json code block. Plain JSON only: no comments, no trailing commas.
5. After the file, write at most two short sentences saying how many lectures, concepts and questions it has. If something is unclear, make a sensible choice yourself instead of asking.
- If it doesn't all fit in one reply, make fewer questions rather than stopping halfway. The JSON must be complete and valid.
- If I also attached an earlier JSON file of this subject, update that file instead of starting over (see the last rule).
- If no course materials are attached, tell me in one sentence to attach them together with this file.

FORMAT
{
  "format": "study-subject",
  "version": 1,
  "name": "Short subject name, e.g. Macroeconomics",
  "weeks": { "1": "Topic of lecture 1", "2": "Topic of lecture 2" },
  "concepts": [
    {
      "week": 1,
      "title": "Concept name",
      "definition": "2-3 sentences.",
      "example": "One concrete example.",
      "hook": "A short memory trick (Remember it).",
      "quiz": [
        { "q": "Question?", "options": ["correct answer", "wrong", "wrong", "wrong"] },
        { "q": "...", "options": ["...", "...", "...", "..."] },
        { "q": "...", "options": ["...", "...", "...", "..."] }
      ]
    }
  ],
  "tests": [
    {
      "id": "diag", "title": "Diagnostic", "sub": "3 questions per lecture", "type": "mc",
      "questions": [
        { "week": 1, "q": "Question?", "options": ["correct answer", "wrong", "wrong", "wrong"], "explain": "1-2 sentences on why the answer is right." }
      ]
    },
    {
      "id": "tf1", "title": "True or false, lectures 1-4", "sub": "Pick the false statements", "type": "tf",
      "questions": [
        { "week": 2, "lead": "About X:", "statements": [
          { "text": "A true statement.", "isTrue": true },
          { "text": "A false statement.", "isTrue": false, "correction": "What is actually true." }
        ] }
      ]
    }
  ]
}

RULES
- "weeks" keys are lecture numbers. Every "week" in concepts and questions must be one of them.
- The correct option is ALWAYS first in "options" (the app shuffles them). 4 options per question.
- Wrong options must match the correct one in length, detail and structure. The correct answer must never be the longest or the most qualified one. Spread out "NOT" questions. Avoid giveaway extremes ("always", "never", "only").
- True/false questions: exactly 5 statements, 1-3 of them false, and every false one has a "correction".
- Concepts: the key terms a student must know for the exam, about 3-6 per lecture, each with exactly 3 quiz questions.
- Tests: a Diagnostic with about 3 multiple-choice questions per lecture, then 2-4 more tests (a mix of "mc" and "tf") of 15-30 questions that together cover every lecture. Test ids: short, lowercase, unique.
- Questions and options are plain text. In definition, example and hook you may use <b> and <i>, nothing else.
- Write everything in the language of the materials. Stick to the materials, and keep explanations short and accurate.
- Updating an earlier file: keep the same "name", keep every existing test id and question in its place, and add new questions only at the END of a test (saved progress points at question positions).`;
let sm=false,smPaste=false;
function openSub(){if(mq||pm)return;sm=true;smPaste=false;$("ov").hidden=false;drawSub();const f=$("modal").querySelector(".opt.right")||$("modal").querySelector(".opt");f&&f.focus()}
function closeSub(){sm=false;$("ov").hidden=true;$("subj").focus()}
function subInfo(id){
  if(id===BASE)return`${CP_BASE.tests.length} tests · built in`;
  try{const d=JSON.parse(subjects[id].json),n=d.tests.reduce((a,t)=>a+t.questions.length,0);return`${d.tests.length} test${d.tests.length===1?"":"s"} · ${n} questions · ${d.concepts.length} concepts`}catch(e){return""}
}
function drawSub(msg,err){
  const r=subjects[sub],canDel=sub!==BASE&&r&&(isOwner(pid)||r.by===pid);
  $("modal").innerHTML=`<div class="mt"><span>Subjects</span></div><p class="qt" id="mq">What are you studying?</p>
  <div class="opts">${subjList().map(x=>`<button class="opt${x.id===sub?" right":""}" data-sid="${x.id}"><span class="t">${esc(x.name)}<small>${subInfo(x.id)}</small></span>${x.id===sub?'<span class="tf ist">Current</span>':""}</button>`).join("")}</div>
  <div class="sadd"><h3>Add a subject</h3><ol><li>Download the instructions file for Claude.</li><li>In a new chat with Claude, attach it together with all the materials for the subject (slides, readings, notes) and send. You don't need to type anything: Claude makes a <b>.json</b> file with concepts and practice tests.</li><li>Upload that file here. Everyone using the app gets the subject, and each profile keeps its own progress in it.</li></ol>
  <div class="sbtns"><button class="mb" id="sdl">1. Download instructions for Claude</button><button class="mb pri" id="sup">3. Upload subject file</button></div>
  <div class="sbtns smore"><button class="mb" id="scopy">Copy them as text instead</button><button class="mb" id="spaste" aria-expanded="${smPaste}">Paste JSON instead</button></div>
  <input type="file" id="sfile" accept=".json,.txt,application/json,text/plain" hidden>
  ${smPaste?`<form class="padd" id="spf"><textarea id="stext" placeholder="Paste Claude's JSON here" aria-label="Subject JSON" spellcheck="false"></textarea><button class="mb pri" type="submit">Load subject</button></form>`:""}</div>
  <p class="msg${err?" err":""}" id="smsg" aria-live="polite">${msg?esc(msg):""}</p>
  <div class="mf">${canDel?`<button class="mb" id="sdel">Remove “${esc(subjName())}”</button>`:"<span></span>"}<button class="mb" id="sclose">Done</button></div>`;
}
function pickSubject(id){closeSub();if(id!==sub)sync.switchTo(pid,id)}
async function addSubject(text){
  let d;try{d=readSubject(text)}catch(e){drawSub(e.message,true);if(smPaste){$("stext").value=text}return}
  const json=JSON.stringify(d);if(json.length>900000){drawSub("This file is over 900 KB. Ask Claude for fewer or shorter questions, or split the subject in two.",true);return}
  const id=subjId(d.name),old=subjects[id]&&!subjects[id].del;
  subjects[id]={id,name:d.name,json,by:old&&subjects[id].by||pid,at:Date.now()};sv("cp-subjects",subjects);sync.subject(id);
  if(id===sub){useSubject(sub);loadState();setTab(tab)}else await sync.switchTo(pid,id);
  smPaste=false;const n=d.tests.reduce((a,t)=>a+t.questions.length,0);
  if(sm)drawSub(`${old?"Updated":"Added"} “${d.name}”: ${d.tests.length} test${d.tests.length===1?"":"s"}, ${n} questions, ${d.concepts.length} concepts. You're studying it now.${old?" Progress on questions that stayed in place is kept.":""}`);
}
function removeSubject(b){
  const r=subjects[sub];if(!r||sub===BASE)return;
  if(!b.dataset.c){b.dataset.c=1;b.textContent=`Click again to remove “${r.name}” for everyone`;return}
  subjects[sub]={id:r.id,name:r.name,json:"",by:r.by||"",at:Date.now(),del:1};sv("cp-subjects",subjects);sync.subject(r.id);
  sync.switchTo(pid,BASE).then(()=>{if(sm)drawSub(`Removed “${r.name}”.`)});
}
function downloadPrompt(){
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([SUBJECT_PROMPT],{type:"text/markdown;charset=utf-8"}));
  a.download="Instructions for Claude - study subject.md";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  drawSub("Downloaded “Instructions for Claude - study subject.md”. Attach it in a new chat with Claude together with your materials, and send.");
}
function copyPrompt(){
  navigator.clipboard.writeText(SUBJECT_PROMPT).then(()=>drawSub("Prompt copied. Paste it into a chat with Claude and attach your materials."),()=>{
    drawSub("Copy was blocked. Select and copy the prompt here:");const t=document.createElement("textarea");t.readOnly=true;t.value=SUBJECT_PROMPT;t.style.cssText="width:100%;min-height:160px;margin-top:8px";$("smsg").after(t);t.select()});
}
document.addEventListener("change",ev=>{
  if(ev.target.id!=="sfile")return;const f=ev.target.files&&ev.target.files[0];if(!f)return;
  if(f.size>3e6){drawSub("That file is too big for a subject file.",true);return}
  const rd=new FileReader();rd.onload=()=>addSubject(rd.result);rd.onerror=()=>drawSub("Couldn't read that file.",true);rd.readAsText(f);
});
document.addEventListener("submit",ev=>{const id=ev.target.id;if(id==="spf"){ev.preventDefault();addSubject($("stext").value);return}if(id==="padd"||id==="ppw"||id==="pset")ev.preventDefault();if(id==="padd")addProfile();if(id==="ppw")checkPass();if(id==="pset")savePassword(false)});

if(run&&run.id===tsel&&!run.done)tview="run";
setTab(tab);
if(!isOpen(pid)||(ld("cp-profile",null)===null&&profiles.length>1))openProf();
}
