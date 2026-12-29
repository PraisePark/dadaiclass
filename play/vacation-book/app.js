{
// 모든 기록은 이 기기의 IndexedDB에만 저장한다. 서버로 보내는 코드는 없다.
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pad=n=>String(n).padStart(2,'0'), key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const day=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)}, shift=(k,n)=>{const d=day(k);d.setDate(d.getDate()+n);return key(d)};
const today=()=>key(new Date()), gap=(a,b)=>Math.round((day(b)-day(a))/864e5);
const nice=k=>{const d=day(k);return`${d.getMonth()+1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`}, short=k=>{const d=day(k);return`${d.getMonth()+1}월 ${d.getDate()}일`};
const PENS=['#2846C9','#C2352B','#1E7A55','#7A3FB0'], SP=['#F08A5D','#4C9F9A','#F2C14E','#6C8AE4','#D96C8A','#7BB661'];
const MOODS=['신났어','좋았어','그냥 그래','힘들었어','속상했어'], MC=['#FFD84A','#BFE3A5','#CBDDF3','#F5C6B2','#C9C3E8'], MP=['M13 24q9 13 18 0z','M14 26q8 7 16 0','M14 28h16','M14 30q4-5 8 0t8 0','M14 31q8-8 16 0'];
const face=i=>`<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="${MC[i]}"/><circle cx="15" cy="18" r="2.6"/><circle cx="29" cy="18" r="2.6"/><path d="${MP[i]}" fill="${i?'none':'#22252D'}" stroke="#22252D" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const star=on=>`<svg width="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.4 4.7L18.300 22 12 17.800 5.700 22l1.700-7.700L2 9.600 9 9z" fill="${on?'#FFC93C':'#fff'}" stroke="#22252D" stroke-width="1.500"/></svg>`;
const ARR=(a,b)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M${a} 4L${b} 12l${a-b} 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CAM='<svg viewBox="0 0 48 40" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M4 11h10l4-7h12l4 7h10v25H4z" stroke-linejoin="round"/><circle cx="24" cy="22" r="8"/></svg>';

let db, S, view='day', cur=today(), urls={};
const mem={};
const open=()=>new Promise(r=>{try{const q=indexedDB.open('vacation-book',1);q.onupgradeneeded=()=>{q.result.createObjectStore('kv');q.result.createObjectStore('photos')};q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const req=(st,mode,f)=>new Promise((ok,no)=>{if(!db)return ok(f({get:k=>mem[st+k],put:(v,k)=>{mem[st+k]=v},delete:k=>{delete mem[st+k]},clear:()=>{for(const k in mem)if(k.startsWith(st))delete mem[k]}}));const t=db.transaction(st,mode),q=f(t.objectStore(st));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)});
let timer;
const flush=async()=>{clearTimeout(timer);timer=0;if(S)try{await req('kv','readwrite',o=>o.put(JSON.parse(JSON.stringify(S)),'state'))}catch{toast('저장하지 못했어요. 태블릿 저장 공간을 확인해 주세요.')}};
const save=()=>{clearTimeout(timer);timer=setTimeout(flush,250);head()};
addEventListener('pagehide',()=>timer&&flush());document.addEventListener('visibilitychange',()=>{if(document.hidden){timer&&flush()}else if(S&&cur!==today()&&cur===lastToday){cur=lastToday=today();draw()}else lastToday=today()});
let lastToday=today();
const toast=t=>{const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3200)};
const D=k=>S.days[k]??={todos:[],did:'',best:'',mood:null,photo:null,cap:'',adv:null};
const filled=d=>d&&(d.did.trim()||d.best.trim()||d.photo||d.todos.some(t=>t.d));
const keys=()=>Object.keys(S.days).filter(k=>filled(S.days[k])).sort();
const pic=async id=>{if(!id)return'';if(!urls[id]){const b=await req('photos','readonly',o=>o.get(id));if(b)urls[id]=URL.createObjectURL(b)}return urls[id]||''};
const pics=async()=>{for(const i of document.querySelectorAll('img[data-p]'))i.src=await pic(i.dataset.p)};
const shrink=file=>new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image;im.onload=()=>{const k=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(),'image/jpeg',.86)};im.onerror=no;im.src=u});
const ask=(msg,yes,fn)=>{const d=$('#dlg');d.innerHTML=`<p>${esc(msg)}</p><div class="row"><button class="btn" id="no">그만두기</button><button class="btn go" id="ok">${esc(yes)}</button></div>`;$('#no').onclick=()=>d.close();$('#ok').onclick=()=>{d.close();fn()};d.showModal()};

function head(){
  document.querySelector('header').hidden=document.querySelector('nav').hidden=!S;
  document.documentElement.style.setProperty('--pen',S?.pen||PENS[0]);if(!S)return;
  $('#ttl').textContent=S.title;const t=today(),n=gap(S.start,t)+1,left=gap(t,S.end);
  $('#cnt').innerHTML=(n<1?`방학까지 <b>${1-n}</b>일`:left<0?'방학이 끝났어요':`방학 <b>${n}</b>일째, ${left}일 남음`)+`<br>내 책에 <b>${keys().length}</b>일 담김`;
  for(const v of['day','read','adv','book'])v===view?$('#t-'+v).setAttribute('aria-current','page'):$('#t-'+v).removeAttribute('aria-current');
}
const draw=async()=>{head();if(!S)drawSetup();else({day:drawDay,read:drawRead,adv:drawAdv,book:drawBook})[view]();await pics()};
for(const v of['day','read','adv','book'])$('#t-'+v).onclick=()=>{view=v;if(v==='day')cur=today();draw();scrollTo(0,0)};

function drawSetup(o){
  const s=o||{name:'',title:'',start:today(),end:shift(today(),50),goal:100,pen:PENS[0]};let pen=s.pen;
  $('#main').innerHTML=`<div class="setup"><h2>${o?'내 책 정보 고치기':'이번 방학,<br>책 한 권을 만들어요'}</h2>${o?'':'<p>매일 밤 5분씩 적으면 방학이 끝나는 날 진짜 책으로 인쇄할 수 있어요.</p>'}
  <form id="sf"><div class="f"><label for="sn">이름이나 별명<input class="in" id="sn" required maxlength="12" value="${esc(s.name)}"></label><label for="sg">책 몇 권 읽을까?<input class="in" id="sg" type="number" min="1" max="300" required value="${s.goal}"></label>
  <label for="ss">방학 시작<input class="in" id="ss" type="date" required value="${s.start}"></label><label for="se">방학 끝<input class="in" id="se" type="date" required value="${s.end}"></label>
  <label for="st" class="w">책 제목<input class="in" id="st" maxlength="30" placeholder="비워 두면 이름으로 지어 줄게요" value="${esc(s.title)}"></label>
  <div class="w"><b>내 펜 색</b><div class="row pens">${PENS.map((c,i)=>`<button type="button" style="--c:${c}" aria-label="${['파랑','빨강','초록','보라'][i]}" aria-pressed="${c===pen}" data-c="${c}"></button>`).join('')}</div></div></div>
  <div class="row"><button class="btn go">${o?'고치기':'시작하기'}</button>${o?'<button type="button" class="btn" id="sx">돌아가기</button>':'<button type="button" class="btn" id="demo">예시로 둘러보기</button><button type="button" class="btn" id="imp">저장한 책 불러오기</button>'}</div></form>
  <p class="tip">적은 글과 사진은 이 태블릿에만 저장돼요. 인터넷으로 보내지 않아요.</p></div>`;
  for(const b of document.querySelectorAll('.pens button'))b.onclick=()=>{pen=b.dataset.c;document.documentElement.style.setProperty('--pen',pen);for(const x of document.querySelectorAll('.pens button'))x.setAttribute('aria-pressed',x===b)};
  $('#sf').onsubmit=e=>{e.preventDefault();const n=$('#sn').value.trim(),a=$('#ss').value,z=$('#se').value;if(z<a)return toast('방학 끝나는 날이 시작하는 날보다 빨라요.');
    const v={name:n,title:$('#st').value.trim()||n+'의 방학 책',start:a,end:z,goal:+$('#sg').value||100,pen};
    if(o)Object.assign(S,v);else{S={v:1,...v,days:{},books:[],adv:['등산','일본 여행','캠핑'].map(n=>({id:uid(),n})),end_note:''};navigator.storage?.persist?.().catch(()=>{})}
    view=o?'book':'day';save();draw()};
  if(o)$('#sx').onclick=()=>draw();else{$('#demo').onclick=demo;$('#imp').onclick=load}
}

function drawDay(){
  const d=D(cur),nx=shift(cur,1),n=D(nx),isT=cur===today();
  const li=(t,i,w)=>`<li><label><input type="checkbox" data-t="${i}" ${t.d?'checked':''} ${w?'disabled hidden':''}><span>${esc(t.t)}</span></label><button class="x" data-del="${w}${i}" aria-label="${esc(t.t)} 지우기">✕</button></li>`;
  $('#main').innerHTML=`<div class="date"><button class="btn round" id="pv" aria-label="하루 전">${ARR(15,8)}</button><strong>${nice(cur)}${isT?'':' <button class="btn" id="now">오늘로</button>'}</strong><button class="btn round" id="nv" aria-label="하루 뒤" ${isT?'disabled':''}>${ARR(9,16)}</button></div>
  <div class="two"><div class="col">
  <section><h2>${isT?'오늘':'이날'} 하기로 한 일</h2>${d.todos.length?`<ul class="todo">${d.todos.map((t,i)=>li(t,i,'')).join('')}</ul>`:'<p class="none">아직 없어요. 오늘 밤에 내일 할 일을 적어 두면 여기에 나와요.</p>'}<form class="add" id="fa"><input class="in" id="ta" maxlength="60" placeholder="지금 생각난 일" aria-label="할 일 더하기"><button class="btn">더하기</button></form></section>
  <section><h2>베스트 사진 <small>딱 한 장만 골라요</small></h2><div class="photo ${d.photo?'has':''}">${d.photo?`<img data-p="${d.photo}" alt="베스트 사진">`:`<span>${CAM}<b>사진 고르기</b></span>`}<input type="file" id="ph" accept="image/*" aria-label="사진 고르기"></div>
  ${d.photo?`<div class="add"><input class="in" id="cap" maxlength="40" placeholder="사진 제목" aria-label="사진 제목" value="${esc(d.cap)}"><button class="btn" id="pd">빼기</button></div>`:''}</section></div>
  <div class="col"><section><h2>오늘 기분</h2><div class="row mood">${MOODS.map((m,i)=>`<button data-m="${i}" aria-label="${m}" title="${m}" aria-pressed="${d.mood===i}">${face(i)}</button>`).join('')}</div></section>
  <section><h2>되돌아보기</h2><textarea id="did" maxlength="500" aria-label="오늘 한 일" placeholder="오늘 뭐 했어?">${esc(d.did)}</textarea><textarea id="best" maxlength="150" style="margin-top:8px;min-height:76px" aria-label="제일 좋았던 순간" placeholder="제일 좋았던 순간은?">${esc(d.best)}</textarea></section>
  ${S.adv.length?`<section><h2>모험의 날이었나요?</h2><div class="row">${S.adv.map(a=>`<button class="chip" data-a="${a.id}" aria-pressed="${d.adv===a.id}">${esc(a.n)}</button>`).join('')}</div></section>`:''}
  <section><h2>${isT?'내일':short(nx)} 할 일</h2>${n.todos.length?`<ul class="todo">${n.todos.map((t,i)=>li(t,i,'n')).join('')}</ul>`:''}<form class="add" id="fn"><input class="in" id="tn" maxlength="60" placeholder="내일 뭐 할까?" aria-label="내일 할 일"><button class="btn go">적기</button></form></section></div></div>`;
  $('#pv').onclick=()=>{cur=shift(cur,-1);draw()};$('#nv').onclick=()=>{cur=nx;draw()};if($('#now'))$('#now').onclick=()=>{cur=today();draw()};
  const add=(f,i,arr)=>$(f).onsubmit=async e=>{e.preventDefault();const t=$(i).value.trim();if(!t)return;arr.push({t,d:false});save();await draw();$(i).focus()};
  add('#fa','#ta',d.todos);add('#fn','#tn',n.todos);
  for(const c of document.querySelectorAll('[data-t]'))c.onchange=()=>{d.todos[c.dataset.t].d=c.checked;save()};
  for(const c of document.querySelectorAll('[data-del]'))c.onclick=()=>{const k=c.dataset.del,w=k[0]==='n';(w?n:d).todos.splice(+k.slice(w?1:0),1);save();draw()};
  for(const c of document.querySelectorAll('[data-m]'))c.onclick=()=>{d.mood=d.mood===+c.dataset.m?null:+c.dataset.m;save();for(const x of document.querySelectorAll('[data-m]'))x.setAttribute('aria-pressed',+x.dataset.m===d.mood)};
  for(const c of document.querySelectorAll('[data-a]'))c.onclick=()=>{d.adv=d.adv===c.dataset.a?null:c.dataset.a;save();for(const x of document.querySelectorAll('[data-a]'))x.setAttribute('aria-pressed',x.dataset.a===d.adv)};
  $('#did').oninput=e=>{d.did=e.target.value;save()};$('#best').oninput=e=>{d.best=e.target.value;save()};if($('#cap'))$('#cap').oninput=e=>{d.cap=e.target.value;save()};
  $('#ph').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const b=await shrink(f),id=uid();await req('photos','readwrite',o=>o.put(b,id));const old=d.photo;d.photo=id;if(old)await req('photos','readwrite',o=>o.delete(old));save();draw()}catch{toast('이 사진은 열 수 없어요. 다른 사진을 골라 주세요.')}};
  if($('#pd'))$('#pd').onclick=()=>ask('이 사진을 뺄까요? 태블릿 사진첩의 사진은 그대로 있어요.','빼기',async()=>{await req('photos','readwrite',o=>o.delete(d.photo));d.photo=null;d.cap='';save();draw()});
}

function drawRead(){
  const B=S.books,N=Math.max(S.goal,B.length);
  $('#main').innerHTML=`<p class="big">${B.length}<span> / ${S.goal}권</span></p><div style="height:14px"></div><h2>다 읽은 책 꽂기</h2><form class="bform" id="bf"><input class="in" id="bt" maxlength="60" placeholder="책 제목" aria-label="책 제목" required><input class="in" id="ba" maxlength="40" placeholder="한 줄 느낌 (안 써도 돼요)" aria-label="한 줄 느낌"><button class="btn go">꽂기</button></form>
  <div class="shelf" aria-label="책장">${Array.from({length:N},(_,i)=>{const h=54+(i*37%43);return B[i]?`<button data-b="${i}" aria-label="${i+1}번째 책 ${esc(B[i].t)}"><i style="--c:${SP[i*5%6]};height:${h}%"></i></button>`:`<span><i style="height:${h}%"></i></span>`}).join('')}</div>
  <ul class="list" style="margin-top:18px">${B.map((b,i)=>`<li id="b${i}"><em>${i+1}</em><span>${esc(b.t)}<small>${short(b.k)}${b.l?', '+esc(b.l):''}</small></span><span class="stars">${[1,2,3].map(n=>`<button data-s="${i},${n}" aria-label="별 ${n}개">${star(b.s>=n)}</button>`).join('')}</span><button class="x" data-bd="${i}" aria-label="${esc(b.t)} 지우기">✕</button></li>`).reverse().join('')}</ul>`;
  $('#bf').onsubmit=async e=>{e.preventDefault();const t=$('#bt').value.trim();if(!t)return;B.push({t,l:$('#ba').value.trim(),s:0,k:today()});save();await draw();$('#bt').focus();if(B.length===S.goal)toast(`${S.goal}권을 다 읽었어요! 대단해요.`)};
  for(const c of document.querySelectorAll('[data-s]'))c.onclick=()=>{const[i,n]=c.dataset.s.split(',').map(Number);B[i].s=B[i].s===n?n-1:n;save();draw()};
  for(const c of document.querySelectorAll('[data-b]'))c.onclick=()=>$('#b'+c.dataset.b).scrollIntoView({behavior:'smooth',block:'center'});
  for(const c of document.querySelectorAll('[data-bd]'))c.onclick=()=>{const i=+c.dataset.bd;ask(`『${B[i].t}』을 책장에서 뺄까요?`,'빼기',()=>{B.splice(i,1);save();draw()})};
}

const advDays=id=>Object.keys(S.days).filter(k=>S.days[k].adv===id).sort();
function drawAdv(){
  $('#main').innerHTML=`<h2>이번 방학의 모험 <small>다녀온 날 '오늘' 화면에서 모험을 누르면 도장이 찍혀요</small></h2><ul class="adv">${S.adv.map((a,i)=>{const k=advDays(a.id),p=k.map(x=>S.days[x].photo).find(Boolean);return`<li><div class="pic">${p?`<img data-p="${p}" alt="${esc(a.n)} 사진">`:'<span>아직 떠나기 전</span>'}${k.length?`<span class="stamp">${short(k[0])} 다녀옴</span>`:''}</div><div><strong>${esc(a.n)}</strong><button class="x" data-ad="${i}" aria-label="${esc(a.n)} 지우기">✕</button></div></li>`}).join('')}</ul>
  <form class="add" id="af"><input class="in" id="an" maxlength="20" placeholder="더 하고 싶은 모험" aria-label="모험 이름" required><button class="btn go">더하기</button></form>`;
  $('#af').onsubmit=e=>{e.preventDefault();const n=$('#an').value.trim();if(n){S.adv.push({id:uid(),n});save();draw()}};
  for(const c of document.querySelectorAll('[data-ad]'))c.onclick=()=>{const a=S.adv[c.dataset.ad];ask(`'${a.n}' 모험을 지울까요? 그날 쓴 글과 사진은 남아요.`,'지우기',()=>{for(const k of advDays(a.id))S.days[k].adv=null;S.adv=S.adv.filter(x=>x!==a);save();draw()})};
}

function drawBook(){
  const K=keys(),P=[],advs=S.adv,name=id=>advs.find(a=>a.id===id)?.n,cov=K.map(k=>S.days[k]).filter(d=>d.photo).sort((a,b)=>!!b.adv-!!a.adv)[0];
  P.push(`<div class="pg cover"><h3>${esc(S.title)}</h3>${cov?`<figure><img data-p="${cov.photo}" alt=""></figure>`:''}<p>${esc(S.name)} 쓰고 찍음<br>${short(S.start)} ~ ${short(S.end)}</p></div>`);
  P.push(`<div class="pg"><div class="top"><h3>이번 방학에 하기로 한 것</h3></div><div><h4>모험</h4><ol>${advs.map(a=>{const k=advDays(a.id);return`<li><span>${esc(a.n)}</span>${k.length?short(k[0])+' 다녀옴':''}</li>`}).join('')}</ol></div><div><h4>책 읽기</h4><p>${S.goal}권에 도전해서 ${S.books.length}권을 읽었어요.</p></div>`);
  for(const k of K){const d=S.days[k],done=d.todos.filter(t=>t.d);P.push(`<div class="pg"><div class="top"><h3>${nice(k)}</h3><span>${d.mood==null?'':MOODS[d.mood]}</span></div>${name(d.adv)?`<span class="hlx">${esc(name(d.adv))} 간 날</span>`:''}${d.photo?`<figure><img data-p="${d.photo}" alt=""><figcaption>${esc(d.cap)}</figcaption></figure>`:''}${d.did.trim()?`<div><h4>오늘 한 일</h4><p>${esc(d.did)}</p></div>`:''}${d.best.trim()?`<div><h4>제일 좋았던 순간</h4><p>${esc(d.best)}</p></div>`:''}${done.length?`<div><h4>해낸 일</h4><p>${done.map(t=>esc(t.t)).join(', ')}</p></div>`:''}`)}
  for(let i=0;i<S.books.length;i+=25)P.push(`<div class="pg"><div class="top"><h3>내가 읽은 책</h3><span>${i+1}~${Math.min(i+25,S.books.length)}권</span></div><ol>${S.books.slice(i,i+25).map((b,j)=>`<li><b>${i+j+1}</b><span>${esc(b.t)}${b.l?' : '+esc(b.l):''}</span>${'★'.repeat(b.s)}</li>`).join('')}</ol>`);
  P.push(`<div class="pg"><div class="top"><h3>방학을 마치며</h3></div><div class="nums"><div><b>${K.length}</b>기록한 날</div><div><b>${S.books.length}</b>읽은 책</div><div><b>${advs.filter(a=>advDays(a.id).length).length}</b>다녀온 모험</div><div><b>${K.filter(k=>S.days[k].photo).length}</b>베스트 사진</div></div><p id="endp">${esc(S.end_note)}</p>`);
  $('#main').innerHTML=`<div class="noprint"><h2>지금까지 만든 내 책 <small>${P.length}쪽</small></h2><div class="row"><button class="btn go" id="pr">책 인쇄하기</button><button class="btn hl" id="ex">책 파일 저장하기</button><button class="btn" id="im">책 파일 불러오기</button><button class="btn" id="ed">제목과 색 고치기</button>${S.demo?'<button class="btn" id="cl">예시 지우고 시작하기</button>':''}</div>
  <p class="tip">일주일에 한 번은 책 파일을 저장해 두세요. 그 파일을 아빠 컴퓨터에서 불러와도 인쇄할 수 있어요.</p><label for="en" style="display:block;margin-top:14px"><b>마지막 쪽에 넣을 말</b><textarea id="en" maxlength="400" style="min-height:76px" placeholder="방학이 끝나는 날 적어요">${esc(S.end_note)}</textarea></label></div>
  <div class="book">${P.map((p,i)=>`<article class="page">${p}${i?`<div class="no">${i+1}</div></div>`:''}</article>`).join('')}</div>`;
  const fit=()=>{for(const e of document.querySelectorAll('.pg')){let f=3.2;e.style.fontSize='';while(e.scrollHeight>e.clientHeight+1&&f>1.8){f-=.1;e.style.fontSize=f+'cqw'}}};fit();document.fonts?.ready.then(fit);
  $('#en').oninput=e=>{$('#endp').textContent=S.end_note=e.target.value;fit();save()};
  const inFrame=window!==top,later=()=>toast('시안 화면에서는 인쇄와 저장이 안 돼요. 사이트에 올리면 돼요.');
  $('#pr').onclick=async()=>{if(inFrame)return later();await Promise.all([...document.images].map(i=>i.decode?.().catch(()=>{})));print()};
  $('#ex').onclick=inFrame?later:dump;$('#im').onclick=()=>ask('지금 이 태블릿에 있는 기록이 불러온 책으로 바뀌어요. 먼저 책 파일을 저장했나요?','불러오기',load);$('#ed').onclick=()=>drawSetup(S);
  if($('#cl'))$('#cl').onclick=()=>ask('예시 기록을 모두 지우고 내 책을 시작할까요?','시작하기',async()=>{await wipe();S=null;view='day';draw()});
}

const wipe=async()=>{clearTimeout(timer);timer=0;await req('kv','readwrite',o=>o.clear());await req('photos','readwrite',o=>o.clear());for(const k in urls)URL.revokeObjectURL(urls[k]);urls={}};
const b64=b=>new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(b)});
async function dump(){
  const photos={};for(const k in S.days){const id=S.days[k].photo;if(id){const b=await req('photos','readonly',o=>o.get(id));if(b)photos[id]=await b64(b)}}
  const f=new File([JSON.stringify({app:'vacation-book',state:S,photos})],`${S.title.replace(/[\\/:*?"<>|]/g,'')}_${today()}.json`,{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);toast('책 파일을 저장했어요. 다운로드 폴더를 확인해 주세요.');
}
function load(){
  const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{try{
    const j=JSON.parse(await i.files[0].text());if(j.app!=='vacation-book'||!j.state?.days)throw 0;
    const ph=[];for(const k in j.photos)if(/^data:image\/jpeg;base64,/.test(j.photos[k])){const s=atob(j.photos[k].split(',')[1]);ph.push([k,new Blob([Uint8Array.from(s,c=>c.charCodeAt())],{type:'image/jpeg'})])}
    await wipe();for(const[k,b]of ph)await req('photos','readwrite',o=>o.put(b,k));S=j.state;await flush();view='book';draw();toast('책을 불러왔어요.')}catch{toast('방학 책 파일이 아니에요.')}};i.click();
}

// 둘러보기용 예시. 사진은 그 자리에서 그린다.
async function demo(){
  const t=today(),art=(f)=>new Promise(r=>{const c=document.createElement('canvas');c.width=1200;c.height=900;f(c.getContext('2d'));c.toBlob(r,'image/jpeg',.9)});
  const tri=(g,c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()},sky=(g,a,b)=>{const q=g.createLinearGradient(0,0,0,900);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,1200,900)};
  const m=await art(g=>{sky(g,'#7fb8ea','#e9f4fb');g.fillStyle='#fff3c4';g.beginPath();g.arc(930,190,80,0,7);g.fill();tri(g,'#a9c3dc',[0,900],[330,330],[700,900]);tri(g,'#8aa9c8',[300,900],[760,210],[1200,900]);tri(g,'#fff',[668,350],[760,210],[850,352],[790,330],[750,372],[710,326]);tri(g,'#4d7f68',[0,900],[0,690],[420,600],[1200,780],[1200,900]);for(let i=0;i<9;i++)tri(g,'#2f5d4b',[40+i*140,820],[90+i*140,650+i%3*30],[140+i*140,820])});
  const n=await art(g=>{sky(g,'#141d4d','#51609e');g.fillStyle='#fff';for(let i=0;i<70;i++)g.fillRect(i*173%1200,i*97%480,4,4);tri(g,'#26356b',[0,900],[0,560],[300,430],[640,590],[950,450],[1200,560],[1200,900]);g.fillStyle='#2f4a3d';g.fillRect(0,730,1200,170);tri(g,'#f2a33c',[380,780],[620,440],[860,780]);tri(g,'#ffd98a',[560,780],[620,520],[690,780]);tri(g,'#e4572e',[950,790],[985,690],[1020,790])});
  const ids=[uid(),uid()];await wipe();for(const[i,b]of[[0,m],[1,n]])await req('photos','readwrite',o=>o.put(b,ids[i]));
  const A=['등산','일본 여행','캠핑'].map(x=>({id:uid(),n:x})),e=(o)=>({todos:[],did:'',best:'',mood:null,photo:null,cap:'',adv:null,...o}),td=(s,d=true)=>s.split('|').map(x=>({t:x,d}));
  S={v:1,demo:true,name:'하늘이',title:'하늘이의 겨울방학',start:shift(t,-4),end:shift(t,46),goal:100,pen:PENS[0],adv:A,end_note:'',days:{
    [shift(t,-3)]:e({todos:td('줄넘기 100번|책 두 권 읽기'),did:'눈이 와서 놀이터에서 눈사람을 만들었다. 코는 당근 대신 귤로 했다.',best:'눈사람이 안 넘어지고 저녁까지 서 있었던 것',mood:1}),
    [shift(t,-2)]:e({todos:td('등산 가방 싸기|물통 챙기기'),did:'아빠랑 산에 올라갔다. 처음엔 다리가 아팠는데 정상에서 컵라면을 먹으니까 하나도 안 아팠다.',best:'정상에서 우리 집을 찾은 순간',mood:0,photo:ids[0],cap:'드디어 정상!',adv:A[0].id}),
    [shift(t,-1)]:e({todos:td('텐트 치는 거 돕기|별 세어 보기'),did:'텐트를 쳤다. 내가 망치로 못을 네 개 박았다. 밤에는 별이 진짜 많았다.',best:'마시멜로를 안 태우고 구운 것',mood:0,photo:ids[1],cap:'우리 텐트의 밤',adv:A[2].id}),
    [t]:e({todos:[...td('캠핑 가방 정리하기'),...td('책 한 권 읽기|수학 두 쪽',false)]})},
    books:'우주로 간 고양이:고양이가 우주복을 입어서 웃겼다:3|도서관의 비밀:비밀 문이 나올 때 떨렸다:2|바다 밑 우체국::2|용이 사는 부엌:나도 용이랑 요리하고 싶다:3|거꾸로 가는 시계::1|숲속 야구단:마지막 홈런이 최고:3|구름 만드는 할머니::2'.split('|').map((x,i)=>{const[a,l,s]=x.split(':');return{t:a,l,s:+s,k:shift(t,-4+(i>>1))}})};
  await flush();view='day';cur=t;draw();
}

(async()=>{db=await open();try{S=await req('kv','readonly',o=>o.get('state'))||null}catch{S=null}draw();
  if('serviceWorker'in navigator&&/^(https:|http:\/\/localhost)/.test(location.href)&&window===top)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
}
