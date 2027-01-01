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
function canFamilyDetails(m){return isAdmin(m)||has(m,'Documentation','Operations');}
function rashanMonthly(rows){const byMonth=new Map();for(const r of rows||[]){const month=String(r.month||'');if(!/^\d{4}-\d{2}$/.test(month))continue;if(!byMonth.has(month))byMonth.set(month,new Set());const status=String(r.status||'').toLowerCase();if(status==='delivered'||status==='dilevered')byMonth.get(month).add(r.family_no??r.registration??r.id);}return [...byMonth.entries()].sort((a,b)=>b[0].localeCompare(a[0])).map(([month,families])=>({month,delivered_families:families.size}));}
function normName(x){return String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function isAssignedName(value,m){const v=normName(value);if(!v)return false;if(v===normName(m.member_id)||v===normName(m.name))return true;return String(value||'').split(/[,;/&]|\band\b/i).some(x=>normName(x)===normName(m.name)||normName(x)===normName(m.member_id));}
function familyAssignments(f,m,rashan,records){
 const out=[];const seen=new Set();const add=a=>{const k=JSON.stringify(a);if(!seen.has(k)){seen.add(k);out.push(a);}};
 for(const r of rashan||[]){if(Number(r.family_no)===Number(f.family_no)&&(isAssignedName(r.assigned_to,m)||isAssignedName(r.delivered_by,m)))add({purpose:'Rashan delivery',month:r.month||'',status:r.status||'Pending',due_date:r.delivery_date||''});}
 if(isAssignedName(f.delivery_responsibility,m)&&!out.some(a=>a.purpose==='Rashan delivery'))add({purpose:'Rashan delivery',month:'',status:f.status||'',due_date:''});
 const st=String(f.status||'').toLowerCase();
 if((st.includes('pending')||st.includes('visit')||st.includes('reverification'))&&isAssignedName(f.verified_by,m))add({purpose:st.includes('reverification')?'Reverification':'Verification',month:'',status:f.status||'',due_date:''});
 return out;
}
function familyView(f,m,assignments=[]){const o={family_no:f.family_no,label:'Family No. '+f.family_no,section:f.section,case_type:f.case_type,status:f.status};if(canFamilyDetails(m))Object.assign(o,{registration:f.registration,exact_name:f.exact_name,address:f.address,phone:f.phone,city:f.city,members_count:f.members_count,under18:f.under18,house_status:f.house_status,income:f.income,widow:f.widow,verified_label:f.verified_label,verified_on:f.verified_on,addition_month:f.addition_month,reference_name:f.reference_name,verified_by:f.verified_by,delivery_responsibility:f.delivery_responsibility});else o.assignments=assignments;return o;}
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
async function handle(req,env){if(req.method==='OPTIONS')return json({ok:true});const u=new URL(req.url);let body={};if(req.method==='POST')body=await req.json().catch(()=>({}));
if(u.pathname==='/api/health')return json({ok:true,service:'kaar-e-kamal-portal'});
if(u.pathname==='/api/login'){const id=clean(body.member_id).trim().toUpperCase(),pw=String(body.password||'').trim();const m=await env.DB.prepare('SELECT * FROM members WHERE member_id=? AND active=1').bind(id).first();const hash=await hashPw(pw,m?.salt||'AAAAAAAAAAAAAAAAAAAAAA==');if(!m||hash!==m.password_hash)return json({error:'Incorrect Member ID or password. Check Caps Lock and try again.'},401);const token=b64(crypto.getRandomValues(new Uint8Array(32)));await env.DB.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(await sha(token),id,Date.now()+30*864e5).run();const p=await env.DB.prepare('SELECT mime,data_base64 FROM photos WHERE member_id=?').bind(id).first();return json({token,member:publicMember(m,m),must_change:!!m.must_change,photo:p?`data:${p.mime};base64,${p.data_base64}`:null});}
if(u.pathname==='/api/sync'){if(await sha(req.headers.get('x-sync-secret')||'')!=='IBCgmbZGEn4VdxQXnIZj0auhggXuStdJQnGEDUfahrI=')return json({error:'Unauthorized'},401);let counts={};const stmts=[];
 for(const d of body.donations||[]){if(d.month<'2026-12')continue;stmts.push(env.DB.prepare('INSERT INTO donations VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(source_key) DO UPDATE SET month=excluded.month,weekday=excluded.weekday,amount=excluded.amount,donor_name=excluded.donor_name,member_id=excluded.member_id,category=excluded.category,rg=excluded.rg').bind(d.source_key,d.month,d.weekday||'',Math.round(d.amount),clean(d.donor_name),d.member_id||null,d.category||'External Donor',d.rg||null,d.source_key));}
 for(const r of body.rashan||[]){if(r.month<'2026-12')continue;stmts.push(env.DB.prepare('INSERT INTO rashan(id,month,family_no,registration,case_type,delivery_date,assigned_to,delivered_by,amount,status,card_status,source_key) VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(source_key) DO UPDATE SET month=excluded.month,family_no=excluded.family_no,registration=excluded.registration,case_type=excluded.case_type,delivery_date=excluded.delivery_date,assigned_to=excluded.assigned_to,delivered_by=excluded.delivered_by,amount=excluded.amount,status=excluded.status,card_status=excluded.card_status').bind(r.source_key,r.month,r.family_no||null,r.registration||'',clean(r.case_type),r.delivery_date||'',clean(r.assigned_to),clean(r.delivered_by),Math.round(r.amount||0),clean(r.status),clean(r.card_status),r.source_key));}
 for(const f of body.families||[]){stmts.push(env.DB.prepare(`INSERT INTO families(family_no,registration,section,case_type,status,city,members_count,under18,house_status,income,widow,verified_label,verified_on,addition_month,reference_name,verified_by,delivery_responsibility,exact_name,address,phone,source_key) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(family_no) DO UPDATE SET registration=excluded.registration,section=excluded.section,case_type=excluded.case_type,status=excluded.status,city=excluded.city,members_count=excluded.members_count,under18=excluded.under18,house_status=excluded.house_status,income=excluded.income,widow=excluded.widow,verified_label=excluded.verified_label,verified_on=excluded.verified_on,addition_month=excluded.addition_month,reference_name=excluded.reference_name,verified_by=excluded.verified_by,delivery_responsibility=excluded.delivery_responsibility,exact_name=excluded.exact_name,address=excluded.address,phone=excluded.phone`).bind(f.family_no,f.registration,f.section,clean(f.case_type),clean(f.status),clean(f.city),String(f.members_count||''),String(f.under18||''),clean(f.house_status),clean(f.income),clean(f.widow),f.verified_label,clean(f.verified_on),clean(f.addition_month),clean(f.reference_name),clean(f.verified_by),clean(f.delivery_responsibility),clean(f.exact_name),clean(f.address),clean(f.phone),f.source_key));}
 for(let i=0;i<stmts.length;i+=50)await env.DB.batch(stmts.slice(i,i+50));counts={donations:(body.donations||[]).filter(x=>x.month>='2026-12').length,rashan:(body.rashan||[]).filter(x=>x.month>='2026-12').length,families:(body.families||[]).length,unmatched:body.unmatched||[]};await env.DB.prepare('INSERT INTO sync_log(source,summary,created_at) VALUES(?,?,?)').bind(body.source||'sync',JSON.stringify(counts),new Date().toISOString()).run();return json({ok:true,counts});}
const m=await auth(req,env);if(!m)return json({error:'Login required'},401);
if(u.pathname==='/api/logout'){await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha((req.headers.get('authorization')||'').replace('Bearer ',''))).run();return json({ok:true});}
if(u.pathname==='/api/change-password'){const pw=String(body.password||'').trim();const current=String(body.current_password||'').trim();if(!current||await hashPw(current,m.salt)!==m.password_hash)return json({error:'Current password is incorrect.'},400);if(pw.length<8)return json({error:'Password must be at least 8 characters.'},400);if(pw===current)return json({error:'New password must be different from the temporary password.'},400);const salt=b64(crypto.getRandomValues(new Uint8Array(16)));await env.DB.prepare('UPDATE members SET password_hash=?,salt=?,must_change=0 WHERE member_id=?').bind(await hashPw(pw,salt),salt,m.member_id).run();await env.DB.prepare('DELETE FROM sessions WHERE member_id=? AND token_hash<>?').bind(m.member_id,await sha((req.headers.get('authorization')||'').replace('Bearer ',''))).run();return json({ok:true});}
if(u.pathname==='/api/reset-password'){if(!isAdmin(m))return json({error:'Admin only'},403);const targetId=clean(body.member_id).trim().toUpperCase();const pw=String(body.password||'').trim();if(pw.length<12)return json({error:'Temporary password must be at least 12 characters.'},400);const target=await env.DB.prepare('SELECT member_id FROM members WHERE member_id=? AND active=1').bind(targetId).first();if(!target)return json({error:'Active member not found.'},404);const salt=b64(crypto.getRandomValues(new Uint8Array(16)));await env.DB.prepare('UPDATE members SET password_hash=?,salt=?,must_change=1 WHERE member_id=?').bind(await hashPw(pw,salt),salt,targetId).run();await env.DB.prepare('DELETE FROM sessions WHERE member_id=?').bind(targetId).run();return json({ok:true});}
if(m.must_change&&!['/api/bootstrap','/api/notifications'].includes(u.pathname))return json({error:'Please set your new password first.'},403);
if(u.pathname==='/api/record'){const kind=clean(body.kind).trim().toLowerCase();if(!['notice','blood','hr','graphics','rozgaar','expense','rashan'].includes(kind))return json({error:'Invalid record type'},400);const allowed=isAdmin(m)||(kind==='blood')||(kind==='graphics'&&has(m,'Graphics'))||(kind==='hr'&&has(m,'HR'))||(kind==='expense'&&has(m,'Finance'))||(kind==='rashan'&&has(m,'Operations'))||(kind==='rozgaar'&&has(m,'Rozgaar','Documentation'));if(!allowed)return json({error:'Not allowed'},403);const id=body.id||crypto.randomUUID();const previous=body.id?await env.DB.prepare('SELECT * FROM records WHERE id=?').bind(id).first():null;if(previous&&previous.kind!==kind)return json({error:'Record type cannot be changed'},400);if(previous&&kind==='blood'&&!(isAdmin(m)||has(m,'BDD')||previous.owner_id===m.member_id))return json({error:'Only the appeal owner, Director BDD or an Admin can edit this appeal'},403);const data=body.data&&typeof body.data==='object'?body.data:(previous?parseRecordData(previous):{});let status=clean(body.status).trim();if(kind==='notice')status=status.toLowerCase()==='draft'?'Draft':'Published';if(kind==='blood')status=['closed','resolved'].includes(status.toLowerCase())?(status.toLowerCase()==='closed'?'Closed':'Resolved'):'Open';const recordMonth=String(body.month||data.date||previous?.month||'');if(['expense','rashan'].includes(kind)&&!/^\d{4}-\d{2}/.test(recordMonth))return json({error:'Month is required'},400);if(['expense','rashan'].includes(kind)&&recordMonth.slice(0,7)<'2026-12')return json({error:'Records before December 2026 are not kept in the portal.'},400);const record={id,kind,title:clean(body.title),body:clean(body.body),month:recordMonth,status,data};await env.DB.prepare('INSERT INTO records(id,kind,title,body,month,status,owner_id,data,created_at) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,body=excluded.body,month=excluded.month,status=excluded.status,data=excluded.data').bind(id,kind,record.title,record.body,record.month,record.status,previous?.owner_id||m.member_id,JSON.stringify(data),previous?.created_at||new Date().toISOString()).run();let notifications_sent=0;if(kind==='notice'||kind==='blood')notifications_sent=await syncRecordNotifications(env,record,previous);return json({ok:true,id,notifications_sent});}
if(u.pathname==='/api/record-delete'){const r=await env.DB.prepare('SELECT * FROM records WHERE id=?').bind(body.id).first();if(!r||!['notice','blood','hr','graphics','rozgaar','expense','rashan'].includes(r.kind))return json({error:'Record not found'},404);const allowed=r.kind==='notice'?isAdmin(m):r.kind==='blood'?(isAdmin(m)||has(m,'BDD')||r.owner_id===m.member_id):r.kind==='hr'?(isAdmin(m)||has(m,'HR')):r.kind==='graphics'?(isAdmin(m)||has(m,'Graphics')):r.kind==='rozgaar'?(isAdmin(m)||has(m,'Rozgaar','Documentation')):r.kind==='expense'?(isAdmin(m)||has(m,'Finance')):(isAdmin(m)||has(m,'Operations'));if(!allowed)return json({error:'Not allowed'},403);const notifications_deleted=await deleteRecordNotifications(env,body.id);await env.DB.prepare('DELETE FROM records WHERE id=? AND kind=?').bind(body.id,r.kind).run();return json({ok:true,notifications_deleted});}
if(u.pathname==='/api/notifications'){const notifications=await all(env,"SELECT * FROM records WHERE kind='notification' AND owner_id=? ORDER BY created_at DESC",m.member_id);return json({notifications,unread_notifications:notifications.filter(r=>String(r.status||'').toLowerCase()==='unread').length});}
if(u.pathname==='/api/notifications-read'){let rows=[];if(body.all)rows=await all(env,"SELECT id FROM records WHERE kind='notification' AND owner_id=? AND status='Unread'",m.member_id);else if(body.id)rows=await all(env,"SELECT id FROM records WHERE kind='notification' AND owner_id=? AND id=?",m.member_id,body.id);else return json({error:'Notification id or all is required'},400);for(let i=0;i<rows.length;i+=50)await env.DB.batch(rows.slice(i,i+50).map(r=>env.DB.prepare("UPDATE records SET status='Read' WHERE id=? AND kind='notification' AND owner_id=?").bind(r.id,m.member_id)));const unread=await all(env,"SELECT id FROM records WHERE kind='notification' AND owner_id=? AND status='Unread'",m.member_id);return json({ok:true,marked_read:rows.length,unread_notifications:unread.length});}
if(u.pathname==='/api/bootstrap'){const members=await all(env,'SELECT * FROM members WHERE active=1 ORDER BY member_id');const families=await all(env,'SELECT * FROM families ORDER BY family_no');let donations=await all(env,"SELECT * FROM donations WHERE month>='2026-12' ORDER BY month DESC");const finance=isAdmin(m)||has(m,'Finance');if(!finance){const ownRgMemberIds=new Set(members.filter(x=>x.rg===m.rg).map(x=>x.member_id));const detailed=donations.filter(d=>d.member_id===m.member_id||(m.rg_lead&&d.member_id&&ownRgMemberIds.has(d.member_id)));const detailedKeys=new Set(detailed.map(d=>d.source_key));const totals=new Map();for(const d of donations){if(d.rg!==m.rg||detailedKeys.has(d.source_key))continue;const k=d.month;totals.set(k,(totals.get(k)||0)+Number(d.amount||0));}donations=[...detailed,...[...totals.entries()].map(([month,amount])=>({month,amount,rg:m.rg,category:'RG total only'}))];}const expenses=finance?await all(env,"SELECT * FROM expenses WHERE month>='2026-12' ORDER BY month DESC"):[];const allRashan=await all(env,"SELECT * FROM rashan WHERE month>='2026-12' ORDER BY month DESC");const rashanPrivileged=isAdmin(m)||has(m,'Operations');let rashan=rashanPrivileged?allRashan:[];const rashan_monthly=rashanMonthly(allRashan);const auditMonth=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit'}).format(new Date());const auditExpenses=(isAdmin(m)||has(m,'Audit'))?await all(env,"SELECT * FROM expenses WHERE month>='2026-12'"):[];const rashanAudit=(isAdmin(m)||has(m,'Operations','Audit'))?{new_families_unverified_current_month:families.filter(f=>String(f.addition_month||'').startsWith(auditMonth)&&!f.verified_on).length,finance_pending_current_month:auditExpenses.filter(e=>e.month===auditMonth&&String(e.category||'').toLowerCase().includes('pending')).length,pending_current_month:allRashan.filter(r=>r.month===auditMonth&&!['delivered','dilevered'].includes(String(r.status||'').toLowerCase())).length,missing_status_current_month:allRashan.filter(r=>r.month===auditMonth&&!r.status).length}:{};let allRecords=await all(env,'SELECT * FROM records ORDER BY created_at DESC');const notifications=allRecords.filter(r=>r.kind==='notification'&&r.owner_id===m.member_id);let records=allRecords.filter(r=>r.kind!=='notification').map(r=>recordView(r,m)).filter(Boolean);const visibleFamilies=canFamilyDetails(m)?families.map(f=>familyView(f,m)):families.map(f=>({f,assignments:familyAssignments(f,m,allRashan,allRecords)})).filter(x=>x.assignments.length).map(x=>familyView(x.f,m,x.assignments));const allSettings=Object.fromEntries((await all(env,'SELECT * FROM settings')).map(x=>[x.key,x.value]));const settings=finance?allSettings:Object.fromEntries(Object.entries(allSettings).filter(([k])=>k.startsWith(`rg${m.rg}_target_`)));const photo=await env.DB.prepare('SELECT mime,data_base64 FROM photos WHERE member_id=?').bind(m.member_id).first();return json({member:publicMember(m,m),must_change:!!m.must_change,photo:photo?`data:${photo.mime};base64,${photo.data_base64}`:null,members:members.map(x=>publicMember(x,m)),families:visibleFamilies,family_summary:{total:families.length,assigned:canFamilyDetails(m)?families.length:visibleFamilies.length},rashan_monthly,rashan_summary:{monthly:rashan_monthly,...rashanAudit},donations,expenses,rashan,records,notifications,unread_notifications:notifications.filter(r=>String(r.status||'').toLowerCase()==='unread').length,settings,permissions:{admin:isAdmin(m),finance,operations:isAdmin(m)||has(m,'Operations'),documentation:isAdmin(m)||has(m,'Documentation'),audit:isAdmin(m)||has(m,'Audit'),hr:isAdmin(m)||has(m,'HR'),bdd:isAdmin(m)||has(m,'BDD'),graphics:isAdmin(m)||has(m,'Graphics')}});}
return json({error:'Not found'},404);}
export default {async fetch(req,env){try{return await handle(req,env);}catch(e){return json({error:'Server error. Please try again.'},500);}}};
