const enc=new TextEncoder();
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function hashPw(pw,salt){const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',salt:unb64(salt),iterations:100000,hash:'SHA-256'},k,256));}
async function sha(s){return b64(await crypto.subtle.digest('SHA-256',enc.encode(s)));}
const json=(x,s=200)=>new Response(JSON.stringify(x),{status:s,headers:{'content-type':'application/json','access-control-allow-origin':'https://kaarekamalattock.github.io','access-control-allow-headers':'content-type,authorization,x-sync-secret','access-control-allow-methods':'GET,POST,OPTIONS'}});
const clean=x=>String(x??'').replace(/[\u2014\u2013]/g,'-');
const isAdmin=m=>m.access==='Admin';
const has=(m,...areas)=>isAdmin(m)||areas.some(a=>(m.area||'').toLowerCase().includes(a.toLowerCase()));
async function auth(req,env){const t=(req.headers.get('authorization')||'').replace('Bearer ','');if(!t)return null;const r=await env.DB.prepare('SELECT m.* FROM sessions s JOIN members m ON m.member_id=s.member_id WHERE s.token_hash=? AND s.expires>? AND m.active=1').bind(await sha(t),Date.now()).first();return r;}
async function all(env,sql,...b){return (await env.DB.prepare(sql).bind(...b).all()).results;}
function publicMember(m,viewer){const o={member_id:m.member_id,name:m.name,role:m.role,access:m.access,title:m.title,area:m.area,rg:m.rg,rg_lead:!!m.rg_lead,joining_date:m.joining_date,blood_group:m.blood_group};if(viewer.member_id===m.member_id||isAdmin(viewer)||has(viewer,'HR'))o.phone=m.phone;return o;}
function canFamilyDetails(m){return isAdmin(m);}
function rashanMonthly(rows){const byMonth=new Map();for(const r of rows||[]){const month=String(r.month||'');if(!/^\d{4}-\d{2}$/.test(month))continue;if(!byMonth.has(month))byMonth.set(month,new Set());const status=String(r.status||'').toLowerCase();if(status==='delivered'||status==='dilevered')byMonth.get(month).add(r.family_no??r.registration??r.id);}return [...byMonth.entries()].sort((a,b)=>b[0].localeCompare(a[0])).map(([month,families])=>({month,delivered_families:families.size}));}
function normName(x){return String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function isAssignedName(value,m){const v=normName(value);if(!v)return false;if(v===normName(m.member_id)||v===normName(m.name))return true;return String(value||'').split(/[,;/&]|\band\b/i).some(x=>normName(x)===normName(m.name)||normName(x)===normName(m.member_id));}
const MEMBER_ALIASES={'KK-ATK-M010':['Qurat ul Ain','QuratUlAin Khalid'],'KK-ATK-M041':['Summya'],'KK-ATK-M045':['Hadi Awan','Hadi','Saqib Nawaz'],'KK-ATK-M058':['Ezzat maryam','Eizzat e Maryam']};
function isAssignedMember(value,m){if(isAssignedName(value,m))return true;return (MEMBER_ALIASES[m.member_id]||[]).some(a=>isAssignedName(value,{member_id:'',name:a}));}
function deliveryStatus(value){const v=String(value||'').trim().toLowerCase();if(v==='delivered'||v==='dilevered')return 'Delivered';if(v.includes('pending')||v.includes('assigned'))return 'Pending';return 'Not delivered';}
async function ensureRashanColumns(env){const cols=await all(env,'PRAGMA table_info(rashan)');const names=new Set(cols.map(c=>c.name));for(const [name,type] of [['status_source','TEXT'],['status_marked_by','TEXT'],['status_marked_at','TEXT']])if(!names.has(name))await env.DB.prepare(`ALTER TABLE rashan ADD COLUMN ${name} ${type}`).run();}
function registrationNo(x){const m=String(x?.registration||x||'').match(/(\d+)\s*$/);return m?Number(m[1]):Number(x?.family_number||x?.family_no||0);} function familyLabel(x){return 'Family No. '+registrationNo(x);} function rashanRegistrationNo(r){return registrationNo(r);} function sortRashanRows(rows){return [...(rows||[])].sort((a,b)=>String(b.month||'').localeCompare(String(a.month||''))||rashanRegistrationNo(a)-rashanRegistrationNo(b)||Number(a.family_no||0)-Number(b.family_no||0));} function canMarkRashan(m,r){return isAdmin(m)||has(m,'Operations')||isAssignedMember(r.assigned_to,m)||isAssignedMember(r.delivered_by,m);}
function currentKarachiMonth(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit'}).format(new Date());}
function assignedFamilies(families,m,rashan,records,month){
 const byNo=new Map(families.map(f=>[Number(f.family_no),f]));const byReg=new Map(families.map(f=>[String(f.registration||''),f]));const out=new Map();
 for(const r of rashan||[]){if(r.month!==month)continue;const f=byReg.get(String(r.registration||''))||byNo.get(Number(r.family_no));if(!f||f.section!=='Rashan')continue;if(isAssignedMember(r.assigned_to,m)||isAssignedMember(r.delivered_by,m))out.set(Number(f.family_no),{family_no:f.family_no,family_number:registrationNo(f),registration:f.registration,label:familyLabel(f),section:'Rashan',assignments:[{purpose:'Rashan delivery',month,status:deliveryStatus(r.status),rashan_source_key:r.source_key||r.id,amount:r.amount||0,assigned_to:r.assigned_to||'',status_source:r.status_source||'',status_marked_by:r.status_marked_by||'',status_marked_at:r.status_marked_at||'',can_mark:true}]});}
 for(const f of families){if(f.section!=='Rozgaar')continue;let assigned=isAssignedMember(f.delivery_responsibility,m);if(!assigned)for(const r of records||[]){if(r.kind!=='rozgaar')continue;const d=parseRecordData(r);if(Number(d.family_no)===Number(f.family_no)&&(r.owner_id===m.member_id||isAssignedMember(d.assigned_to,m)||isAssignedMember(d.assigned_member,m)||isAssignedMember(d.owner,m)))assigned=true;}if(assigned)out.set(Number(f.family_no),{family_no:f.family_no,family_number:registrationNo(f),registration:f.registration,label:familyLabel(f),section:'Rozgaar',assignments:[{purpose:'Rozgaar',month,status:'Assigned'}]});}
 return [...out.values()].sort((a,b)=>(a.section==='Rozgaar')-(b.section==='Rozgaar')||a.family_number-b.family_number);
}
function familyView(f,m,assignments=[]){const o={family_no:f.family_no,family_number:registrationNo(f),label:familyLabel(f),section:f.section,case_type:f.case_type,status:f.status};if(canFamilyDetails(m))Object.assign(o,{registration:f.registration,exact_name:f.exact_name,address:f.address,phone:f.phone,city:f.city,members_count:f.members_count,under18:f.under18,house_status:f.house_status,income:f.income,widow:f.widow,verified_label:f.verified_label,verified_on:f.verified_on,addition_month:f.addition_month,reference_name:f.reference_name,verified_by:f.verified_by,delivery_responsibility:f.delivery_responsibility});else o.assignments=assignments;return o;}
function recordView(r,m){
 if(r.kind==='notice')return (isAdmin(m)||String(r.status||'Published').toLowerCase()!=='draft')?r:null;
 if(r.kind==='blood'){
   if(isAdmin(m)||has(m,'BDD')||r.owner_id===m.member_id)return r;
   const raw=parseRecordData(r);const d={patient_name:raw.patient_name||'',blood_group:raw.blood_group||'',date:raw.date||'',urgency:raw.urgency||'',hospital:raw.hospital||'',city:raw.city||'',hb:raw.hb||'',exchange:raw.exchange||'',pick_drop:raw.pick_drop||'',reason:raw.reason||''};
   const parts=[d.blood_group?`Blood group: ${d.blood_group}`:'',d.reason?`Reason: ${d.reason}`:'',d.hospital?`Hospital: ${d.hospital}`:'',d.city?`City: ${d.city}`:'',d.hb?`Hb: ${d.hb}`:'',d.exchange?`Exchange possible: ${d.exchange}`:'',d.pick_drop?`Pick and drop: ${d.pick_drop}`:''].filter(Boolean);
   return {...r,body:parts.join('. '),data:JSON.stringify(d)};
 }
 if(r.kind==='hr')return (isAdmin(m)||has(m,'HR'))?r:null;
 if(r.kind==='graphics')return (isAdmin(m)||has(m,'Graphics'))?r:null;
 if(r.kind==='rozgaar')return (isAdmin(m)||has(m,'Rozgaar','Documentation'))?r:null;
 if(r.kind==='expense')return (isAdmin(m)||has(m,'Finance'))?r:null;
 if(r.kind==='rashan')return (isAdmin(m)||has(m,'Operations'))?r:null;
 return isAdmin(m)?r:null;
}

function parseRecordData(r){try{return JSON.parse(r?.data||'{}');}catch{return{};}}
function notificationKey(record){return record.kind==='notice'?'announcement_id':'appeal_id';}
function formatNotificationDate(value){
 const v=String(value||'');
 const full=v.match(/^(\d{4})-(\d{2})-(\d{2})/);if(full)return `${full[3]}/${full[2]}/${full[1]}`;
 const month=v.match(/^(\d{4})-(\d{2})/);if(month)return `${month[2]}/${month[1]}`;
 return v;
}
function bloodNotificationText(record){
 const data=typeof record.data==='string'?parseRecordData(record):(record.data||{});
 const text=`${record.title||''} ${record.body||''}`;
 const group=clean(data.blood_group||data.bloodGroup||(text.match(/\b(AB|A|B|O)\s*(\+|-)(?:ve)?\b/i)||[])[0]||'').replace(/\s+/g,'').toUpperCase();
 const hospital=clean(data.hospital||(text.match(/hospital\s*[:\-]\s*([^,.;\n]+)/i)||[])[1]||'').trim();
 const city=clean(data.city||(text.match(/city\s*[:\-]\s*([^,.;\n]+)/i)||[])[1]||'').trim();
 const urgency=clean(data.urgency||'').trim();
 const date=formatNotificationDate(data.date||record.month);
 const title=`Blood donation needed${group?` - ${group}`:''}`;
 const parts=[];
 if(group)parts.push(`${group} blood needed`);
 if(hospital)parts.push(`Hospital: ${hospital}`);
 if(city)parts.push(`City: ${city}`);
 if(date)parts.push(`Date: ${date}`);
 if(urgency)parts.push(`Urgency: ${urgency}`);
 parts.push('Open Blood Appeals in the portal for details.');
 return {title,body:parts.join('. ')};
}
function notificationText(record){
 if(record.kind==='blood')return bloodNotificationText(record);
 return {title:record.title,body:record.body};
}
async function syncRecordNotifications(env,record,previous=null){
 const key=notificationKey(record);
 const existing=await all(env,"SELECT * FROM records WHERE kind='notification'");
 const mine=existing.filter(r=>parseRecordData(r)[key]===record.id);
 const status=String(record.status||'').toLowerCase();
 const previousStatus=String(previous?.status||'').toLowerCase();
 const inactive=record.kind==='notice'?status==='draft':['closed','resolved','completed','cancelled','canceled'].includes(status);
 if(inactive){
   if(record.kind==='notice'&&mine.length){
     for(let i=0;i<mine.length;i+=50)await env.DB.batch(mine.slice(i,i+50).map(r=>env.DB.prepare('DELETE FROM records WHERE id=? AND kind=?').bind(r.id,'notification')));
   }else if(record.kind==='blood'&&mine.length){
     const text=notificationText(record);const stmts=mine.map(r=>{const data={...parseRecordData(r),type:'blood',appeal_id:record.id};return env.DB.prepare('UPDATE records SET title=?,body=?,month=?,data=? WHERE id=? AND kind=?').bind(text.title,text.body,record.month,JSON.stringify(data),r.id,'notification');});
     for(let i=0;i<stmts.length;i+=50)await env.DB.batch(stmts.slice(i,i+50));
   }
   return 0;
 }
 const members=await all(env,'SELECT member_id FROM members WHERE active=1 ORDER BY member_id');
 const byOwner=new Map(mine.map(r=>[r.owner_id,r]));
 const now=new Date().toISOString();const stmts=[];const text=notificationText(record);
 const reopened=record.kind==='blood'&&previous&&['closed','resolved','completed','cancelled','canceled'].includes(previousStatus);
 for(const member of members){
   const old=byOwner.get(member.member_id);
   const data=JSON.stringify(record.kind==='notice'?{type:'announcement',announcement_id:record.id}:{type:'blood',appeal_id:record.id});
   if(old)stmts.push(env.DB.prepare(`UPDATE records SET title=?,body=?,month=?,data=?${reopened?",status='Unread'":''} WHERE id=? AND kind=?`).bind(text.title,text.body,record.month,data,old.id,'notification'));
   else stmts.push(env.DB.prepare('INSERT INTO records(id,kind,title,body,month,status,owner_id,data,created_at) VALUES(?,?,?,?,?,?,?,?,?)').bind(`notification-${record.id}-${member.member_id}`,'notification',text.title,text.body,record.month,'Unread',member.member_id,data,now));
 }
 for(let i=0;i<stmts.length;i+=50)await env.DB.batch(stmts.slice(i,i+50));
 return members.length;
}
async function deleteRecordNotifications(env,recordId){
 const existing=await all(env,"SELECT id,data FROM records WHERE kind='notification'");
 const mine=existing.filter(r=>{const d=parseRecordData(r);return d.announcement_id===recordId||d.appeal_id===recordId;});
 for(let i=0;i<mine.length;i+=50)await env.DB.batch(mine.slice(i,i+50).map(r=>env.DB.prepare('DELETE FROM records WHERE id=? AND kind=?').bind(r.id,'notification')));
 return mine.length;
}


const INDUCTION_STATUSES=['New','Under review','Buffer','Approved','Rejected','Completed'];
async function ensureInductionTables(env){
 await env.DB.prepare(`CREATE TABLE IF NOT EXISTS inductions(id TEXT PRIMARY KEY,email TEXT NOT NULL,name TEXT NOT NULL,father_name TEXT NOT NULL,cnic TEXT NOT NULL,phone TEXT NOT NULL,address TEXT NOT NULL,city TEXT NOT NULL,date_of_birth TEXT NOT NULL,reference_name TEXT NOT NULL,current_institute TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'New',reviewed_by TEXT DEFAULT '',reviewed_at TEXT DEFAULT '',sheet_synced_at TEXT DEFAULT '',sheet_status TEXT DEFAULT '',created_at TEXT NOT NULL,updated_at TEXT NOT NULL)`).run();
 await env.DB.prepare(`CREATE TABLE IF NOT EXISTS induction_attempts(id TEXT PRIMARY KEY,ip_hash TEXT NOT NULL,identity_hash TEXT NOT NULL,created_at INTEGER NOT NULL)`).run();
 await env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_inductions_identity ON inductions(cnic,email,phone)`).run();
 await env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_induction_attempts_time ON induction_attempts(created_at)`).run();
}
function inductionText(v,max){return clean(v).replace(/\s+/g,' ').trim().slice(0,max);}
function formatCnic(v){const d=String(v||'').replace(/\D/g,'');return d.length===13?`${d.slice(0,5)}-${d.slice(5,12)}-${d.slice(12)}`:'';}
function formatPhone(v){let d=String(v||'').replace(/\D/g,'');if(d.startsWith('92')&&d.length===12)d='0'+d.slice(2);return /^03\d{9}$/.test(d)?`${d.slice(0,4)}-${d.slice(4)}`:'';}
function parseDob(v){
 const s=String(v||'').trim();let y,m,d;
 let x=s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(x){d=+x[1];m=+x[2];y=+x[3];}
 else{x=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!x)return '';y=+x[1];m=+x[2];d=+x[3];}
 const dt=new Date(Date.UTC(y,m-1,d));if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d)return '';
 const now=new Date();const age=now.getUTCFullYear()-y-((now.getUTCMonth()+1<m||(now.getUTCMonth()+1===m&&now.getUTCDate()<d))?1:0);
 if(age<10||age>100)return '';
 return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}
function validateInduction(body){
 const data={
  email:inductionText(body.email,160).toLowerCase(),name:inductionText(body.name,100),father_name:inductionText(body.father_name,100),
  cnic:formatCnic(body.cnic),phone:formatPhone(body.phone),address:inductionText(body.address,300),city:inductionText(body.city,80),
  date_of_birth:parseDob(body.date_of_birth),reference_name:inductionText(body.reference_name,120),current_institute:inductionText(body.current_institute,160)
 };
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email))return{error:'Please enter a valid email address.'};
 if(data.name.length<3)return{error:'Please enter your full name.'};
 if(data.father_name.length<3)return{error:'Please enter your father name.'};
 if(!data.cnic)return{error:'Please enter CNIC in xxxxx-xxxxxxx-x format.'};
 if(!data.phone)return{error:'Please enter WhatsApp number in 03xx-xxxxxxx format.'};
 if(data.address.length<8)return{error:'Please enter your complete address.'};
 if(data.city.length<2)return{error:'Please enter your city.'};
 if(!data.date_of_birth)return{error:'Please enter a valid date of birth in DD/MM/YYYY format.'};
 if(data.reference_name.length<3)return{error:'Please enter the full name of your reference.'};
 if(data.current_institute.length<2)return{error:'Please enter your current institute.'};
 return{data};
}
async function notifyInduction(env,application){
 const members=await all(env,"SELECT member_id,name,access,area FROM members WHERE active=1 ORDER BY member_id");
 const recipients=members.filter(m=>isAdmin(m)||String(m.area||'').toLowerCase().includes('hr'));
 const now=new Date().toISOString();const month=now.slice(0,7);
 const title='New induction application';
 const body=`${application.name} from ${application.city} submitted an induction application. Open HR and Buffer to review.`;
 const data=JSON.stringify({type:'induction',induction_id:application.id});
 const stmts=recipients.map(m=>env.DB.prepare('INSERT INTO records(id,kind,title,body,month,status,owner_id,data,created_at) VALUES(?,?,?,?,?,?,?,?,?)').bind(`notification-${application.id}-${m.member_id}`,'notification',title,body,month,'Unread',m.member_id,data,now));
 for(let i=0;i<stmts.length;i+=50)await env.DB.batch(stmts.slice(i,i+50));
 return recipients.length;
}
async function submitInduction(req,env,body){
 await ensureInductionTables(env);
 if(String(body.website||'').trim())return json({ok:true,message:'Application received.'},201);
 const started=Number(body.started_at||0);const elapsed=Date.now()-started;
 if(!started||elapsed<2500||elapsed>2*60*60*1000)return json({error:'Please review the form and submit again.'},400);
 const checked=validateInduction(body);if(checked.error)return json({error:checked.error},400);
 const data=checked.data;
 const ip=req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';
 const ipHash=await sha('induction-ip:'+ip);const identityHash=await sha('induction-id:'+data.cnic+':'+data.email);
 const nowMs=Date.now();
 await env.DB.prepare('DELETE FROM induction_attempts WHERE created_at<?').bind(nowMs-24*60*60*1000).run();
 const hour=await env.DB.prepare('SELECT COUNT(*) total FROM induction_attempts WHERE created_at>? AND (ip_hash=? OR identity_hash=?)').bind(nowMs-60*60*1000,ipHash,identityHash).first();
 const day=await env.DB.prepare('SELECT COUNT(*) total FROM induction_attempts WHERE created_at>? AND ip_hash=?').bind(nowMs-24*60*60*1000,ipHash).first();
 if(Number(hour?.total||0)>=5||Number(day?.total||0)>=20)return json({error:'Too many attempts. Please try again later.'},429);
 await env.DB.prepare('INSERT INTO induction_attempts(id,ip_hash,identity_hash,created_at) VALUES(?,?,?,?)').bind(crypto.randomUUID(),ipHash,identityHash,nowMs).run();
 const duplicate=await env.DB.prepare("SELECT id,status FROM inductions WHERE status IN ('New','Under review','Buffer','Approved') AND (cnic=? OR lower(email)=? OR phone=?) ORDER BY created_at DESC").bind(data.cnic,data.email,data.phone).first();
 if(duplicate)return json({error:'An application with these details has already been received. Our team will contact you after review.'},409);
 const id='IND-'+crypto.randomUUID().slice(0,8).toUpperCase();const now=new Date().toISOString();
 const application={id,...data,status:'New',created_at:now,updated_at:now};
 await env.DB.prepare('INSERT INTO inductions(id,email,name,father_name,cnic,phone,address,city,date_of_birth,reference_name,current_institute,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,data.email,data.name,data.father_name,data.cnic,data.phone,data.address,data.city,data.date_of_birth,data.reference_name,data.current_institute,'New',now,now).run();
 const notifications_sent=await notifyInduction(env,application);
 return json({ok:true,id,status:'New',notifications_sent,message:'Application received. Our HR team will review it and contact you.'},201);
}

async function publicImpact(env){
 const HIST={families:82,deliveries:1369,collection:6608046,rashan_expense:6680583};
 const now=new Date();
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit'}).formatToParts(now);
 const year=parts.find(x=>x.type==='year').value,monthNo=parts.find(x=>x.type==='month').value;
 const currentMonth=`${year}-${monthNo}`;
 const monthLabel=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',month:'long',year:'numeric'}).format(now);
 const [don,exp,del,monthly,members,current,sync]=await Promise.all([
  env.DB.prepare("SELECT COALESCE(SUM(amount),0) total FROM donations WHERE month>='2026-12'").first(),
  env.DB.prepare("SELECT COALESCE(SUM(amount),0) total FROM expenses WHERE month>='2026-12'").first(),
  all(env,"SELECT DISTINCT registration FROM rashan WHERE month>='2026-12' AND lower(status) IN ('delivered','dilevered')"),
  env.DB.prepare("SELECT COUNT(*) total FROM families WHERE section='Rashan'").first(),
  env.DB.prepare("SELECT COUNT(*) total FROM members WHERE active=1").first(),
  env.DB.prepare("SELECT COALESCE(SUM(amount),0) total FROM donations WHERE month=?").bind(currentMonth).first(),
  env.DB.prepare("SELECT MAX(created_at) updated_at FROM sync_log").first()
 ]);
 const delivered=await env.DB.prepare("SELECT COUNT(*) total FROM rashan WHERE month>='2026-12' AND lower(status) IN ('delivered','dilevered')").first();
 const newFamilies=new Set(del.map(r=>registrationNo(r)).filter(n=>n>82)).size;
 return {
  families_served:HIST.families+newFamilies,
  families_served_plus:true,
  rashan_deliveries:HIST.deliveries+Number(delivered?.total||0),
  total_collection:HIST.collection+Number(don?.total||0),
  recorded_rashan_expense:HIST.rashan_expense+Number(exp?.total||0),
  monthly_families:Number(monthly?.total||0),
  members:Number(members?.total||0),
  current_month:currentMonth,
  current_month_label:monthLabel,
  current_month_collection:Number(current?.total||0),
  updated_at:sync?.updated_at||now.toISOString()
 };
}
async function handle(req,env){if(req.method==='OPTIONS')return json({ok:true});const u=new URL(req.url);let body={};if(req.method==='POST')body=await req.json().catch(()=>({}));
if(u.pathname==='/api/health')return json({ok:true,service:'kaar-e-kamal-portal'});
if(u.pathname==='/api/public-impact'&&req.method==='GET')return json(await publicImpact(env));
if(u.pathname==='/api/induction'&&req.method==='POST')return submitInduction(req,env,body);
if(u.pathname==='/api/induction-sheet-sync'&&req.method==='POST'){await ensureInductionTables(env);if(await sha(req.headers.get('x-sync-secret')||'')!=='IBCgmbZGEn4VdxQXnIZj0auhggXuStdJQnGEDUfahrI=')return json({error:'Unauthorized'},401);if(Array.isArray(body.ack_ids)&&body.ack_ids.length){const now=new Date().toISOString();const stmts=body.ack_ids.slice(0,200).map(id=>env.DB.prepare('UPDATE inductions SET sheet_synced_at=?,sheet_status=status WHERE id=?').bind(now,String(id)));for(let i=0;i<stmts.length;i+=50)await env.DB.batch(stmts.slice(i,i+50));return json({ok:true,acknowledged:stmts.length});}const applications=await all(env,"SELECT * FROM inductions WHERE sheet_synced_at='' OR sheet_synced_at IS NULL OR sheet_status<>status ORDER BY created_at ASC LIMIT 200");return json({ok:true,applications});}
if(u.pathname==='/api/login'){const id=clean(body.member_id).trim().toUpperCase(),pw=String(body.password||'').trim();const m=await env.DB.prepare('SELECT * FROM members WHERE member_id=? AND active=1').bind(id).first();const hash=await hashPw(pw,m?.salt||'AAAAAAAAAAAAAAAAAAAAAA==');if(!m||hash!==m.password_hash)return json({error:'Incorrect Member ID or password. Check Caps Lock and try again.'},401);const token=b64(crypto.getRandomValues(new Uint8Array(32)));await env.DB.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(await sha(token),id,Date.now()+30*864e5).run();const p=await env.DB.prepare('SELECT mime,data_base64 FROM photos WHERE member_id=?').bind(id).first();return json({token,member:publicMember(m,m),must_change:!!m.must_change,photo:p?`data:${p.mime};base64,${p.data_base64}`:null});}
if(u.pathname==='/api/sync'){await ensureRashanColumns(env);if(await sha(req.headers.get('x-sync-secret')||'')!=='IBCgmbZGEn4VdxQXnIZj0auhggXuStdJQnGEDUfahrI=')return json({error:'Unauthorized'},401);let counts={};const stmts=[env.DB.prepare("DELETE FROM donations WHERE month>='2026-12' AND lower(replace(donor_name,'’',char(39))) IN ('day''s collection','days collection','day collection','total collection','total donations','remaining amount','amount remaining')")];
 for(const d of body.donations||[]){if(d.month<'2026-12')continue;stmts.push(env.DB.prepare('INSERT INTO donations VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(source_key) DO UPDATE SET month=excluded.month,weekday=excluded.weekday,amount=excluded.amount,donor_name=excluded.donor_name,member_id=excluded.member_id,category=excluded.category,rg=excluded.rg').bind(d.source_key,d.month,d.weekday||'',Math.round(d.amount),clean(d.donor_name),d.member_id||null,d.category||'External Donor',d.rg||null,d.source_key));}
 const rashanByKey=new Map();for(const raw of body.rashan||[]){if(!raw.month||raw.month<'2026-12')continue;const key=raw.registration?`rashan-${raw.month}-${raw.registration}`:raw.source_key;if(!key)continue;const r={...raw,family_number:registrationNo(raw),source_key:key};if(!rashanByKey.has(key))rashanByKey.set(key,r);else{const base=rashanByKey.get(key);for(const [k,v] of Object.entries(r)){if(k==='status'||k==='status_source')continue;if(v!==''&&v!==null&&v!==undefined&&v!==0)base[k]=v;}if(String(r.status||'').trim()&&r.status_source==='sheet'){base.status=r.status;base.status_source='sheet';}base.source_key=key;}}
 for(const r of rashanByKey.values()){stmts.push(env.DB.prepare('DELETE FROM rashan WHERE month=? AND registration=? AND source_key<>?').bind(r.month,r.registration||'',r.source_key));const sheetStatus=r.status_source==='sheet'&&String(r.status||'').trim();stmts.push(env.DB.prepare(`INSERT INTO rashan(id,month,family_no,registration,case_type,delivery_date,assigned_to,delivered_by,amount,status,card_status,source_key,status_source,status_marked_by,status_marked_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(source_key) DO UPDATE SET month=excluded.month,family_no=excluded.family_no,registration=excluded.registration,case_type=CASE WHEN excluded.case_type<>'' THEN excluded.case_type ELSE rashan.case_type END,delivery_date=CASE WHEN excluded.delivery_date<>'' THEN excluded.delivery_date ELSE rashan.delivery_date END,assigned_to=CASE WHEN excluded.assigned_to<>'' THEN excluded.assigned_to ELSE rashan.assigned_to END,delivered_by=CASE WHEN excluded.delivered_by<>'' THEN excluded.delivered_by ELSE rashan.delivered_by END,amount=CASE WHEN excluded.amount<>0 THEN excluded.amount ELSE rashan.amount END,status=CASE WHEN excluded.status_source='sheet' AND trim(excluded.status)<>'' THEN excluded.status WHEN rashan.status_source IN ('manual','sheet') AND trim(rashan.status)<>'' THEN rashan.status ELSE excluded.status END,card_status=CASE WHEN excluded.card_status<>'' THEN excluded.card_status ELSE rashan.card_status END,status_source=CASE WHEN excluded.status_source='sheet' AND trim(excluded.status)<>'' THEN 'sheet' WHEN rashan.status_source IN ('manual','sheet') AND trim(rashan.status)<>'' THEN rashan.status_source ELSE excluded.status_source END,status_marked_by=CASE WHEN excluded.status_source='sheet' AND trim(excluded.status)<>'' THEN 'Operations sheet' WHEN rashan.status_source IN ('manual','sheet') AND trim(rashan.status)<>'' THEN rashan.status_marked_by ELSE '' END,status_marked_at=CASE WHEN excluded.status_source='sheet' AND trim(excluded.status)<>'' THEN excluded.status_marked_at WHEN rashan.status_source IN ('manual','sheet') AND trim(rashan.status)<>'' THEN rashan.status_marked_at ELSE '' END`).bind(r.source_key,r.month,r.family_no||null,r.registration||'',clean(r.case_type),r.delivery_date||'',clean(r.assigned_to),clean(r.delivered_by),Math.round(r.amount||0),clean(r.status||'Pending'),clean(r.card_status),r.source_key,clean(r.status_source||'manual_assignment'),sheetStatus?'Operations sheet':'',sheetStatus?new Date().toISOString():''));}
 for(const r of body.records||[]){if(r.kind!=='rashan'||!r.id||String(r.month||'')<'2026-12')continue;stmts.push(env.DB.prepare('INSERT INTO records(id,kind,title,body,month,status,owner_id,data,created_at) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,body=excluded.body,month=excluded.month,status=excluded.status,data=excluded.data').bind(r.id,'rashan',clean(r.title),clean(r.body),r.month,clean(r.status||'Note'),'sync',JSON.stringify(r.data||{}),new Date().toISOString()));}
 for(const rawFamily of body.families||[]){const f={...rawFamily,family_number:registrationNo(rawFamily)};stmts.push(env.DB.prepare(`INSERT INTO families(family_no,registration,section,case_type,status,city,members_count,under18,house_status,income,widow,verified_label,verified_on,addition_month,reference_name,verified_by,delivery_responsibility,exact_name,address,phone,source_key) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(family_no) DO UPDATE SET registration=excluded.registration,section=excluded.section,case_type=excluded.case_type,status=excluded.status,city=excluded.city,members_count=excluded.members_count,under18=excluded.under18,house_status=excluded.house_status,income=excluded.income,widow=excluded.widow,verified_label=excluded.verified_label,verified_on=excluded.verified_on,addition_month=excluded.addition_month,reference_name=excluded.reference_name,verified_by=excluded.verified_by,delivery_responsibility=excluded.delivery_responsibility,exact_name=excluded.exact_name,address=excluded.address,phone=excluded.phone`).bind(f.family_no,f.registration,f.section,clean(f.case_type),clean(f.status),clean(f.city),String(f.members_count||''),String(f.under18||''),clean(f.house_status),clean(f.income),clean(f.widow),f.verified_label,clean(f.verified_on),clean(f.addition_month),clean(f.reference_name),clean(f.verified_by),clean(f.delivery_responsibility),clean(f.exact_name),clean(f.address),clean(f.phone),f.source_key));}
 for(const e of body.expenses||[]){if(!e.source_key||String(e.month||'')<'2026-12')continue;stmts.push(env.DB.prepare('INSERT INTO expenses(id,month,amount,title,category,source_key) VALUES(?,?,?,?,?,?) ON CONFLICT(source_key) DO UPDATE SET month=excluded.month,amount=excluded.amount,title=excluded.title,category=excluded.category').bind(e.source_key,e.month,Math.round(e.amount||0),clean(e.title),clean(e.category),e.source_key));}
for(const [k,v] of Object.entries(body.settings||{})){if(k!=='opening_balance'&&!/^rg[1-4]_target_\d{4}-\d{2}$/.test(k))continue;stmts.push(env.DB.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k,String(Math.round(Number(v)||0))));}
for(let i=0;i<stmts.length;i+=50)await env.DB.batch(stmts.slice(i,i+50));counts={expenses:(body.expenses||[]).filter(x=>x.source_key&&String(x.month||'')>='2026-12').length,settings:Object.keys(body.settings||{}).filter(k=>k==='opening_balance'||/^rg[1-4]_target_\d{4}-\d{2}$/.test(k)).length,donations:(body.donations||[]).filter(x=>x.month>='2026-12').length,rashan:rashanByKey.size,records:(body.records||[]).filter(x=>x.kind==='rashan').length,families:(body.families||[]).length,unmatched:body.unmatched||[]};await env.DB.prepare('INSERT INTO sync_log(source,summary,created_at) VALUES(?,?,?)').bind(body.source||'sync',JSON.stringify(counts),new Date().toISOString()).run();return json({ok:true,counts});}
const m=await auth(req,env);if(!m)return json({error:'Login required'},401);
if(u.pathname==='/api/logout'){await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha((req.headers.get('authorization')||'').replace('Bearer ',''))).run();return json({ok:true});}
if(u.pathname==='/api/change-password'){const pw=String(body.password||'').trim();const current=String(body.current_password||'').trim();if(!current||await hashPw(current,m.salt)!==m.password_hash)return json({error:'Current password is incorrect.'},400);if(pw.length<8)return json({error:'Password must be at least 8 characters.'},400);if(pw===current)return json({error:'New password must be different from the temporary password.'},400);const salt=b64(crypto.getRandomValues(new Uint8Array(16)));await env.DB.prepare('UPDATE members SET password_hash=?,salt=?,must_change=0 WHERE member_id=?').bind(await hashPw(pw,salt),salt,m.member_id).run();await env.DB.prepare('DELETE FROM sessions WHERE member_id=? AND token_hash<>?').bind(m.member_id,await sha((req.headers.get('authorization')||'').replace('Bearer ',''))).run();return json({ok:true});}
if(u.pathname==='/api/members'){if(!isAdmin(m))return json({error:'Admin only'},403);const memberId=clean(body.member_id).trim().toUpperCase();const name=clean(body.name).trim();const pw=String(body.password||'').trim();const rg=Number(body.rg);const joining=clean(body.joining_date).trim();const phone=clean(body.phone).trim();if(!/^KK-ATK-M\d{3}$/.test(memberId)||!name||![1,2,3,4].includes(rg)||!/^\d{4}-\d{2}-\d{2}$/.test(joining)||!phone)return json({error:'Member ID, name, RG, joining date and phone are required.'},400);if(pw.length<12)return json({error:'Temporary password must be at least 12 characters.'},400);const existing=await env.DB.prepare('SELECT member_id FROM members WHERE member_id=?').bind(memberId).first();if(existing)return json({error:'Member ID already exists and cannot be reused.'},409);const role=clean(body.role||'General Member').trim();const title=clean(body.title||role).trim();const area=clean(body.area||role).trim();const access=clean(body.access||'member').trim();if(!['Admin','member'].includes(access))return json({error:'Invalid access level.'},400);const salt=b64(crypto.getRandomValues(new Uint8Array(16)));await env.DB.prepare('INSERT INTO members(member_id,name,role,access,title,area,rg,rg_lead,joining_date,gender,blood_group,phone,password_hash,salt,must_change,active) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,1)').bind(memberId,name,role,access,title,area,rg,body.rg_lead?1:0,joining,clean(body.gender||''),clean(body.blood_group||''),phone,await hashPw(pw,salt),salt).run();return json({ok:true,member_id:memberId,must_change:true});}
if(u.pathname==='/api/reset-password'){if(!isAdmin(m))return json({error:'Admin only'},403);const targetId=clean(body.member_id).trim().toUpperCase();const pw=String(body.password||'').trim();if(pw.length<12)return json({error:'Temporary password must be at least 12 characters.'},400);const target=await env.DB.prepare('SELECT member_id FROM members WHERE member_id=? AND active=1').bind(targetId).first();if(!target)return json({error:'Active member not found.'},404);const salt=b64(crypto.getRandomValues(new Uint8Array(16)));await env.DB.prepare('UPDATE members SET password_hash=?,salt=?,must_change=1 WHERE member_id=?').bind(await hashPw(pw,salt),salt,targetId).run();await env.DB.prepare('DELETE FROM sessions WHERE member_id=?').bind(targetId).run();return json({ok:true});}
if(m.must_change&&!['/api/bootstrap','/api/notifications'].includes(u.pathname))return json({error:'Please set your new password first.'},403);
if(u.pathname==='/api/induction-status'){await ensureInductionTables(env);if(!(isAdmin(m)||has(m,'HR')))return json({error:'Admins and Director HR only'},403);const id=clean(body.id).trim();const status=clean(body.status).trim();if(!id||!INDUCTION_STATUSES.includes(status))return json({error:'Valid application and status are required.'},400);const existing=await env.DB.prepare('SELECT * FROM inductions WHERE id=?').bind(id).first();if(!existing)return json({error:'Application not found.'},404);const now=new Date().toISOString();await env.DB.prepare('UPDATE inductions SET status=?,reviewed_by=?,reviewed_at=?,updated_at=? WHERE id=?').bind(status,`${m.name} (${m.member_id})`,now,now,id).run();const application=await env.DB.prepare('SELECT * FROM inductions WHERE id=?').bind(id).first();return json({ok:true,application});}
if(u.pathname==='/api/rashan-status'){await ensureRashanColumns(env);const key=clean(body.source_key||body.id).trim();let r=key?await env.DB.prepare('SELECT * FROM rashan WHERE source_key=? OR id=?').bind(key,key).first():null;if(!r&&body.month&&(body.family_no||body.registration))r=await env.DB.prepare('SELECT * FROM rashan WHERE month=? AND (family_no=? OR registration=?)').bind(clean(body.month),Number(body.family_no||0),clean(body.registration)).first();if(!r)return json({error:'Rashan record not found'},404);if(!canMarkRashan(m,r))return json({error:'Only the assigned member, Admins or Operations can update this delivery status.'},403);const delivered=body.delivered===true||String(body.status||'').trim().toLowerCase()==='delivered';const status=delivered?'Delivered':'Pending';const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const markedAt=new Date().toISOString();const markedBy=`${m.name} (${m.member_id})`;await env.DB.prepare('UPDATE rashan SET status=?,status_source=?,status_marked_by=?,status_marked_at=?,delivery_date=?,delivered_by=? WHERE source_key=?').bind(status,'manual',markedBy,markedAt,delivered?(r.delivery_date||today):'',delivered?(r.delivered_by||r.assigned_to||m.name):'',r.source_key).run();const updated=await env.DB.prepare('SELECT * FROM rashan WHERE source_key=?').bind(r.source_key).first();return json({ok:true,rashan:updated});}
if(u.pathname==='/api/record'){const kind=clean(body.kind).trim().toLowerCase();if(!['notice','blood','hr','graphics','rozgaar','expense','rashan'].includes(kind))return json({error:'Invalid record type'},400);const allowed=isAdmin(m)||(kind==='blood')||(kind==='graphics'&&has(m,'Graphics'))||(kind==='hr'&&has(m,'HR'))||(kind==='expense'&&has(m,'Finance'))||(kind==='rashan'&&has(m,'Operations'))||(kind==='rozgaar'&&has(m,'Rozgaar','Documentation'));if(!allowed)return json({error:'Not allowed'},403);const id=body.id||crypto.randomUUID();const previous=body.id?await env.DB.prepare('SELECT * FROM records WHERE id=?').bind(id).first():null;if(previous&&previous.kind!==kind)return json({error:'Record type cannot be changed'},400);if(previous&&kind==='blood'&&!(isAdmin(m)||has(m,'BDD')||previous.owner_id===m.member_id))return json({error:'Only the appeal owner, Director BDD or an Admin can edit this appeal'},403);const data=body.data&&typeof body.data==='object'?body.data:(previous?parseRecordData(previous):{});let status=clean(body.status).trim();if(kind==='notice')status=status.toLowerCase()==='draft'?'Draft':'Published';if(kind==='blood')status=['closed','resolved'].includes(status.toLowerCase())?(status.toLowerCase()==='closed'?'Closed':'Resolved'):'Open';const recordMonth=String(body.month||data.date||previous?.month||'');if(['expense','rashan'].includes(kind)&&!/^\d{4}-\d{2}/.test(recordMonth))return json({error:'Month is required'},400);if(['expense','rashan'].includes(kind)&&recordMonth.slice(0,7)<'2026-12')return json({error:'Records before December 2026 are not kept in the portal.'},400);const record={id,kind,title:clean(body.title),body:clean(body.body),month:recordMonth,status,data};await env.DB.prepare('INSERT INTO records(id,kind,title,body,month,status,owner_id,data,created_at) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,body=excluded.body,month=excluded.month,status=excluded.status,data=excluded.data').bind(id,kind,record.title,record.body,record.month,record.status,previous?.owner_id||m.member_id,JSON.stringify(data),previous?.created_at||new Date().toISOString()).run();let notifications_sent=0;if(kind==='notice'||kind==='blood')notifications_sent=await syncRecordNotifications(env,record,previous);return json({ok:true,id,notifications_sent});}
if(u.pathname==='/api/record-delete'){const r=await env.DB.prepare('SELECT * FROM records WHERE id=?').bind(body.id).first();if(!r||!['notice','blood','hr','graphics','rozgaar','expense','rashan'].includes(r.kind))return json({error:'Record not found'},404);const allowed=r.kind==='notice'?isAdmin(m):r.kind==='blood'?(isAdmin(m)||has(m,'BDD')||r.owner_id===m.member_id):r.kind==='hr'?(isAdmin(m)||has(m,'HR')):r.kind==='graphics'?(isAdmin(m)||has(m,'Graphics')):r.kind==='rozgaar'?(isAdmin(m)||has(m,'Rozgaar','Documentation')):r.kind==='expense'?(isAdmin(m)||has(m,'Finance')):(isAdmin(m)||has(m,'Operations'));if(!allowed)return json({error:'Not allowed'},403);const notifications_deleted=await deleteRecordNotifications(env,body.id);await env.DB.prepare('DELETE FROM records WHERE id=? AND kind=?').bind(body.id,r.kind).run();return json({ok:true,notifications_deleted});}
if(u.pathname==='/api/notifications'){const notifications=await all(env,"SELECT * FROM records WHERE kind='notification' AND owner_id=? ORDER BY created_at DESC",m.member_id);return json({notifications,unread_notifications:notifications.filter(r=>String(r.status||'').toLowerCase()==='unread').length});}
if(u.pathname==='/api/notifications-read'){let rows=[];if(body.all)rows=await all(env,"SELECT id FROM records WHERE kind='notification' AND owner_id=? AND status='Unread'",m.member_id);else if(body.id)rows=await all(env,"SELECT id FROM records WHERE kind='notification' AND owner_id=? AND id=?",m.member_id,body.id);else return json({error:'Notification id or all is required'},400);for(let i=0;i<rows.length;i+=50)await env.DB.batch(rows.slice(i,i+50).map(r=>env.DB.prepare("UPDATE records SET status='Read' WHERE id=? AND kind='notification' AND owner_id=?").bind(r.id,m.member_id)));const unread=await all(env,"SELECT id FROM records WHERE kind='notification' AND owner_id=? AND status='Unread'",m.member_id);return json({ok:true,marked_read:rows.length,unread_notifications:unread.length});}
if(u.pathname==='/api/bootstrap'){await ensureRashanColumns(env);await ensureInductionTables(env);const inductions=(isAdmin(m)||has(m,'HR'))?await all(env,'SELECT * FROM inductions ORDER BY created_at DESC'):[];const members=await all(env,'SELECT * FROM members WHERE active=1 ORDER BY member_id');const families=(await all(env,'SELECT * FROM families')).sort((a,b)=>(a.section==='Rozgaar')-(b.section==='Rozgaar')||registrationNo(a)-registrationNo(b));let donations=await all(env,"SELECT * FROM donations WHERE month>='2026-12' ORDER BY month DESC");const finance=isAdmin(m)||has(m,'Finance');const donationMonthlyMap=new Map();for(const d of donations){const x=donationMonthlyMap.get(d.month)||{month:d.month,total:0,entries:0};x.total+=Number(d.amount||0);x.entries++;donationMonthlyMap.set(d.month,x);}const donation_monthly=[...donationMonthlyMap.values()].sort((a,b)=>b.month.localeCompare(a.month));if(!finance){const ownRgMemberIds=new Set(members.filter(x=>x.rg===m.rg).map(x=>x.member_id));const detailed=donations.filter(d=>d.member_id&&ownRgMemberIds.has(d.member_id)&&String(d.category||'Current Member')==='Current Member');const detailedKeys=new Set(detailed.map(d=>d.source_key));const totals=new Map();for(const d of donations){if(d.rg!==m.rg||detailedKeys.has(d.source_key))continue;const k=d.month;totals.set(k,(totals.get(k)||0)+Number(d.amount||0));}donations=[...detailed,...[...totals.entries()].map(([month,amount])=>({month,amount,rg:m.rg,category:'RG total only'}))];}const allExpenses=await all(env,"SELECT * FROM expenses WHERE month>='2026-12' ORDER BY month DESC");const expenseMonthlyMap=new Map();for(const e of allExpenses){const x=expenseMonthlyMap.get(e.month)||{month:e.month,total:0,entries:0};x.total+=Number(e.amount||0);x.entries++;expenseMonthlyMap.set(e.month,x);}const expense_monthly=[...expenseMonthlyMap.values()].sort((a,b)=>b.month.localeCompare(a.month));const expenses=finance?allExpenses:[];const allRashan=sortRashanRows(await all(env,"SELECT * FROM rashan WHERE month>='2026-12' ORDER BY month DESC, family_no ASC"));const rashanPrivileged=isAdmin(m)||has(m,'Operations');let rashan=rashanPrivileged?allRashan.map(r=>({...r,family_number:registrationNo(r),label:familyLabel(r)})):[];const own_rashan=allRashan.filter(r=>isAssignedMember(r.assigned_to,m)||isAssignedMember(r.delivered_by,m)).map(r=>({source_key:r.source_key,month:r.month,family_no:r.family_no,family_number:registrationNo(r),registration:r.registration,label:familyLabel(r),amount:r.amount||0,assigned_to:r.assigned_to||'',status:deliveryStatus(r.status),delivery_date:r.delivery_date||'',status_source:r.status_source||'',status_marked_by:r.status_marked_by||'',status_marked_at:r.status_marked_at||''}));const rashan_monthly=rashanMonthly(allRashan);const auditMonth=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit'}).format(new Date());const auditExpenses=(isAdmin(m)||has(m,'Audit'))?allExpenses:[];const rashanAudit=(isAdmin(m)||has(m,'Operations','Audit'))?{new_families_unverified_current_month:families.filter(f=>f.section==='Rashan'&&String(f.addition_month||'').startsWith(auditMonth)&&!f.verified_on).length,finance_pending_current_month:auditExpenses.filter(e=>e.month===auditMonth&&String(e.category||'').toLowerCase().includes('pending')).length,pending_current_month:allRashan.filter(r=>r.month===auditMonth&&!['delivered','dilevered'].includes(String(r.status||'').toLowerCase())).length,missing_status_current_month:allRashan.filter(r=>r.month===auditMonth&&!r.status).length}:{};let allRecords=await all(env,'SELECT * FROM records ORDER BY created_at DESC');const notifications=allRecords.filter(r=>r.kind==='notification'&&r.owner_id===m.member_id);let records=allRecords.filter(r=>r.kind!=='notification').map(r=>recordView(r,m)).filter(Boolean);const assigned=assignedFamilies(families,m,allRashan,allRecords,auditMonth);const visibleFamilies=canFamilyDetails(m)?families.map(f=>familyView(f,m)):assigned;const familySerials=families.filter(f=>f.section==='Rashan').map(f=>registrationNo(f)).sort((a,b)=>a-b);const allSettings=Object.fromEntries((await all(env,'SELECT * FROM settings')).map(x=>[x.key,x.value]));const settings=isAdmin(m)?allSettings:finance?Object.fromEntries(Object.entries(allSettings).filter(([k])=>k!=='opening_balance')):Object.fromEntries(Object.entries(allSettings).filter(([k])=>k.startsWith(`rg${m.rg}_target_`)));const rashanFamilyCount=families.filter(f=>f.section==='Rashan').length;const rozgaarFamilyCount=families.filter(f=>f.section==='Rozgaar').length;const verificationCounts={verified:families.filter(f=>f.section==='Rashan'&&String(f.status||'').toLowerCase().includes('verified')&&!String(f.status||'').toLowerCase().includes('pending')&&!String(f.status||'').toLowerCase().includes('reverification')).length,pending:families.filter(f=>f.section==='Rashan'&&String(f.status||'').toLowerCase().includes('pending')).length,reverification:families.filter(f=>f.section==='Rashan'&&String(f.status||'').toLowerCase().includes('reverification')).length};const familySummary={total:rashanFamilyCount,rashan:rashanFamilyCount,assigned:assigned.filter(f=>f.section==='Rashan').length,assigned_rozgaar:assigned.filter(f=>f.section==='Rozgaar').length,month:auditMonth};if(isAdmin(m)||has(m,'Documentation'))familySummary.verification=verificationCounts;if(isAdmin(m))familySummary.rozgaar=rozgaarFamilyCount;const photo=await env.DB.prepare('SELECT mime,data_base64 FROM photos WHERE member_id=?').bind(m.member_id).first();return json({member:publicMember(m,m),must_change:!!m.must_change,photo:photo?`data:${photo.mime};base64,${photo.data_base64}`:null,members:members.map(x=>publicMember(x,m)),families:visibleFamilies,assigned_families:assigned,family_serials:familySerials,family_summary:familySummary,donation_monthly,expense_monthly,rashan_monthly,rashan_summary:{monthly:rashan_monthly,...rashanAudit},donations,expenses,rashan,own_rashan,records,inductions,notifications,unread_notifications:notifications.filter(r=>String(r.status||'').toLowerCase()==='unread').length,settings,permissions:{admin:isAdmin(m),finance,operations:isAdmin(m)||has(m,'Operations'),documentation:isAdmin(m)||has(m,'Documentation'),audit:isAdmin(m)||has(m,'Audit'),hr:isAdmin(m)||has(m,'HR'),bdd:isAdmin(m)||has(m,'BDD'),graphics:isAdmin(m)||has(m,'Graphics')}});}
return json({error:'Not found'},404);}
export default {async fetch(req,env){try{return await handle(req,env);}catch(e){return json({error:'Server error. Please try again.'},500);}}};
