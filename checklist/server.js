// 저장소와 이야기하는 곳. rpc(이름, 값)만 쓰면 진짜 서버든 시안이든 똑같이 움직인다.
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const day=s=>new Date(s+'T12:00:00');
const plus=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)};
const DEMO=!CONFIG.url;

async function rpc(name,args){
  if(DEMO)return demo(name,args);
  const r=await fetch(`${CONFIG.url}/rest/v1/rpc/${name}`,{method:'POST',signal:AbortSignal.timeout(12000),
    headers:{'Content-Type':'application/json',apikey:CONFIG.key},body:JSON.stringify(args)});
  if(!r.ok)throw Error(r.status);
  return r.json();
}

// 시안용 가짜 서버. 규칙은 db/schema.sql과 같다.
let fake;
function demo(name,a){
  const K='checklist-demo',T=iso(new Date());
  if(!fake){
    try{fake=JSON.parse(localStorage.getItem(K))}catch{}
    if(!fake){
      const start=plus(T,-40),tasks=[],checks={};
      [[1,'수학','책 읽기','영어 필사'],[2,'아침에 세수, 이 닦기, 로션','수놀이','잠 잘 준비'],[3,'장난감 정리하기','양치하기','그림책 보기'],[4,'책 읽기','물 마시기','스트레칭'],[5,'8시 이후 간식 안 먹기','운동하기','화 안 내기']]
        .forEach(([m,...l])=>l.forEach(title=>tasks.push({id:tasks.length+1,member:m,title,start,end:null})));
      for(let i=40;i>0;i--)for(const t of tasks)if((i*7+t.id*5)%10<7)checks[t.id+'|'+plus(T,-i)]=1;
      checks['1|'+T]=1;
      fake={pin:null,members:[['빛이','bit'],['온이','on'],['딸','girl'],['엄마','mom'],['아빠','dad']].map(([name,face],i)=>({id:i+1,name,face})),tasks,checks,next:99};
    }
  }
  const save=()=>{try{localStorage.setItem(K,JSON.stringify(fake))}catch{}},ok=()=>(save(),{ok:true});
  if(name==='cl_create'){fake={pin:a.p_pin,members:JSON.parse(a.p_members).map((m,i)=>({id:i+1,...m})),tasks:[],checks:{},next:99};save();return{token:'demo',code:'SAMPLE22'}}
  if(name==='cl_join')return{token:'demo',needPin:!fake.pin};
  if(name==='cl_state')return structuredClone({today:T,needPin:!fake.pin,members:fake.members,tasks:fake.tasks,
    checks:Object.keys(fake.checks).filter(k=>{const d=k.split('|')[1];return d>=a.p_from&&d<=a.p_to})});
  if(name==='cl_check'){
    const t=fake.tasks.find(t=>t.id===a.p_task),k=a.p_task+'|'+a.p_day;
    if(!t||a.p_day>T||a.p_day<t.start||(t.end&&a.p_day>=t.end))return{error:'task'};
    if(a.p_done)fake.checks[k]=1;else delete fake.checks[k];
    return ok();
  }
  const p=a.p||{},txt=(p.text||'').trim(),t=fake.tasks.find(t=>t.id===p.id);
  if(!fake.pin){if(a.p_action!=='first_pin')return{error:'nopin'};fake.pin=a.p_pin;return ok()}
  if(a.p_pin!==fake.pin)return{error:'pin'};
  switch(a.p_action){
    case'open':return{ok:true,code:'시안이라 없음',devices:[{id:1,name:'이 기기',seen:T,me:true}]};
    case'task_add':fake.tasks.push({id:fake.next++,member:p.id,title:txt,start:T,end:null});break;
    case'task_name':t.title=txt;break;
    case'task_end':if(t.start>=T)fake.tasks=fake.tasks.filter(x=>x!==t);else t.end=T;delete fake.checks[t.id+'|'+T];break;
    case'member_name':fake.members.find(m=>m.id===p.id).name=txt;break;
    case'member_add':fake.members.push({id:fake.next++,name:txt,face:p.face});break;
    case'member_off':fake.members=fake.members.filter(m=>m.id!==p.id);fake.tasks=fake.tasks.filter(t=>t.member!==p.id);break;
    case'family_off':fake=null;try{localStorage.removeItem(K)}catch{}return{ok:true};
    case'pin':fake.pin=txt;break;
  }
  return ok();
}
