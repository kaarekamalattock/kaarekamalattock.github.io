const $=s=>document.querySelector(s);
const money=n=>'PKR '+Number(n||0).toLocaleString('en-PK');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function formatDate(value,options={}){
  if(value===null||value===undefined||value==='')return '';
  if(value instanceof Date&&!Number.isNaN(value.getTime())){
    const d=String(value.getDate()).padStart(2,'0'),m=String(value.getMonth()+1).padStart(2,'0'),y=value.getFullYear();
    return options.monthName?`${MONTHS[value.getMonth()]} ${y}`:`${d}/${m}/${y}`;
  }
  const s=String(value).trim();
  let match=s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ].*)?$/);
  if(match){const mo=Number(match[2]),da=Number(match[3]);if(mo<1||mo>12||da<1||da>31)return '';return options.monthName?`${MONTHS[mo-1]} ${match[1]}`:`${match[3]}/${match[2]}/${match[1]}`;}
  match=s.match(/^(\d{4})[-/](\d{1,2})$/);
  if(match){const m=String(match[2]).padStart(2,'0');return options.monthName?`${MONTHS[Number(m)-1]} ${match[1]}`:`${m}/${match[1]}`;}
  match=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(match)return `${String(match[1]).padStart(2,'0')}/${String(match[2]).padStart(2,'0')}/${match[3]}`;
  match=s.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  if(match)return `${String(match[3]).padStart(2,'0')}/${String(match[2]).padStart(2,'0')}/${match[1]}`;
  match=s.match(/^([A-Za-z]+)\s+(\d{4})$/);
  if(match){const idx=MONTHS.findIndex(m=>m.toLowerCase()===match[1].toLowerCase());if(idx>=0)return options.monthName?`${MONTHS[idx]} ${match[2]}`:`${String(idx+1).padStart(2,'0')}/${match[2]}`;}
  const parsed=new Date(s);
  if(!Number.isNaN(parsed.getTime())&&/\d/.test(s))return formatDate(parsed,options);
  return '';
}
function karachiParts(date=new Date()){
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',day:'2-digit',month:'2-digit',year:'numeric'}).formatToParts(date);
  const value=type=>parts.find(p=>p.type===type)?.value||'';
  return{day:value('day'),month:value('month'),year:value('year')};
}
function currentMonth(date=new Date()){
  const p=karachiParts(date);
  return `${p.year}-${p.month}`;
}
function karachiDate(date=new Date()){
  const p=karachiParts(date);
  return `${p.day}/${p.month}/${p.year}`;
}
const initials=name=>String(name||'Member').trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase();
const cleanText=s=>String(s??'').replace(/[\u2014\u2013]/g,'-');

const ICONS={
  Dashboard:'<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 10v9h11v-9"/><path d="M10 19v-5h4v5"/>',
  Members:'<circle cx="9" cy="8" r="3.5"/><path d="M3.5 20c.7-3.4 2.8-5 5.5-5s4.8 1.6 5.5 5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.1M17.8 15.4c1.5.8 2.4 2.3 2.8 4.6"/>',
  'Member Progress':'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  Finance:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h4"/>',
  'RG Donations':'<path d="M12 21s-7-4.6-9.3-9A5.4 5.4 0 0 1 12 6.4 5.4 5.4 0 0 1 21.3 12C19 16.4 12 21 12 21Z"/>',
  Families:'<path d="M4 20v-8l8-6 8 6v8"/><path d="M9 20v-6h6v6"/>',
  Rashan:'<path d="M4 8h16l-1.5 11h-13L4 8Z"/><path d="M8 8a4 4 0 0 1 8 0"/>',
  'Rozgaar and Education':'<path d="M4 19V6a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2Z"/><path d="M4 19a2 2 0 0 0 2 2h13"/>',
  'Blood Appeals':'<path d="M12 3s6 6.2 6 11a6 6 0 0 1-12 0c0-4.8 6-11 6-11Z"/>',
  'HR and Buffer':'<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.8-4 3.6-6 7.5-6s6.7 2 7.5 6"/>',
  Audit:'<path d="M12 3 5 6v5c0 4.7 2.9 8.2 7 10 4.1-1.8 7-5.3 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  'Graphics Calendar':'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  Reminders:'<path d="M18 9a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"/><path d="M10 21h4"/>',
  'Notices and Events':'<path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h5"/>',
  'Import Records':'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 19h16"/>',
  'Real Data Readiness':'<path d="M5 12h14M12 5v14"/><circle cx="12" cy="12" r="9"/>',
  'My Profile':'<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.8-4 3.6-6 7.5-6s6.7 2 7.5 6"/>',
  More:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  Search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
  Eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  Shield:'<path d="M12 3 5 6v5c0 4.7 2.9 8.2 7 10 4.1-1.8 7-5.3 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  Sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  Moon:'<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/>',
  Logout:'<path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4"/><path d="M15 8l4 4-4 4M19 12H9"/>',
  Wallet:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h5v3h-5a1.5 1.5 0 0 1 0-3Z"/>',
  Calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  Check:'<path d="m5 12 4 4L19 6"/>'
};
const icon=name=>`<span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONS[name]||ICONS.Dashboard}</svg></span>`;
const PAGE_META={
  Dashboard:'Your chapter record for this month',
  Members:'Chapter members, roles and RG assignments',
  'Member Progress':'Admin view of every member contribution and pending work',
  Finance:'Donations and expenses from December 2026',
  'RG Donations':'RG targets, collection and remaining amount',
  Families:'Your assigned rashan this month and Rashan family serial numbers. Rozgaar is separate.',
  Rashan:'Monthly assignments, delivery status and checklist',
  'Rozgaar and Education':'Rozgaar families, education cases and follow up',
  'Blood Appeals':'Blood donation appeals and case details',
  'HR and Buffer':'New member inductions and Buffer progress',
  Audit:'Major checks only',
  'Graphics Calendar':'Planned graphics and ready checks',
  Reminders:'Pending work that needs attention',
  'Notices and Events':'Chapter announcements and upcoming events',
  'Import Records':'Sheet auto update and record import status',
  'Real Data Readiness':'Live data scope and launch checks',
  'My Profile':'Your profile, digital card and password'
};
const PAGE_ORDER=Object.keys(PAGE_META);
let D=null,page='Dashboard',familySection='Rashan',familyFilter='All',familyTab='mine',memberRg='All',financeMonth='All',financeCollectionMonth=null,financeExpenseMonth=null,rashanFilter='All',rashanMonth='All',selectedRg=null;
let knownNotificationIds=new Set(),notificationPollTimer=null,notificationPollBusy=false;

function canSeeFamilyDetails(){return !!D?.permissions?.admin;}
const RASHAN_FAMILY_NUMBERS=[1,2,3,6,7,11,13,14,15,16,19,20,25,28,30,31,32,36,37,38,41,44,47,48,49,50,51,53,54,57,58,60,61,62,63,64,65,66,68,69,71,72,73,74,76,78,79,80,81,82];
function familyNumber(x){const m=String(x?.registration||'').match(/(\d+)\s*$/);return m?Number(m[1]):Number(x?.family_number||x?.family_no||0);} function familyLabel(x){return 'Family No. '+familyNumber(x);}
function assignedFamilies(){return Array.isArray(D?.assigned_families)?[...D.assigned_families].sort((a,b)=>(a.section==='Rozgaar')-(b.section==='Rozgaar')||familyNumber(a)-familyNumber(b)):[];}
function familySerials(){return Array.isArray(D?.family_serials)?D.family_serials:[];}
function totalFamilies(){return Number(D?.family_summary?.total??D?.families?.length??0);}
function rashanPrivileged(){return !!(D?.permissions?.admin||D?.permissions?.operations);} function rashanRegistrationNo(r){return familyNumber(r);} function sortRashanRows(rows){return [...(rows||[])].sort((a,b)=>String(b.month||'').localeCompare(String(a.month||''))||rashanRegistrationNo(a)-rashanRegistrationNo(b)||Number(a.family_no||0)-Number(b.family_no||0));}
function rashanMonthly(){const rows=Array.isArray(D?.rashan_monthly)?D.rashan_monthly:[];const map=new Map(rows.map(x=>[x.month,Number(x.delivered_families||0)]));if(!map.has(currentMonth()))map.set(currentMonth(),0);return [...map.entries()].sort((a,b)=>b[0].localeCompare(a[0])).map(([month,delivered_families])=>({month,delivered_families}));}
function rashanDeliveredIn(month){return rashanMonthly().find(x=>x.month===month)?.delivered_families||0;}
function monthlyCollections(){
  let rows=Array.isArray(D?.donation_monthly)?D.donation_monthly:[];
  if(!rows.length&&D?.permissions?.finance){const map=new Map();for(const d of D.donations||[]){if(!/^\d{4}-\d{2}$/.test(String(d.month||'')))continue;const x=map.get(d.month)||{month:d.month,total:0,entries:0};x.total+=Number(d.amount||0);x.entries++;map.set(d.month,x);}rows=[...map.values()];}
  const map=new Map(rows.map(x=>[x.month,{month:x.month,total:Number(x.total||0),entries:Number(x.entries||0)}]));
  if(!map.has(currentMonth()))map.set(currentMonth(),{month:currentMonth(),total:0,entries:0});
  return [...map.values()].sort((a,b)=>b.month.localeCompare(a.month));
}
function currentMonthCollection(){return monthlyCollections().find(x=>x.month===currentMonth())||{month:currentMonth(),total:0,entries:0};}
function monthlyExpenses(){
  let rows=Array.isArray(D?.expense_monthly)?D.expense_monthly:[];
  if(!rows.length&&D?.permissions?.finance){const map=new Map();for(const e of D.expenses||[]){if(!/^\d{4}-\d{2}$/.test(String(e.month||'')))continue;const x=map.get(e.month)||{month:e.month,total:0,entries:0};x.total+=Number(e.amount||0);x.entries++;map.set(e.month,x);}rows=[...map.values()];}
  const map=new Map(rows.map(x=>[x.month,{month:x.month,total:Number(x.total||0),entries:Number(x.entries||0)}]));
  if(!map.has(currentMonth()))map.set(currentMonth(),{month:currentMonth(),total:0,entries:0});
  return [...map.values()].sort((a,b)=>b.month.localeCompare(a.month));
}
function currentMonthExpense(){return monthlyExpenses().find(x=>x.month===currentMonth())||{month:currentMonth(),total:0,entries:0};}
function sanitizeBootstrap(d){
  if(!d||typeof d!=='object')return d;
  const privileged=!!d.permissions?.admin;
  const rashanPrivileged=!!(d.permissions?.admin||d.permissions?.operations);
  const monthlySource=Array.isArray(d.rashan_monthly)?d.rashan_monthly:(Array.isArray(d.rashan_summary?.monthly)?d.rashan_summary.monthly:[]);
  d.rashan_monthly=monthlySource.filter(x=>/^\d{4}-\d{2}$/.test(String(x?.month||''))).map(x=>({month:x.month,delivered_families:Math.max(0,Number(x.delivered_families||0))})).sort((a,b)=>b.month.localeCompare(a.month));
  d.donation_monthly=(Array.isArray(d.donation_monthly)?d.donation_monthly:[]).filter(x=>/^\d{4}-\d{2}$/.test(String(x?.month||''))&&String(x.month)>='2026-12').map(x=>({month:x.month,total:Math.max(0,Number(x.total||0)),entries:Math.max(0,Math.round(Number(x.entries||0)))})) .sort((a,b)=>b.month.localeCompare(a.month));
  d.expense_monthly=(Array.isArray(d.expense_monthly)?d.expense_monthly:[]).filter(x=>/^\d{4}-\d{2}$/.test(String(x?.month||''))&&String(x.month)>='2026-12').map(x=>({month:x.month,total:Math.max(0,Number(x.total||0)),entries:Math.max(0,Math.round(Number(x.entries||0)))})) .sort((a,b)=>b.month.localeCompare(a.month));
  d.rashan_summary={monthly:d.rashan_monthly,...(rashanPrivileged||d.permissions?.audit?{pending_current_month:Number(d.rashan_summary?.pending_current_month||0),missing_status_current_month:Number(d.rashan_summary?.missing_status_current_month||0),new_families_unverified_current_month:Number(d.rashan_summary?.new_families_unverified_current_month||0),finance_pending_current_month:Number(d.rashan_summary?.finance_pending_current_month||0)}:{})};
  d.own_rashan=(Array.isArray(d.own_rashan)?d.own_rashan:[]).filter(r=>/^\d{4}-\d{2}$/.test(String(r?.month||''))&&Number.isFinite(Number(r.family_no))).map(r=>({source_key:String(r.source_key||''),month:r.month,family_no:Number(r.family_no),family_number:familyNumber(r),registration:String(r.registration||''),label:familyLabel(r),amount:Number(r.amount||0),assigned_to:String(r.assigned_to||''),status:['Delivered','Pending'].includes(r.status)?r.status:'Pending',delivery_date:String(r.delivery_date||''),status_source:String(r.status_source||''),status_marked_by:String(r.status_marked_by||''),status_marked_at:String(r.status_marked_at||'')}));d.own_rashan=sortRashanRows(d.own_rashan);if(Array.isArray(d.rashan))d.rashan=sortRashanRows(d.rashan.map(r=>({...r,family_number:familyNumber(r),label:familyLabel(r)})));
  if(d.settings&&!d.permissions?.admin){d.settings=Object.fromEntries(Object.entries(d.settings).filter(([k])=>k!=='opening_balance'&&(d.permissions?.finance||k.startsWith(`rg${d.member?.rg}_target_`))));}
  if(Array.isArray(d.members)&&!(d.permissions?.admin||d.permissions?.hr))d.members=d.members.map(m=>m.member_id===d.member?.member_id?m:{...m,phone:undefined});
  if(!d.permissions?.finance){d.expenses=[];if(Array.isArray(d.donations)){const ownIds=new Set((d.members||[]).filter(m=>Number(m.rg)===Number(d.member?.rg)).map(m=>m.member_id));d.donations=d.donations.filter(x=>(x.member_id&&ownIds.has(x.member_id)&&String(x.category||'Current Member')==='Current Member')||(Number(x.rg)===Number(d.member?.rg)&&x.category==='RG total only'));}}
  if(d.photo&&!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(d.photo))d.photo=null;
  if(!rashanPrivileged&&Array.isArray(d.rashan)){
    const me=String(d.member?.name||'').toLowerCase(),myId=String(d.member?.member_id||'').toLowerCase();
    d._ownRashanAssignments=d.rashan.filter(r=>{
      const a=String(r.assigned_to||'').toLowerCase(),b=String(r.delivered_by||'').toLowerCase();
      return a===me||b===me||a===myId||b===myId;
    }).map(r=>({month:r.month,family_no:r.family_no,family_number:familyNumber(r),registration:r.registration,label:familyLabel(r),status:r.status,delivery_date:r.delivery_date}));
    d.rashan=[];
  }
  {
    const month=currentMonth();
    const normStatus=x=>{const v=String(x||'').trim().toLowerCase();return v==='delivered'||v==='dilevered'?'Delivered':(v.includes('pending')||v.includes('assigned')?'Pending':'Not delivered');};
    const safeAssigned=(f,a)=>({family_no:Number(f.family_no),family_number:familyNumber(f),registration:String(f.registration||''),label:familyLabel(f),section:f.section==='Rozgaar'?'Rozgaar':'Rashan',assignments:[{purpose:a?.purpose||(f.section==='Rozgaar'?'Rozgaar':'Rashan delivery'),month:a?.month||month,status:f.section==='Rozgaar'?'Assigned':normStatus(a?.status),rashan_source_key:a?.rashan_source_key||'',amount:Number(a?.amount||0),assigned_to:a?.assigned_to||'',status_source:a?.status_source||'',status_marked_by:a?.status_marked_by||'',status_marked_at:a?.status_marked_at||'',can_mark:!!a?.can_mark}]});
    let assigned=[];
    if(Array.isArray(d.assigned_families))assigned=d.assigned_families.filter(f=>Number.isFinite(Number(f.family_no))).map(f=>safeAssigned(f,(f.assignments||[])[0]));
    else{
      const me=String(d.member?.name||'').toLowerCase(),myId=String(d.member?.member_id||'').toLowerCase();
      const rashanRows=(d._ownRashanAssignments||d.rashan||[]).filter(r=>r.month===month&&((d._ownRashanAssignments)||String(r.assigned_to||'').toLowerCase()===me||String(r.delivered_by||'').toLowerCase()===me||String(r.assigned_to||'').toLowerCase()===myId||String(r.delivered_by||'').toLowerCase()===myId));
      assigned=rashanRows.map(r=>safeAssigned({family_no:r.family_no,family_number:familyNumber(r),registration:r.registration,section:'Rashan'},{month,status:r.status}));
      if(!assigned.length&&Array.isArray(d.families))assigned=d.families.flatMap(f=>(f.assignments||[]).filter(a=>a.purpose==='Rashan delivery'&&a.month===month).map(a=>safeAssigned(f,a)));
      const roz=(Array.isArray(d.families)?d.families:[]).filter(f=>f.section==='Rozgaar'&&(f.assignments||[]).some(a=>a.purpose==='Rozgaar')).map(f=>safeAssigned(f,{month}));
      assigned=[...assigned,...roz];
    }
    const seen=new Set();d.assigned_families=assigned.filter(f=>!seen.has(f.family_no)&&seen.add(f.family_no)).sort((a,b)=>(a.section==='Rozgaar')-(b.section==='Rozgaar')||familyNumber(a)-familyNumber(b));
    if(!d.family_summary)d.family_summary={};
    const serialSource=Array.isArray(d.family_serials)&&d.family_serials.length?d.family_serials:(Array.isArray(d.families)?d.families.filter(f=>f.section==='Rashan').map(f=>familyNumber(f)):[]);
    d.family_serials=[...new Set(serialSource.map(Number).filter(Number.isFinite))].sort((a,b)=>a-b);
    if(!d.family_serials.length&&Number(d.family_summary.total||d.family_summary.rashan)>0)d.family_serials=[...RASHAN_FAMILY_NUMBERS];
    const rashanCount=d.family_serials.length||Number(d.family_summary.rashan||d.family_summary.total||0);
    d.family_summary.total=rashanCount;d.family_summary.rashan=rashanCount;d.family_summary.month=month;
    d.family_summary.assigned=d.assigned_families.filter(f=>f.section==='Rashan').length;
    d.family_summary.assigned_rozgaar=d.assigned_families.filter(f=>f.section==='Rozgaar').length;
    if(privileged&&Array.isArray(d.families))d.families=d.families.map(f=>({...f,family_number:familyNumber(f),label:familyLabel(f)})).sort((a,b)=>(a.section==='Rozgaar')-(b.section==='Rozgaar')||familyNumber(a)-familyNumber(b));
    if(!privileged){delete d.family_summary.rozgaar;d.families=d.assigned_families;}
    if(!(privileged||d.permissions?.documentation))delete d.family_summary.verification;
    if(d.family_summary.verification)d.family_summary.verification={verified:Number(d.family_summary.verification.verified||0),pending:Number(d.family_summary.verification.pending||0),reverification:Number(d.family_summary.verification.reverification||0)};
  }
  d.inductions=(d.permissions?.admin||d.permissions?.hr)&&Array.isArray(d.inductions)?d.inductions:[];
  delete d._ownRashanAssignments;
  if(Array.isArray(d.records)){
    d.records=d.records.filter(r=>{
      if(r.kind==='notice')return d.permissions?.admin||String(r.status||'Published').toLowerCase()!=='draft';
      if(r.kind==='blood')return true;
      if(r.kind==='hr')return !!(d.permissions?.admin||d.permissions?.hr);
      if(r.kind==='graphics')return !!(d.permissions?.admin||d.permissions?.graphics);
      if(r.kind==='rozgaar')return !!(d.permissions?.admin||d.permissions?.documentation||String(d.member?.area||'').toLowerCase().includes('rozgaar'));
      if(r.kind==='expense')return !!d.permissions?.finance;
      if(r.kind==='rashan')return !!d.permissions?.operations;
      return !!d.permissions?.admin;
    }).map(r=>{
      if(r.kind!=='blood'||d.permissions?.admin||d.permissions?.bdd||r.owner_id===d.member?.member_id)return r;
      let data={};try{data=typeof r.data==='string'?JSON.parse(r.data||'{}'):(r.data||{});}catch{data={};}
      data={patient_name:data.patient_name||'',blood_group:data.blood_group||'',date:data.date||'',urgency:data.urgency||'',hospital:data.hospital||'',city:data.city||'',hb:data.hb||'',exchange:data.exchange||'',pick_drop:data.pick_drop||'',reason:data.reason||''};
      const body=[data.blood_group?`Blood group: ${data.blood_group}`:'',data.reason?`Reason: ${data.reason}`:'',data.hospital?`Hospital: ${data.hospital}`:'',data.city?`City: ${data.city}`:''].filter(Boolean).join('. ');
      return {...r,body,data:JSON.stringify(data)};
    });
  }
  return d;
}

async function api(path,body){
  const r=await fetch(window.PORTAL_API+path,{
    method:body?'POST':'GET',
    headers:{'content-type':'application/json',authorization:'Bearer '+(localStorage.token||'')},
    body:body?JSON.stringify(body):undefined
  });
  const d=await r.json().catch(()=>({}));
  if(!r.ok){if(r.status===401&&path!=='/api/login'&&localStorage.token){localStorage.removeItem('token');setTimeout(()=>location.reload(),50);}throw new Error(d.error||'Request failed');}
  return d;
}
function toast(text){
  const t=$('#toast');t.textContent=text;t.classList.remove('hidden');
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.add('hidden'),3200);
}
function setThemeIcons(){
  const dark=document.documentElement.classList.contains('dark');
  $('#themeBtn').innerHTML=`<svg viewBox="0 0 24 24">${dark?ICONS.Sun:ICONS.Moon}</svg>`;
  $('#themeBtn2').innerHTML=`<svg viewBox="0 0 24 24">${dark?ICONS.Sun:ICONS.Moon}</svg>`;
}
const BELL_SVG='<svg class="bell-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 9a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/></svg>';
function setBellIcons(){
  for(const id of ['#bellBtn','#bellBtn2']){
    const btn=$(id);if(!btn)continue;
    btn.querySelectorAll('svg').forEach(svg=>svg.remove());
    btn.insertAdjacentHTML('afterbegin',BELL_SVG);
  }
}
function toggleTheme(){
  document.documentElement.classList.toggle('dark');
  localStorage.setItem('kk-portal-theme',document.documentElement.classList.contains('dark')?'dark':'light');
  setThemeIcons();
}
$('#showPw').innerHTML=`<svg viewBox="0 0 24 24">${ICONS.Eye}</svg>`;
document.querySelector('.shield').innerHTML=`<svg viewBox="0 0 24 24">${ICONS.Shield}</svg>`;
$('#logoutBtn').innerHTML=`<svg viewBox="0 0 24 24">${ICONS.Logout}</svg>`;
$('#logoutBtn2').innerHTML=`<svg viewBox="0 0 24 24">${ICONS.Logout}</svg>`;
setBellIcons();
setThemeIcons();
$('#themeBtn').onclick=toggleTheme;
$('#themeBtn2').onclick=toggleTheme;
$('#showPw').onclick=()=>{
  const p=$('#password');p.type=p.type==='password'?'text':'password';
  $('#showPw').setAttribute('aria-label',p.type==='password'?'Show password':'Hide password');
  $('#showPw').title=p.type==='password'?'Show password':'Hide password';
};

function showPublicLanding(){
  $('#loading').classList.add('hidden');$('#app').classList.add('hidden');$('#login').classList.add('hidden');$('#publicLanding').classList.remove('hidden');
  const btn=$('#publicLoginBtn');if(btn)btn.textContent=D?'Open portal':'Sign in / Login';
  if(location.hash==='#login')history.replaceState(null,'','#official');
  window.scrollTo({top:0,behavior:'smooth'});
}
function showMemberLogin(){
  if(D){enterApp();if(D.must_change){page='My Profile';renderNav();render();}return;}
  $('#publicLanding').classList.add('hidden');$('#app').classList.add('hidden');$('#login').classList.remove('hidden');
  history.replaceState(null,'','#login');window.scrollTo(0,0);setTimeout(()=>$('#memberId')?.focus(),60);
}
async function copyPublicText(value,label){
  try{await navigator.clipboard.writeText(value);toast(label+' copied.');}
  catch{
    const input=document.createElement('textarea');input.value=value;input.style.position='fixed';input.style.opacity='0';document.body.appendChild(input);input.select();
    try{document.execCommand('copy');toast(label+' copied.');}catch{toast(value);}
    input.remove();
  }
}

async function loadPublicImpact(){
  try{
    const r=await fetch(window.PORTAL_API+'/api/public-impact',{headers:{accept:'application/json'}});
    if(!r.ok)return;
    const d=await r.json();
    const num=v=>Number.isFinite(Number(v))?Number(v):null;
    document.querySelectorAll('[data-impact]').forEach(el=>{const v=num(d[el.dataset.impact]);if(v!==null)el.textContent=v.toLocaleString('en-PK');});
    document.querySelectorAll('[data-impact-money]').forEach(el=>{const v=num(d[el.dataset.impactMoney]);if(v!==null)el.textContent='PKR '+v.toLocaleString('en-PK');});
    if(d.current_month_label)$('#impactMonth').textContent=d.current_month_label;
    if(d.updated_at){
      const date=new Date(d.updated_at);
      if(!Number.isNaN(date.getTime()))$('#impactUpdated').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',day:'2-digit',month:'2-digit',year:'numeric'}).format(date);
    }
  }catch{}
}
loadPublicImpact();
$('#publicLoginBtn')?.addEventListener('click',showMemberLogin);
$('#publicFooterLoginBtn')?.addEventListener('click',showMemberLogin);
$('#backToPublicBtn')?.addEventListener('click',showPublicLanding);
document.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',event=>{event.stopPropagation();copyPublicText(btn.dataset.copy,btn.dataset.copyLabel||'Number');}));
document.querySelectorAll('[data-account-card]').forEach(card=>{
  const toggle=card.querySelector('.public-account-logo');
  const provider=toggle?.getAttribute('aria-label')?.replace(/^Show | account details$/g,'')||'Account';
  const syncExpanded=()=>{
    const expanded=card.classList.contains('is-revealed')||card.matches(':hover')||card.contains(document.activeElement);
    toggle?.setAttribute('aria-expanded',String(expanded));
    toggle?.setAttribute('aria-label',(card.classList.contains('is-revealed')?'Hide ':'Show ')+provider+' account details');
  };
  const toggleCard=()=>{card.classList.toggle('is-revealed');syncExpanded();};
  toggle?.addEventListener('click',event=>{event.stopPropagation();toggleCard();});
  card.addEventListener('click',event=>{if(!event.target.closest('[data-copy],.public-account-logo'))toggleCard();});
  card.addEventListener('mouseenter',syncExpanded);
  card.addEventListener('mouseleave',syncExpanded);
  card.addEventListener('focusin',syncExpanded);
  card.addEventListener('focusout',()=>setTimeout(syncExpanded,0));
  card.addEventListener('keydown',event=>{if(event.key==='Escape'&&card.classList.contains('is-revealed')){card.classList.remove('is-revealed');toggle?.focus();syncExpanded();}});
});
document.querySelectorAll('.public-faq-list details').forEach(item=>{
  item.addEventListener('toggle',()=>{
    if(!item.open)return;
    document.querySelectorAll('.public-faq-list details[open]').forEach(other=>{if(other!==item)other.open=false;});
  });
});

let inductionStartedAt=0;
function formatInductionDigits(value,groups){const d=String(value||'').replace(/\D/g,'');let out='',pos=0;for(const size of groups){if(pos>=d.length)break;if(out)out+='-';out+=d.slice(pos,pos+size);pos+=size;}return out;}
function formatInductionDob(value){const d=String(value||'').replace(/\D/g,'').slice(0,8);return [d.slice(0,2),d.slice(2,4),d.slice(4,8)].filter(Boolean).join('/');}
function openInduction(){
  const sheet=$('#inductionSheet');if(!sheet)return;
  $('#inductionForm').classList.remove('hidden');$('#inductionSuccess').classList.add('hidden');
  $('#inductionMessage').textContent='';inductionStartedAt=Date.now();
  sheet.classList.remove('hidden');document.body.classList.add('modal-open');
  setTimeout(()=>$('#inductionForm [name="email"]')?.focus(),60);
}
function closeInduction(){$('#inductionSheet')?.classList.add('hidden');document.body.classList.remove('modal-open');}
document.querySelectorAll('[data-open-induction]').forEach(btn=>btn.addEventListener('click',openInduction));
$('#closeInduction')?.addEventListener('click',closeInduction);
$('#cancelInduction')?.addEventListener('click',closeInduction);
$('#doneInduction')?.addEventListener('click',closeInduction);
$('#inductionSheet')?.addEventListener('click',e=>{if(e.target.id==='inductionSheet')closeInduction();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#inductionSheet')?.classList.contains('hidden'))closeInduction();});
$('#inductionForm [name="cnic"]')?.addEventListener('input',e=>{e.target.value=formatInductionDigits(e.target.value,[5,7,1]);});
$('#inductionForm [name="phone"]')?.addEventListener('input',e=>{let d=e.target.value.replace(/\D/g,'');if(d.startsWith('92')&&d.length>11)d='0'+d.slice(2);e.target.value=formatInductionDigits(d.slice(0,11),[4,7]);});
$('#inductionForm [name="date_of_birth"]')?.addEventListener('input',e=>{e.target.value=formatInductionDob(e.target.value);});
$('#inductionForm')?.addEventListener('submit',async e=>{
  e.preventDefault();const form=e.currentTarget,btn=$('#submitInduction'),msg=$('#inductionMessage');
  const data=Object.fromEntries(new FormData(form).entries());data.started_at=inductionStartedAt;
  const email=String(data.email||'').trim();
  const fail=text=>{msg.textContent=text;msg.className='message error-text';};
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return fail('Please enter a valid email address.');
  if(!/^\d{5}-\d{7}-\d$/.test(data.cnic||''))return fail('Please enter CNIC in xxxxx-xxxxxxx-x format.');
  if(!/^03\d{2}-\d{7}$/.test(data.phone||''))return fail('Please enter WhatsApp number in 03xx-xxxxxxx format.');
  if(!/^\d{2}\/\d{2}\/\d{4}$/.test(data.date_of_birth||''))return fail('Please enter date of birth in DD/MM/YYYY format.');
  for(const key of ['name','father_name','address','city','reference_name','current_institute'])if(!String(data[key]||'').trim())return fail('Please fill all required fields.');
  btn.disabled=true;btn.textContent='Submitting...';msg.textContent='';
  try{
    const r=await fetch(window.PORTAL_API+'/api/induction',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
    const result=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(result.error||'Application could not be submitted. Please try again.');
    form.reset();form.classList.add('hidden');$('#inductionSuccess').classList.remove('hidden');
  }catch(err){fail(err.message);}finally{btn.disabled=false;btn.textContent='Submit induction form';}
});

if(location.hash==='#login'&&!localStorage.token)showMemberLogin();

$('#loginForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const btn=$('#loginBtn');
  try{
    $('#loginError').classList.add('hidden');btn.disabled=true;btn.textContent='Signing in...';
    const d=await api('/api/login',{member_id:$('#memberId').value,password:$('#password').value});
    localStorage.token=d.token;showLoading(d);
    D=sanitizeBootstrap(await api('/api/bootstrap'));
    setTimeout(()=>{enterApp();if(D.must_change){page='My Profile';renderNav();render();}},900);
  }catch(err){
    $('#loading').classList.add('hidden');
    $('#loginError').textContent=err.message;$('#loginError').classList.remove('hidden');
  }finally{btn.disabled=false;btn.textContent='Log in to portal';}
});
function showLoading(d){
  $('#loading').classList.remove('hidden');
  $('#loadName').textContent=d.member.name;
  $('#loadMeta').textContent=`${d.member.title||d.member.role} · ${d.member.member_id}`;
  if(d.photo){$('#loadPhoto').src=d.photo;$('#loadPhoto').classList.remove('hidden');$('#loadInitials').classList.add('hidden');}
  else{$('#loadPhoto').classList.add('hidden');$('#loadInitials').classList.remove('hidden');$('#loadInitials').textContent=initials(d.member.name);}
}

function myNotifications(){return Array.isArray(D?.notifications)?D.notifications:[];}
function unreadNotificationCount(){return myNotifications().filter(r=>String(r.status||'').toLowerCase()==='unread').length;}
function updateNotificationBadges(){
  const count=unreadNotificationCount();
  for(const id of ['#bellBadge','#bellBadge2']){const badge=$(id);if(!badge)continue;badge.textContent=count>99?'99+':String(count);badge.classList.toggle('hidden',count===0);}
  for(const id of ['#bellBtn','#bellBtn2']){const btn=$(id);if(btn)btn.setAttribute('aria-label',count?`Notifications, ${count} unread`:'Notifications');}
  if(D)D.unread_notifications=count;
}
function rememberNotifications(){knownNotificationIds=new Set(myNotifications().map(r=>r.id));}
function renderNotifications(){
  const rows=myNotifications(),unread=unreadNotificationCount();
  $('#notificationSummary').textContent=unread?`${unread} unread notification${unread===1?'':'s'}`:'All caught up';
  $('#markAllRead').disabled=unread===0;
  const enable=$('#enableBrowserNotifications');
  if(!('Notification' in window)){enable.textContent='Browser notifications not supported';enable.disabled=true;}
  else if(Notification.permission==='granted'){enable.textContent='Browser notifications enabled';enable.disabled=true;}
  else if(Notification.permission==='denied'){enable.textContent='Browser notifications blocked';enable.disabled=true;}
  else{enable.textContent='Enable browser notifications';enable.disabled=false;}
  $('#notificationList').innerHTML=rows.map(r=>{const isUnread=String(r.status||'').toLowerCase()==='unread';return `<button class="notification-item ${isUnread?'unread':''}" type="button" data-notification-id="${esc(r.id)}"><span class="notification-dot" aria-hidden="true"></span><span class="notification-copy"><strong>${esc(cleanText(r.title))}</strong><span>${esc(cleanText(r.body))}</span><small>${formatDate(r.month)}${isUnread?' · Unread':''}</small></span></button>`;}).join('')||'<div class="empty"><strong>No notifications</strong>Announcements and blood appeals will appear here.</div>';
  document.querySelectorAll('[data-notification-id]').forEach(btn=>btn.onclick=()=>openNotification(btn.dataset.notificationId));
}
function notificationData(r){try{return typeof r.data==='string'?JSON.parse(r.data||'{}'):(r.data||{});}catch(e){return{};}}
function openNotifications(){renderNotifications();$('#notificationSheet').classList.remove('hidden');}
function closeNotifications(){$('#notificationSheet').classList.add('hidden');}
async function markNotificationRead(id){
  const row=myNotifications().find(r=>r.id===id);
  if(row&&String(row.status||'').toLowerCase()==='unread'){
    await api('/api/notifications-read',{id});
    row.status='Read';updateNotificationBadges();renderNotifications();
  }
}
async function openNotification(id){
  try{await markNotificationRead(id);}catch(e){toast(e.message);}
  closeNotifications();const row=myNotifications().find(r=>r.id===id);const type=notificationData(row).type;page=type==='blood'?'Blood Appeals':type==='induction'?'HR and Buffer':'Notices and Events';renderNav();render();window.scrollTo({top:0,behavior:'smooth'});
}
async function pollNotifications(){
  if(!D||notificationPollBusy||document.hidden)return;
  notificationPollBusy=true;
  try{
    const result=await api('/api/notifications');
    const fresh=(result.notifications||[]).filter(r=>String(r.status||'').toLowerCase()==='unread'&&!knownNotificationIds.has(r.id));
    D.notifications=result.notifications||[];
    updateNotificationBadges();
    if(!$('#notificationSheet').classList.contains('hidden'))renderNotifications();
    if(fresh.length){
      const first=fresh[0];
      toast(fresh.length===1?`New notification: ${cleanText(first.title)}`:`${fresh.length} new notifications`);
      if('Notification' in window&&Notification.permission==='granted'){
        try{new Notification(cleanText(first.title)||'Kaar-e-Kamal notification',{body:cleanText(first.body),icon:'logo.png',tag:first.id});}catch(e){}
      }
    }
    rememberNotifications();
  }catch(e){}finally{notificationPollBusy=false;}
}
function startNotificationPolling(){
  if(notificationPollTimer)clearInterval(notificationPollTimer);
  notificationPollTimer=setInterval(pollNotifications,60000);
}
$('#bellBtn').onclick=openNotifications;
$('#bellBtn2').onclick=openNotifications;
$('#closeNotifications').onclick=closeNotifications;
$('#notificationSheet').addEventListener('click',e=>{if(e.target.id==='notificationSheet')closeNotifications();});
$('#markAllRead').onclick=async()=>{
  try{await api('/api/notifications-read',{all:true});myNotifications().forEach(r=>r.status='Read');updateNotificationBadges();renderNotifications();toast('All notifications marked read.');}
  catch(e){toast(e.message);}
};
$('#enableBrowserNotifications').onclick=async()=>{
  if(!('Notification' in window))return;
  try{const permission=await Notification.requestPermission();renderNotifications();toast(permission==='granted'?'Browser notifications enabled while the portal is open.':'Browser notifications were not enabled.');}
  catch(e){toast('Browser notifications could not be enabled.');}
};

function enterApp(){
  $('#loading').classList.add('hidden');$('#publicLanding')?.classList.add('hidden');$('#login').classList.add('hidden');$('#app').classList.remove('hidden');
  $('#sideName').textContent=D.member.name;
  $('#sideRole').textContent=D.member.title||D.member.role;
  $('#sideId').textContent=D.member.member_id;
  $('#mobileMember').textContent=`${D.member.name} · ${D.member.member_id}`;
  if(D.photo){$('#sidePhoto').src=D.photo;$('#sidePhoto').classList.remove('hidden');$('#sideInitials').classList.add('hidden');}
  else{$('#sidePhoto').classList.add('hidden');$('#sideInitials').classList.remove('hidden');$('#sideInitials').textContent=initials(D.member.name);}
  $('#topDate').textContent=karachiDate();
  rememberNotifications();updateNotificationBadges();startNotificationPolling();
  renderNav();render();
}
async function logout(){await api('/api/logout',{}).catch(()=>{});localStorage.removeItem('token');location.reload();}
$('#logoutBtn').onclick=logout;$('#logoutBtn2').onclick=logout;

function isRozgaarLead(){return D.permissions.admin||String(D.member.area||'').toLowerCase().includes('rozgaar')||String(D.member.role||'').toLowerCase().includes('rozgaar');}
function visiblePages(){
  if(D.must_change)return ['My Profile'];
  return PAGE_ORDER.filter(p=>{
    if(p==='Member Progress'||p==='Import Records'||p==='Real Data Readiness')return D.permissions.admin;
    if(p==='Audit')return D.permissions.admin||D.permissions.audit;
    if(p==='HR and Buffer')return D.permissions.admin||D.permissions.hr;
    if(p==='Graphics Calendar')return D.permissions.admin||D.permissions.graphics;
    if(p==='Rashan')return true;
    if(p==='Rozgaar and Education')return isRozgaarLead()||D.permissions.documentation;
    return true;
  });
}
function auditItems(){
  const now=karachiParts(),day=Number(now.day),month=`${now.year}-${now.month}`;
  const pending=rashanPrivileged()?D.rashan.filter(r=>r.month===month&&![ 'delivered','dilevered'].includes(String(r.status||'').toLowerCase())).length:Number(D.rashan_summary?.pending_current_month||0);
  return [
    {title:'Rashan not delivered after the 2nd',count:day>2?pending:0,detail:`Monthly rashan delivery for ${formatDate(month,{monthName:true})}`},
    {title:'Operations sheet not completed',count:rashanPrivileged()?D.rashan.filter(r=>r.month===month&&!r.status).length:Number(D.rashan_summary?.missing_status_current_month||0),detail:'Delivery status still missing in Operations record'},
    {title:'New verified families data not uploaded',count:Number(D.rashan_summary?.new_families_unverified_current_month||0),detail:'Verification data for new families this month'},
    {title:'Finance clearance pending at the 5th',count:day>=5?(D.permissions.finance?D.expenses.filter(e=>e.month===month&&String(e.category||'').toLowerCase().includes('pending')).length:Number(D.rashan_summary?.finance_pending_current_month||0)):0,detail:'Finance clearance due by the 5th of the month'}
  ];
}
function badgeFor(p){
  if(!D)return 0;
  if(p==='Rashan')return rashanPrivileged()?D.rashan.filter(r=>![ 'delivered','dilevered'].includes(String(r.status||'').toLowerCase())).length:0;
  if(p==='Families')return assignedFamilies().filter(f=>f.section==='Rashan'&&(f.assignments||[]).some(a=>a.status!=='Delivered')).length;
  if(p==='Audit')return auditItems().reduce((a,x)=>a+x.count,0);
  if(p==='HR and Buffer')return (D.inductions||[]).filter(r=>r.status==='New').length;
  if(p==='Blood Appeals')return D.records.filter(r=>r.kind==='blood'&&!['closed','resolved'].includes(String(r.status||'').toLowerCase())).length;
  if(p==='Reminders')return reminderItems().length;
  return 0;
}
function navButton(p){
  const badge=badgeFor(p);
  return `<button data-page="${esc(p)}" class="${p===page?'active':''}">${icon(p)}<span class="nav-text">${esc(p)}</span>${badge?`<span class="nav-badge">${badge}</span>`:''}</button>`;
}
function renderNav(){
  const visible=visiblePages();
  $('#nav').innerHTML=visible.map(navButton).join('');
  const primary=['Dashboard','Rashan','Families','Finance'].filter(p=>visible.includes(p));
  $('#bottomNav').innerHTML=primary.map(p=>{
    const badge=badgeFor(p);
    return `<button data-page="${esc(p)}" class="${p===page?'active':''}">${icon(p)}<span>${esc(p)}</span>${badge?`<span class="nav-badge">${badge}</span>`:''}</button>`;
  }).join('')+`<button id="moreBtn" class="${primary.includes(page)?'':'active'}">${icon('More')}<span>More</span></button>`;
  $('#moreGrid').innerHTML=visible.map(p=>`<button data-page="${esc(p)}" class="${p===page?'active':''}">${icon(p)}<span>${esc(p)}</span></button>`).join('');
  document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{page=b.dataset.page;selectedRg=null;$('#moreSheet').classList.add('hidden');renderNav();render();window.scrollTo({top:0,behavior:'smooth'});});
  $('#moreBtn').onclick=()=>$('#moreSheet').classList.remove('hidden');
}
$('#closeMore').onclick=()=>$('#moreSheet').classList.add('hidden');
$('#moreSheet').addEventListener('click',e=>{if(e.target.id==='moreSheet')$('#moreSheet').classList.add('hidden');});

function totals(){
  const don=D.donations.reduce((a,x)=>a+Number(x.amount||0),0);
  const exp=D.expenses.reduce((a,x)=>a+Number(x.amount||0),0);
  const opening=D.permissions.admin?Number(D.settings.opening_balance||0):0;
  const decDon=D.donations.filter(x=>String(x.month||'')<'2027-01').reduce((a,x)=>a+Number(x.amount||0),0);
  const decExp=D.expenses.filter(x=>String(x.month||'')<'2027-01').reduce((a,x)=>a+Number(x.amount||0),0);
  const janDon=D.donations.filter(x=>String(x.month||'')>='2027-01').reduce((a,x)=>a+Number(x.amount||0),0);
  const janExp=D.expenses.filter(x=>String(x.month||'')>='2027-01').reduce((a,x)=>a+Number(x.amount||0),0);
  return{don,exp,opening,decDon,decExp,janDon,janExp,backupStartJan:D.permissions.admin?opening+decDon-decExp:null,backup:D.permissions.admin?opening+don-exp:null};
}
function rgTargetMonth(){return currentMonth();}
function rgData(){
  const month=rgTargetMonth();
  return [1,2,3,4].map(rg=>{
    const members=D.members.filter(m=>Number(m.rg)===rg);
    const collected=D.donations.filter(d=>Number(d.rg)===rg&&d.month===month).reduce((a,d)=>a+Number(d.amount||0),0);
    const target=Number(D.settings[`rg${rg}_target_${month}`]||0);
    return{rg,members,collected,target,month,lead:members.find(m=>m.rg_lead),percent:target?Math.min(100,Math.round(collected/target*100)):0};
  });
}
function canViewRgMembers(rg){
  return D.permissions.finance||Number(D.member.rg)===Number(rg);
}
function statusPill(status){
  const s=String(status||'Pending'),low=s.toLowerCase();
  const cls=low.includes('deliver')||low.includes('verified')&&!low.includes('pending')||low==='clear'||low==='closed'?'green':low.includes('pending')||low.includes('reverification')?'yellow':low.includes('reject')||low.includes('overdue')?'red':'';
  return `<span class="pill status-pill ${cls}">${esc(cleanText(s))}</span>`;
}
function searchBox(id,placeholder){return `<label class="search-wrap" aria-label="${esc(placeholder)}"><svg viewBox="0 0 24 24">${ICONS.Search}</svg><input id="${id}" placeholder="${esc(placeholder)}"></label>`;}
function downloadCsv(filename,rows){
  const csv='\ufeff'+rows.map(r=>r.map(v=>{let x=String(v??'');if(/^[=+\-@\t\r]/.test(x))x="'"+x;return `"${x.replace(/"/g,'""')}"`;}).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=filename;a.click();URL.revokeObjectURL(a.href);
}
function reminderItems(){
  const items=[];
  const pendingRashan=rashanPrivileged()?D.rashan.filter(r=>![ 'delivered','dilevered'].includes(String(r.status||'').toLowerCase())):[];
  if(pendingRashan.length)items.push({title:'Rashan delivery pending',detail:`${pendingRashan.length} record${pendingRashan.length===1?'':'s'} still not delivered`,page:'Rashan'});
  const pendingAssigned=assignedFamilies().filter(f=>f.section==='Rashan'&&(f.assignments||[]).some(a=>a.status!=='Delivered'));
  if(pendingAssigned.length)items.push({title:'Assigned rashan pending',detail:`${pendingAssigned.length} assigned ${pendingAssigned.length===1?'family':'families'} not delivered this month`,page:'Families'});
  auditItems().filter(x=>x.count>0).forEach(x=>items.push({title:x.title,detail:`${x.count} item${x.count===1?'':'s'} need action`,page:'Audit'}));
  const blood=D.records.filter(r=>r.kind==='blood'&&!['closed','resolved'].includes(String(r.status||'').toLowerCase()));
  if(blood.length)items.push({title:'Open blood appeals',detail:`${blood.length} appeal${blood.length===1?'':'s'} still open`,page:'Blood Appeals'});
  if(D.must_change)items.push({title:'Set your new password',detail:'Your temporary password must be changed',page:'My Profile'});
  return items;
}
function recordsOf(kind){return D.records.filter(r=>r.kind===kind);}

function render(){
  $('#pageTitle').textContent=page;
  $('#pageSub').textContent=PAGE_META[page]||'';
  $('#mustChange').classList.toggle('hidden',!D.must_change);
  const v=$('#view'),t=totals();
  if(page==='Dashboard')renderDashboard(v,t);
  else if(page==='Members')renderMembers(v);
  else if(page==='Member Progress')renderProgress(v);
  else if(page==='Finance')renderFinance(v,t);
  else if(page==='RG Donations')renderRg(v);
  else if(page==='Families')renderFamilies(v);
  else if(page==='Rashan')renderRashan(v);
  else if(page==='Rozgaar and Education')renderRozgaar(v);
  else if(page==='Audit')renderAudit(v);
  else if(page==='Reminders')renderReminders(v);
  else if(page==='Import Records')renderImport(v);
  else if(page==='Real Data Readiness')renderReadiness(v);
  else if(page==='My Profile')renderProfile(v);
  else renderRecords(v);
}

function renderDashboard(v,t){
  const own=rgData().find(x=>x.rg===Number(D.member.rg));
  const month=currentMonth();
  const monthRashan=rashanPrivileged()?D.rashan.filter(r=>r.month===month):[];
  const delivered=rashanPrivileged()?monthRashan.filter(r=>String(r.status||'').toLowerCase()==='delivered').length:rashanDeliveredIn(month);
  const rashanPercent=rashanPrivileged()?(monthRashan.length?Math.round(delivered/monthRashan.length*100):0):(totalFamilies()?Math.min(100,Math.round(delivered/totalFamilies()*100)):0);
  const rashanFamilies=totalFamilies();
  const assignedCount=assignedFamilies().filter(f=>f.section==='Rashan').length;
  const verification=D.family_summary?.verification;
  const notices=recordsOf('notice').filter(r=>String(r.status||'Published').toLowerCase()!=='draft').slice(0,4);
  const maxRg=Math.max(1,...rgData().map(x=>x.collected));
  const firstName=String(D.member.name||'Member').split(' ')[0];
  const myDonations=D.donations.filter(d=>d.member_id===D.member.member_id&&d.month===month);
  const myDonationTotal=myDonations.reduce((a,d)=>a+Number(d.amount||0),0);
  const myDonationDetail=myDonations.length?`${myDonations.length} ${myDonations.length===1?'entry':'entries'} recorded for ${formatDate(month,{monthName:true})}`:`No donation recorded yet for ${formatDate(month,{monthName:true})}`;
  v.innerHTML=`
    <div class="greeting"><h2>Assalam-o-Alaikum, ${esc(firstName)}</h2><p>${esc(D.member.title||D.member.role)} · ${esc(D.member.member_id)} · ${formatDate(month,{monthName:true})}</p></div>
    <section class="card my-donation" aria-label="My donation this month">
      <div class="my-donation-icon"><svg viewBox="0 0 24 24">${ICONS['RG Donations']}</svg></div>
      <div class="my-donation-copy"><p class="kpi-label">My donation this month</p><p class="my-donation-detail">${esc(myDonationDetail)}</p></div>
      <div class="my-donation-amount"><strong>${money(myDonationTotal)}</strong><span>${formatDate(month,{monthName:true})}</span></div>
    </section>
    <section class="hero"><div class="hero-content">
      <div class="hero-top"><div><p class="eyebrow">CHAPTER OVERVIEW</p><h2>Kaar-e-Kamal Attock</h2><p>Finance, verified families and monthly rashan delivery in one private record.</p></div><span class="pill yellow">RG ${esc(D.member.rg)}${D.member.rg_lead?' Lead':''}</span></div>
      <div class="hero-stats">
        <div class="hero-stat"><div class="icon-tile"><svg viewBox="0 0 24 24">${ICONS.Wallet}</svg></div><span>Collection · ${formatDate(month,{monthName:true})}</span><strong>${money(currentMonthCollection().total)}</strong></div>
        <div class="hero-stat"><div class="icon-tile"><svg viewBox="0 0 24 24">${ICONS.Families}</svg></div><span>Rashan families</span><strong>${totalFamilies()}</strong></div>
        <div class="hero-stat"><div class="icon-tile"><svg viewBox="0 0 24 24">${ICONS.Rashan}</svg></div><span>${rashanPrivileged()?'Rashan delivered':'Families delivered rashan'}</span><strong>${rashanPrivileged()?delivered+'/'+monthRashan.length:delivered}</strong></div>
        <div class="hero-stat"><div class="icon-tile"><svg viewBox="0 0 24 24">${ICONS.Members}</svg></div><span>Members</span><strong>${D.members.length}</strong></div>
      </div>
      <div class="hero-progress"><div class="hero-progress-head"><span>${rashanPrivileged()?'Monthly rashan progress':'Families delivered rashan'} · ${formatDate(month,{monthName:true})}</span><strong>${rashanPercent}%</strong></div><div class="progress"><i style="width:${rashanPercent}%"></i></div></div>
    </div></section>
    <div class="grid-2">
      <section class="card"><h3>RG collection</h3><p class="sub">${formatDate(currentMonth(),{monthName:true})}</p>${rgData().filter(x=>D.permissions.finance||x.rg===Number(D.member.rg)).map(x=>`<div class="bar-row"><strong>RG ${x.rg}</strong><div class="bar-track"><i style="width:${Math.round(x.collected/maxRg*100)}%"></i></div><span class="bar-value">${money(x.collected)}</span></div>`).join('')}</section>
      ${`<section class="card"><h3>Rashan families</h3><p class="sub">Total Rashan families. Rozgaar is separate.</p><div class="big">${totalFamilies()}</div><p class="sub">${assignedCount} assigned to you this month${D.family_summary?.assigned_rozgaar?` · ${D.family_summary.assigned_rozgaar} Rozgaar assigned separately`:''}</p></section>`}
      <section class="card"><h3>Your RG target</h3><p class="sub">RG ${esc(D.member.rg)} · ${formatDate(own?.month,{monthName:true})} · Lead ${esc(own?.lead?.name||'Not assigned')}</p><div class="big">${money(own?.collected)}</div><p class="sub">${own?.target?`Target ${money(own.target)}`:'Target not set yet'} · Remaining ${money(Math.max(0,(own?.target||0)-(own?.collected||0)))}</p><div class="progress"><i style="width:${own?.percent||0}%"></i></div></section>
      <section class="card"><h3>Pending work</h3><div class="list-rows">${reminderItems().slice(0,5).map(x=>`<div class="list-row"><div><strong>${esc(x.title)}</strong><span>${esc(x.detail)}</span></div><button class="secondary" data-go="${esc(x.page)}">Open</button></div>`).join('')||'<div class="empty"><strong>All clear</strong>No pending work right now.</div>'}</div></section>
      ${verification?`<section class="card"><h3>Verification</h3><p class="sub">Aggregate counts only. Rozgaar is separate.</p><div class="list-rows"><div class="list-row"><div><strong>Verified Rashan families</strong></div><b>${verification.verified}</b></div><div class="list-row"><div><strong>Pending</strong></div><b>${verification.pending}</b></div><div class="list-row"><div><strong>Reverification</strong></div><b>${verification.reverification}</b></div></div></section>`:`<section class="card"><h3>My assigned rashan</h3><div class="big">${assignedCount}</div><p class="sub">${assignedCount?'Open Families to see delivery status.':'No rashan family is assigned to you this month.'}</p></section>`}
      <section class="card"><h3>Announcements and events</h3><div class="list-rows">${notices.map(r=>`<div class="list-row"><div><strong>${esc(cleanText(r.title))}</strong><span>${esc(cleanText(r.body))}</span></div><b>${formatDate(r.month)}</b></div>`).join('')||'<div class="empty"><strong>No announcements</strong>New notices will appear here.</div>'}</div></section>
    </div>`;
  bindGo(v);
}
function bindGo(root){root.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{page=b.dataset.go;renderNav();render();window.scrollTo({top:0,behavior:'smooth'});});}

function renderMembers(v){
  v.innerHTML=`<div class="toolbar">${searchBox('q','Search member, ID, role or RG')}${['All','1','2','3','4'].map(r=>`<button data-rg="${r}" class="${memberRg===r?'active':''}">${r==='All'?'All members':'RG '+r}</button>`).join('')}<button id="exportMembers" class="secondary">Export CSV</button></div><div id="list" class="grid"></div>`;
  const draw=()=>{
    const q=$('#q').value.toLowerCase();
    const rows=D.members.filter(m=>memberRg==='All'||String(m.rg)===memberRg).filter(m=>JSON.stringify({...m,joining_date:formatDate(m.joining_date)}).toLowerCase().includes(q));
    $('#list').innerHTML=rows.map(m=>`<article class="card member-card"><div class="member-cell"><div class="avatar-initials">${esc(initials(m.name))}</div><div class="member-identity"><strong class="member-name">${esc(m.name)}</strong><small class="member-id">${esc(m.member_id)}</small><span class="member-role">${esc(m.title||m.role)}${m.area&&m.area!==(m.title||m.role)?' · '+esc(m.area):''}</span></div></div><p class="member-badges"><span class="pill">RG ${esc(m.rg)}${m.rg_lead?' Lead':''}</span><span class="pill yellow">${esc(m.access)}</span></p></article>`).join('')||'<div class="card empty"><strong>No members found</strong>Try a different search.</div>';
  };
  $('#q').oninput=draw;
  v.querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>{memberRg=b.dataset.rg;render();});
  $('#exportMembers').onclick=()=>downloadCsv('members.csv',[['Member ID','Name','Role','Access','RG','Joining date'],...D.members.map(m=>[m.member_id,m.name,m.title||m.role,m.access,'RG '+m.rg,formatDate(m.joining_date)])]);
  draw();
}

function renderProgress(v){
  v.innerHTML=`<div class="grid"><div class="card"><p class="kpi-label">Members</p><div class="big">${D.members.length}</div></div><div class="card"><p class="kpi-label">Donations</p><div class="big">${money(totals().don)}</div></div><div class="card"><p class="kpi-label">Rashan pending</p><div class="big">${D.rashan.filter(r=>![ 'delivered','dilevered'].includes(String(r.status||'').toLowerCase())).length}</div></div></div>
  <div class="section-head"><div><h2>Member progress</h2><p>Admin only. Donations from December 2026 onward.</p></div><button id="exportProgress" class="secondary">Export CSV</button></div>
  <div class="toolbar">${searchBox('q','Search member, ID, role or RG')}</div><div id="list"></div>`;
  const rows=()=>D.members.map(m=>({m,don:D.donations.filter(d=>d.member_id===m.member_id).reduce((a,d)=>a+Number(d.amount||0),0),pending:D.rashan.filter(r=>r.assigned_to===m.name&&![ 'delivered','dilevered'].includes(String(r.status||'').toLowerCase())).length}));
  const draw=()=>{
    const q=$('#q').value.toLowerCase();
    $('#list').innerHTML=`<div class="table-wrap member-progress-wrap"><table class="member-progress-table"><thead><tr><th>Member</th><th>Access</th><th>RG</th><th>Joining date</th><th>Donations</th><th>Rashan pending</th></tr></thead><tbody>${rows().filter(x=>JSON.stringify(x.m).toLowerCase().includes(q)).map(x=>`<tr><td><div class="member-cell"><div class="avatar-initials">${esc(initials(x.m.name))}</div><div class="member-identity"><strong class="member-name">${esc(x.m.name)}</strong><small class="member-id">${esc(x.m.member_id)}</small></div></div></td><td>${esc(x.m.access)}<small>${esc(x.m.title||x.m.role)}</small></td><td>RG ${esc(x.m.rg)}${x.m.rg_lead?' Lead':''}</td><td class="member-date-cell">${formatDate(x.m.joining_date)}</td><td><strong>${money(x.don)}</strong></td><td>${x.pending}</td></tr>`).join('')}</tbody></table></div>`;
  };
  $('#q').oninput=draw;draw();
  $('#exportProgress').onclick=()=>downloadCsv('member-progress.csv',[['Member ID','Name','Access','Role','RG','Joining date','Donations','Rashan pending'],...rows().map(x=>[x.m.member_id,x.m.name,x.m.access,x.m.title||x.m.role,'RG '+x.m.rg,formatDate(x.m.joining_date),x.don,x.pending])]);
}

function renderFinance(v,t){
  const collections=monthlyCollections();
  if(!financeCollectionMonth||!collections.some(x=>x.month===financeCollectionMonth))financeCollectionMonth=currentMonth();
  const selectedCollection=collections.find(x=>x.month===financeCollectionMonth)||collections[0];
  const expenseMonths=monthlyExpenses();
  if(!financeExpenseMonth||!expenseMonths.some(x=>x.month===financeExpenseMonth))financeExpenseMonth=expenseMonths.find(x=>x.entries>0)?.month||currentMonth();
  const selectedExpense=expenseMonths.find(x=>x.month===financeExpenseMonth)||expenseMonths[0];
  const months=[...new Set(D.donations.map(d=>d.month).filter(Boolean))].sort().reverse();
  v.innerHTML=`<div class="grid"><div class="card"><p class="kpi-label">Collection this month</p><div class="big">${money(currentMonthCollection().total)}</div><p class="sub">${formatDate(currentMonth(),{monthName:true})} ${D.permissions.admin?' · Backup not included':''}</p></div>${D.permissions.finance?`<div class="card"><p class="kpi-label">Expenses this month</p><div class="big">${money(currentMonthExpense().total)}</div><p class="sub">${formatDate(currentMonth(),{monthName:true})}</p></div>`:''}${D.permissions.admin?`<div class="card"><p class="kpi-label">Chapter Backup</p><div class="big">${money(t.backup)}</div><p class="sub">Admins only · Opening balance plus donations minus expenses</p></div>`:''}</div>
  <div class="section-head"><div><h2>Monthly collection</h2><p>Every member can view total collection by month.${D.permissions.admin?' Chapter Backup is separate and is not added to any monthly amount.':''}</p></div><select id="collectionMonth" aria-label="Select collection month">${collections.map(x=>`<option value="${esc(x.month)}" ${financeCollectionMonth===x.month?'selected':''}>${formatDate(x.month,{monthName:true})}</option>`).join('')}</select></div>
  <section class="card"><div class="detail-list"><div class="detail-row"><span>${formatDate(selectedCollection.month,{monthName:true})} total collection</span><strong>${money(selectedCollection.total)}</strong></div>${D.permissions.admin?'<div class="detail-row"><span>Chapter Backup included</span><strong>No, backup is separate</strong></div>':''}</div></section>
  <section class="card"><div class="table-wrap"><table><thead><tr><th>Month</th><th>Total collection</th></tr></thead><tbody>${collections.map(x=>`<tr><td><strong>${formatDate(x.month,{monthName:true})}</strong><small>${formatDate(x.month)}</small></td><td><strong>${money(x.total)}</strong></td></tr>`).join('')}</tbody></table></div></section>
  <div class="section-head"><div><h2>Monthly expenses</h2><p>Every member can view total expenses by month. Individual expense details stay with Admins and Finance.</p></div><select id="expenseMonth" aria-label="Select expense month">${expenseMonths.map(x=>`<option value="${esc(x.month)}" ${financeExpenseMonth===x.month?'selected':''}>${formatDate(x.month,{monthName:true})}</option>`).join('')}</select></div>
  <section class="card"><div class="detail-list"><div class="detail-row"><span>${formatDate(selectedExpense.month,{monthName:true})} total expenses</span><strong>${money(selectedExpense.total)}</strong></div></div></section>
  <section class="card"><div class="table-wrap"><table><thead><tr><th>Month</th><th>Total expenses</th></tr></thead><tbody>${expenseMonths.map(x=>`<tr><td><strong>${formatDate(x.month,{monthName:true})}</strong><small>${formatDate(x.month)}</small></td><td><strong>${money(x.total)}</strong></td></tr>`).join('')}</tbody></table></div></section>
  ${D.permissions.admin?`<div class="section-head"><div><h2>Chapter Backup breakdown</h2><p>Opening balance, donations and expenses reconcile to the current backup.</p></div></div>
  <section class="card"><div class="detail-list">
    <div class="detail-row"><span>Opening balance</span><strong>${money(t.opening)}</strong></div>
    <div class="detail-row"><span>December 2026 donations</span><strong>${money(t.decDon)}</strong></div>
    <div class="detail-row"><span>December 2026 expenses</span><strong>-${money(t.decExp)}</strong></div>
    <div class="detail-row"><span>Backup at start of January 2027</span><strong>${money(t.backupStartJan)}</strong></div>
    <div class="detail-row"><span>January 2027 donations so far</span><strong>${money(t.janDon)}</strong></div>
    <div class="detail-row"><span>January 2027 expenses so far</span><strong>-${money(t.janExp)}</strong></div>
    <div class="detail-row"><span>Current Chapter Backup</span><strong>${money(t.backup)}</strong></div>
  </div></section>`:''}
  ${D.permissions.finance?`<div class="section-head"><div><h2>Expense records</h2><p>Aggregate month records are shown as recorded. No per-family split is invented.</p></div></div>
  <section class="card">${D.expenses.length?`<div class="table-wrap"><table><thead><tr><th>Month</th><th>Expense</th><th>Category</th><th>Amount</th></tr></thead><tbody>${D.expenses.map(e=>`<tr><td>${formatDate(e.month)}</td><td><strong>${esc(cleanText(e.title||'Expense'))}</strong></td><td>${esc(cleanText(e.category||''))}</td><td><strong>${money(e.amount)}</strong></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><strong>No expense records</strong>Recorded expenses will appear here.</div>'}</section>`:''}
  <div class="section-head"><div><h2>Donation records</h2><p>Month and weekday records keep their original month. No exact day is invented.</p></div><button id="exportFinance" class="secondary">Export CSV</button></div>
  <div class="toolbar">${searchBox('q','Search donor, category, RG or date')}<select id="monthFilter"><option value="All">All months</option>${months.map(m=>`<option value="${esc(m)}" ${financeMonth===m?'selected':''}>${formatDate(m)}</option>`).join('')}</select></div><div id="list"></div>`;
  $('#expenseMonth').onchange=e=>{financeExpenseMonth=e.target.value;render();};const filtered=()=>{const q=$('#q').value.toLowerCase();return D.donations.filter(d=>financeMonth==='All'||d.month===financeMonth).filter(d=>JSON.stringify({...d,month:formatDate(d.month)}).toLowerCase().includes(q));};
  const draw=()=>{
    const rows=filtered();
    $('#list').innerHTML=(rows.length?`<p class="sub">Showing ${Math.min(500,rows.length)} of ${rows.length} records. Export includes all filtered records.</p>`:'')+(rows.length?`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Weekday</th><th>Donor</th><th>Category</th><th>RG</th><th>Amount</th></tr></thead><tbody>${rows.slice(0,500).map(d=>`<tr><td>${formatDate(d.month)}</td><td>${esc(d.weekday||'')}</td><td><strong>${esc(cleanText(d.donor_name||'RG collection'))}</strong>${d.member_id?`<small>${esc(d.member_id)}</small>`:''}</td><td>${statusPill(d.category||'External Donor')}</td><td>${d.rg?'RG '+esc(d.rg):''}</td><td><strong>${money(d.amount)}</strong></td></tr>`).join('')}</tbody></table></div>`:'<div class="card empty"><strong>No donation records</strong>Try a different search or month.</div>');
  };
  $('#collectionMonth').onchange=e=>{financeCollectionMonth=e.target.value;render();};$('#q').oninput=draw;$('#monthFilter').onchange=e=>{financeMonth=e.target.value;draw();};draw();
  $('#exportFinance').onclick=()=>downloadCsv('finance-donations.csv',[['Date','Weekday','Donor','Member ID','Category','RG','Amount'],...filtered().map(d=>[formatDate(d.month),d.weekday||'',d.donor_name||'RG collection',d.member_id||'',d.category||'',d.rg?'RG '+d.rg:'',d.amount])]);
}

function renderRg(v){
  if(selectedRg!==null){renderRgDetail(v,selectedRg);return;}
  const rows=rgData().filter(x=>D.permissions.finance||x.rg===Number(D.member.rg));
  v.innerHTML=`<p class="muted rg-hint">Select an RG card to view member donations for ${formatDate(rows[0]?.month,{monthName:true})}.</p><div class="grid rg-grid">${rows.map(x=>`<article class="card rg-card" data-rg-card="${x.rg}" tabindex="0" role="button" aria-label="View RG ${x.rg} member donations"><div class="family-top rg-card-badges"><span class="pill navy">RG ${x.rg}</span><span class="pill yellow">${x.percent}%</span></div><h3 class="rg-lead-name">${esc(x.lead?.name||'Lead not assigned')}</h3><p class="sub rg-lead-meta">RG Lead · ${x.members.length} members</p><div class="big rg-amount">${money(x.collected)}</div><p class="sub rg-target-line">Target ${money(x.target)} · Remaining ${money(Math.max(0,x.target-x.collected))}</p><div class="progress rg-progress"><i style="width:${x.percent}%"></i></div><div class="rg-card-footer"><div class="detail-list"><div class="detail-row"><span>Target month</span><strong>${formatDate(x.month)}</strong></div><div class="detail-row"><span>Members</span><strong>${x.members.length}</strong></div></div><span class="rg-card-action">${canViewRgMembers(x.rg)?'View member donations':'View my donation'} <span aria-hidden="true">›</span></span></div></article>`).join('')}</div>`;
  v.querySelectorAll('[data-rg-card]').forEach(card=>{
    const open=()=>{selectedRg=Number(card.dataset.rgCard);render();window.scrollTo({top:0,behavior:'smooth'});};
    card.onclick=open;
    card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}};
  });
}
function renderRgDetail(v,rg){
  const data=rgData().find(x=>x.rg===rg);
  if(!data||(!D.permissions.finance&&rg!==Number(D.member.rg))){selectedRg=null;renderRg(v);return;}
  const fullList=canViewRgMembers(rg);
  const visibleMembers=fullList?data.members:data.members.filter(m=>m.member_id===D.member.member_id);
  const memberRows=visibleMembers.map(m=>{
    const entries=D.donations.filter(d=>d.month===data.month&&Number(d.rg)===rg&&d.member_id===m.member_id);
    const total=entries.reduce((a,d)=>a+Number(d.amount||0),0);
    return{m,total,count:entries.length,share:data.collected?Math.round(total/data.collected*1000)/10:0};
  }).sort((a,b)=>b.total-a.total||a.m.name.localeCompare(b.m.name));
  const memberTotal=memberRows.reduce((a,x)=>a+x.total,0);
  const otherTotal=fullList?data.collected-memberTotal:0;
  const remaining=Math.max(0,data.target-data.collected);
  v.innerHTML=`<div class="rg-detail-page">
    <div class="rg-detail-top"><button id="backRg" class="secondary" type="button"><span aria-hidden="true">‹</span> Back to RG Donations</button><span class="pill navy">RG ${rg}</span></div>
    <section class="card rg-detail-hero">
      <div class="rg-detail-heading"><div><p class="kpi-label">${formatDate(data.month,{monthName:true})} · ${formatDate(data.month)}</p><h2>${fullList?`RG ${rg} member donations`:`RG ${rg} my donation`}</h2><p class="sub">Lead ${esc(data.lead?.name||'Not assigned')} · ${data.members.length} members</p></div><span class="pill yellow rg-detail-percent">${data.percent}%</span></div>
      <div class="rg-summary">
        <div><span>Collected</span><strong>${money(data.collected)}</strong></div>
        <div><span>Target</span><strong>${money(data.target)}</strong></div>
        <div><span>Remaining</span><strong>${money(remaining)}</strong></div>
        <div><span>Progress</span><strong>${data.percent}%</strong></div>
      </div>
      <div class="progress rg-detail-progress" aria-label="RG ${rg} target progress ${data.percent}%"><i style="width:${data.percent}%"></i></div>
    </section>
    <section class="card rg-detail-list-card">
      <div class="section-head rg-detail-list-head"><div><h2>${fullList?'Member donations':'Your donation'}</h2><p>Highest to lowest for ${formatDate(data.month,{monthName:true})} (${formatDate(data.month)}).</p></div></div>
      ${fullList?`<div class="toolbar rg-detail-toolbar">${searchBox('rgSearch','Search member name or ID')}</div>`:''}
      <div id="rgMemberList"></div>
      <div class="rg-total-row"><span id="rgTotalLabel">${fullList?'Total shown':'Your donation'}</span><strong id="rgTotalValue">${money(fullList?data.collected:memberTotal)}</strong></div>
      ${fullList?'':'<p class="sub rg-privacy-note">Only your RG member donations are shown.</p>'}
    </section>
  </div>`;
  const draw=()=>{
    const q=($('#rgSearch')?.value||'').trim().toLowerCase();
    const rows=memberRows.filter(x=>!q||x.m.name.toLowerCase().includes(q)||x.m.member_id.toLowerCase().includes(q));
    const shownTotal=q?rows.reduce((a,x)=>a+x.total,0):(fullList?data.collected:memberTotal);
    $('#rgMemberList').innerHTML=rows.length||(!q&&fullList&&otherTotal!==0)?`<div class="table-wrap rg-table-wrap"><table class="rg-member-table"><thead><tr><th>Member</th><th>Role</th><th>Entries</th><th>Share</th><th>Donation</th></tr></thead><tbody>${rows.map(x=>`<tr><td data-label="Member"><div class="member-cell"><div class="avatar-initials">${esc(initials(x.m.name))}</div><div class="member-identity"><strong class="member-name">${esc(x.m.name)}</strong><small class="member-id">${esc(x.m.member_id)}</small></div></div></td><td data-label="Role">${esc(x.m.title||x.m.role)}${x.m.rg_lead?'<small>RG Lead</small>':''}</td><td data-label="Entries">${x.count}</td><td data-label="Share">${x.share}%</td><td data-label="Donation"><strong>${money(x.total)}</strong></td></tr>`).join('')}${fullList&&otherTotal!==0&&!q?`<tr><td data-label="Member"><div class="member-identity"><strong class="member-name">Other RG collection</strong><small class="member-id">Former or external donations assigned to RG ${rg}</small></div></td><td data-label="Role">Not a current member</td><td data-label="Entries"></td><td data-label="Share">${data.collected?Math.round(otherTotal/data.collected*1000)/10:0}%</td><td data-label="Donation"><strong>${money(otherTotal)}</strong></td></tr>`:''}</tbody></table></div>`:'<div class="empty"><strong>No members found</strong>Try a different search.</div>';
    $('#rgTotalValue').textContent=money(shownTotal);
    $('#rgTotalLabel').textContent=fullList?(q?'Total shown for search':'Total shown'):'Your donation';
  };
  draw();
  if($('#rgSearch'))$('#rgSearch').oninput=draw;
  $('#backRg').onclick=()=>{selectedRg=null;render();window.scrollTo({top:0,behavior:'smooth'});};
}

function familyMatchesFilter(f){
  const status=String(f.status||'').toLowerCase();
  if(familyFilter==='All')return true;
  if(familyFilter==='Verified')return status.includes('verified')&&!status.includes('pending')&&!status.includes('reverification');
  if(familyFilter==='Pending')return status.includes('pending');
  if(familyFilter==='Reverification')return status.includes('reverification');
  return true;
}
function deliveryAuditText(r){const by=r?.status_marked_by||'';const at=r?.status_marked_at?formatDate(String(r.status_marked_at).slice(0,10)):'';return by?`Marked by ${by}${at?' · '+at:''}`:'';}
function deliveryCheckbox(key,status,label='Mark delivered'){return key?`<label class="delivery-check"><input type="checkbox" data-rashan-status="${esc(key)}" ${String(status||'').toLowerCase()==='delivered'?'checked':''} aria-label="${esc(label)}"><span>${esc(label)}</span></label>`:'';}
async function bindDeliveryCheckboxes(root=document){root.querySelectorAll('[data-rashan-status]').forEach(box=>{box.onchange=async()=>{const delivered=box.checked;box.disabled=true;try{await api('/api/rashan-status',{source_key:box.dataset.rashanStatus,delivered});D=sanitizeBootstrap(await api('/api/bootstrap'));rememberNotifications();updateNotificationBadges();renderNav();render();toast(delivered?'Rashan marked delivered.':'Rashan marked pending.');}catch(e){box.checked=!delivered;box.disabled=false;toast(e.message||'Status update failed.');}};});}
function assignedFamilyCards(rows){
  return rows.length?`<div class="grid">${rows.map(f=>{const a=(f.assignments||[])[0]||{};return `<article class="card family-card assigned-family-card"><div class="family-top"><span class="pill ${f.section==='Rozgaar'?'yellow':''}">${esc(f.section)}</span>${statusPill(a.status||'Assigned')}</div><h3>${esc(f.label)}</h3><p class="family-meta">${f.section==='Rozgaar'?'Assigned separately from Rashan':'Rashan delivery assigned to you'}</p><div class="family-details"><span class="family-detail-row"><span class="family-detail-label">Month</span><b class="family-detail-value">${formatDate(a.month||currentMonth(),{monthName:true})}</b></span><span class="family-detail-row"><span class="family-detail-label">Status</span><b class="family-detail-value">${esc(a.status||'Assigned')}</b></span>${a.amount?`<span class="family-detail-row"><span class="family-detail-label">Amount</span><b class="family-detail-value">${money(a.amount)}</b></span>`:''}</div>${f.section==='Rashan'&&a.rashan_source_key?deliveryCheckbox(a.rashan_source_key,a.status):''}${deliveryAuditText(a)?`<p class="sub delivery-audit">${esc(deliveryAuditText(a))}</p>`:''}</article>`;}).join('')}</div>`:'<div class="card empty"><strong>No assigned families</strong>Nothing is assigned to you in this section for the ongoing month.</div>';
}
function renderFamilies(v){
  const mine=assignedFamilies().filter(f=>f.section==='Rashan');
  const rozgaar=assignedFamilies().filter(f=>f.section==='Rozgaar');
  const admin=canSeeFamilyDetails();
  const tabs=[['mine','My Rashan Families',mine.length],['serials','Rashan Families serials',familySerials().length]];
  if(rozgaar.length)tabs.push(['rozgaar','Rozgaar separate',rozgaar.length]);
  if(admin)tabs.push(['all','All Families',D.families.length]);
  if(!tabs.some(t=>t[0]===familyTab))familyTab='mine';
  let body='';
  if(familyTab==='mine'){
    body=`<div class="section-head"><div><h2>My Rashan Families</h2><p>Families you must deliver rashan to in ${formatDate(currentMonth(),{monthName:true})}. Tick delivered when done. Operations sheet status also syncs here.</p></div><span class="pill navy">${mine.length} assigned</span></div>${assignedFamilyCards(mine)}`;
  }else if(familyTab==='serials'){
    const assignedNos=new Set(mine.map(f=>familyNumber(f)));
    body=`<div class="section-head"><div><h2>Rashan Families serials</h2><p>Serial numbers only. No family details are shown here.</p></div><span class="pill navy">Total ${familySerials().length}</span></div><section class="card"><div class="family-serial-grid">${familySerials().map(n=>`<span class="family-serial ${assignedNos.has(Number(n))?'assigned':''}" title="${assignedNos.has(Number(n))?'Assigned to you this month':'Rashan family serial'}">${esc(n)}</span>`).join('')}</div>${mine.length?'<p class="sub family-serial-note">Highlighted serials are assigned to you this month.</p>':''}</section>`;
  }else if(familyTab==='rozgaar'){
    body=`<div class="section-head"><div><h2>Rozgaar separate</h2><p>Rozgaar families are totally separate and are not counted in Rashan families.</p></div><span class="pill yellow">${rozgaar.length} assigned</span></div>${assignedFamilyCards(rozgaar)}`;
  }else if(admin){
    const sectionCounts={Rashan:D.families.filter(f=>f.section==='Rashan').length,Rozgaar:D.families.filter(f=>f.section==='Rozgaar').length};
    const filterCounts={All:D.families.filter(f=>f.section===familySection).length,Verified:D.families.filter(f=>f.section===familySection&&familyMatchesFilter(f)&&String(f.status||'').toLowerCase().includes('verified')&&!String(f.status||'').toLowerCase().includes('pending')).length,Pending:D.families.filter(f=>f.section===familySection&&String(f.status||'').toLowerCase().includes('pending')).length,Reverification:D.families.filter(f=>f.section===familySection&&String(f.status||'').toLowerCase().includes('reverification')).length};
    body=`<div class="section-head"><div><h2>All Families</h2><p>Admins only. Rashan and Rozgaar remain separate.</p></div></div><div class="toolbar">${['Rashan','Rozgaar'].map(x=>`<button data-sec="${x}" class="${familySection===x?'section-active':''}">${x} Families<span class="count-badge">${sectionCounts[x]}</span></button>`).join('')}</div><div class="toolbar">${['All','Verified','Pending','Reverification'].map(x=>`<button data-filter="${x}" class="${familyFilter===x?'filter-active':''}">${x}<span class="count-badge">${filterCounts[x]}</span></button>`).join('')}${searchBox('q','Search family, registration, area or date')}<button id="exportFamilies" class="secondary">Export CSV</button></div><div id="list" class="grid"></div>`;
  }
  v.innerHTML=`<div class="toolbar family-tabs" role="tablist" aria-label="Families sections">${tabs.map(t=>`<button role="tab" aria-selected="${familyTab===t[0]}" data-family-tab="${t[0]}" class="${familyTab===t[0]?'section-active':''}">${t[1]}<span class="count-badge">${t[2]}</span></button>`).join('')}</div>${body}`;
  v.querySelectorAll('[data-family-tab]').forEach(b=>b.onclick=()=>{familyTab=b.dataset.familyTab;render();});
  bindDeliveryCheckboxes(v);
  if(familyTab!=='all'||!admin)return;
  const filtered=()=>{const q=$('#q').value.toLowerCase();return D.families.filter(f=>f.section===familySection).filter(familyMatchesFilter).filter(f=>JSON.stringify({...f,verified_on:formatDate(f.verified_on),addition_month:formatDate(f.addition_month)}).toLowerCase().includes(q));};
  const draw=()=>{$('#list').innerHTML=filtered().map(f=>`<article class="card family-card"><div class="family-top"><span class="pill ${f.section==='Rozgaar'?'yellow':''}">${esc(f.section)}</span>${statusPill(f.status)}</div><h3>${esc(cleanText(f.exact_name||f.label))}</h3><p class="family-meta">${esc(f.label)}${f.registration?' · Registration '+esc(f.registration):''}${f.city?' · '+esc(cleanText(f.city)):''}</p><div class="family-details"><span class="family-detail-row"><span class="family-detail-label">${esc(f.verified_label||'Verified on')}</span><b class="family-detail-value">${formatDate(f.verified_on)}</b></span><span class="family-detail-row"><span class="family-detail-label">Family added</span><b class="family-detail-value">${formatDate(f.addition_month)}</b></span><span class="family-detail-row"><span class="family-detail-label">Members</span><b class="family-detail-value">${esc(f.members_count||'')}</b></span><span class="family-detail-row family-address-row"><span class="family-detail-label">Address</span><b class="family-detail-value">${f.address?esc(cleanText(f.address)):'Not shown'}</b></span>${f.phone?`<span class="family-detail-row"><span class="family-detail-label">Phone</span><b class="family-detail-value">${esc(f.phone)}</b></span>`:''}${f.verified_by?`<span class="family-detail-row"><span class="family-detail-label">Verified by</span><b class="family-detail-value">${esc(cleanText(f.verified_by))}</b></span>`:''}${f.delivery_responsibility?`<span class="family-detail-row"><span class="family-detail-label">Delivery responsibility</span><b class="family-detail-value">${esc(cleanText(f.delivery_responsibility))}</b></span>`:''}</div></article>`).join('')||'<div class="card empty"><strong>No families found</strong>Try a different section, filter or search.</div>';};
  v.querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{familySection=b.dataset.sec;render();});
  v.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{familyFilter=b.dataset.filter;render();});
  $('#q').oninput=draw;draw();
  $('#exportFamilies').onclick=()=>downloadCsv('families.csv',[['Family','Family No.','Registration','Section','Status','Verified label','Verified date','Family added'],...filtered().map(f=>[f.exact_name||f.label,familyNumber(f),f.registration||'',f.section,f.status,f.verified_label||'Verified on',formatDate(f.verified_on),formatDate(f.addition_month)])]);
}

function renderRashan(v){
  if(!rashanPrivileged()){
    const months=rashanMonthly();
    if(rashanMonth!=='All'&&!months.some(x=>x.month===rashanMonth))rashanMonth='All';
    const selected=rashanMonth==='All'?months[0]:months.find(x=>x.month===rashanMonth);
    v.innerHTML=`<div class="toolbar"><label class="search-wrap"><select id="rashanMonthSelect" aria-label="Select month"><option value="All" ${rashanMonth==='All'?'selected':''}>All months</option>${months.map(x=>`<option value="${x.month}" ${rashanMonth===x.month?'selected':''}>${formatDate(x.month,{monthName:true})}</option>`).join('')}</select></label></div>
    <section class="card"><p class="kpi-label">Families delivered rashan</p><div class="big">${selected?.delivered_families||0}</div><p class="sub">${selected?formatDate(selected.month,{monthName:true}):formatDate(currentMonth(),{monthName:true})}</p></section>
    ${(D.own_rashan||[]).length?`<div class="section-head"><div><h2>My assigned rashan</h2><p>Tick delivered when you have delivered rashan to your assigned family.</p></div></div><div class="grid">${sortRashanRows(D.own_rashan).map(r=>`<article class="card family-card assigned-family-card"><div class="family-top"><span class="pill">${formatDate(r.month,{monthName:true})}</span>${statusPill(r.status)}</div><h3>${esc(r.label)}</h3><div class="family-details"><span class="family-detail-row"><span class="family-detail-label">Status</span><b class="family-detail-value">${esc(r.status)}</b></span>${r.amount?`<span class="family-detail-row"><span class="family-detail-label">Amount</span><b class="family-detail-value">${money(r.amount)}</b></span>`:''}</div>${deliveryCheckbox(r.source_key,r.status)}${deliveryAuditText(r)?`<p class="sub delivery-audit">${esc(deliveryAuditText(r))}</p>`:''}</article>`).join('')}</div>`:''}
    <div class="section-head"><div><h2>Monthly delivered families</h2><p>Only the number of families delivered rashan in each month is shown.</p></div></div>
    <div class="grid">${months.map(x=>`<article class="card"><p class="kpi-label">${formatDate(x.month,{monthName:true})}</p><div class="big">${x.delivered_families}</div><p class="sub">families delivered rashan</p></article>`).join('')}</div>`;
    bindDeliveryCheckboxes(v);
    $('#rashanMonthSelect').onchange=e=>{rashanMonth=e.target.value;render();};
    return;
  }
  const delivered=D.rashan.filter(r=>String(r.status||'').toLowerCase()==='delivered').length;
  const pending=D.rashan.length-delivered;
  v.innerHTML=`<div class="grid"><div class="card"><p class="kpi-label">${(D.permissions.admin||D.permissions.operations)?'Records':'My assigned records'}</p><div class="big">${D.rashan.length}</div><p class="sub">December 2026 onward</p></div><div class="card"><p class="kpi-label">Delivered</p><div class="big">${delivered}</div></div><div class="card"><p class="kpi-label">Pending</p><div class="big">${pending}</div></div></div>
  ${(D.permissions.admin||D.permissions.operations)&&D.records.filter(r=>r.kind==='rashan').length?`<div class="section-head"><div><h2>Rashan notes</h2><p>Admin and Operations only.</p></div></div><div class="grid">${D.records.filter(r=>r.kind==='rashan').map(r=>`<article class="card"><p class="kpi-label">${formatDate(r.month,{monthName:true})}</p><h3>${esc(cleanText(r.title))}</h3><p class="sub">${esc(cleanText(r.body))}</p></article>`).join('')}</div>`:''}
  ${(D.permissions.admin||D.permissions.operations)?`<div class="section-head"><div><h2>Delivery checklist</h2><p>Director Operations confirms these four items. No Drive link fields are used.</p></div></div>
  <div class="checklist">${['Rashan data added','Portal status updated','Pictures added to Drive','Rashan cards added to Drive'].map(x=>`<div class="check-item"><i>✓</i><span>${x}</span></div>`).join('')}</div>`:''}
  <div class="toolbar">${['All','Delivered','Pending'].map(s=>`<button data-rashan="${s}" class="${rashanFilter===s?'active':''}">${s}</button>`).join('')}${searchBox('q',(D.permissions.admin||D.permissions.operations)?'Search family, member, status or date':'Search Family No., status or date')}<button id="exportRashan" class="secondary">Export CSV</button></div><div id="list"></div>`;
  const filtered=()=>{const q=$('#q').value.toLowerCase();const privileged=D.permissions.admin||D.permissions.operations;return sortRashanRows(D.rashan.filter(r=>rashanFilter==='All'||(rashanFilter==='Delivered'?String(r.status||'').toLowerCase()==='delivered':![ 'delivered','dilevered'].includes(String(r.status||'').toLowerCase()))).filter(r=>{const safe=privileged?{...r,month:formatDate(r.month),delivery_date:formatDate(r.delivery_date)}:{month:formatDate(r.month),label:r.label,status:r.status,delivery_date:formatDate(r.delivery_date)};return JSON.stringify(safe).toLowerCase().includes(q);}));};
  const draw=()=>{
    const rows=filtered();
    $('#list').innerHTML=rows.length?`<div class="table-wrap"><table><thead><tr><th>Month</th><th>Family</th><th>Delivery date</th><th>Status</th>${(D.permissions.admin||D.permissions.operations)?'<th>Assigned to</th><th>Delivered by</th><th>Amount</th>':''}</tr></thead><tbody>${rows.map(r=>`<tr><td>${formatDate(r.month)}</td><td><strong>${esc(familyLabel(r))}</strong>${(D.permissions.admin||D.permissions.operations)&&r.registration?`<small>Registration ${esc(r.registration)}</small>`:''}</td><td>${formatDate(r.delivery_date)}</td><td>${statusPill(r.status||'Pending')}${deliveryCheckbox(r.source_key||r.id,r.status)}${deliveryAuditText(r)?`<small>${esc(deliveryAuditText(r))}</small>`:''}</td>${(D.permissions.admin||D.permissions.operations)?`<td>${esc(cleanText(r.assigned_to||''))}</td><td>${esc(cleanText(r.delivered_by||''))}</td><td>${r.amount?money(r.amount):''}</td>`:''}</tr>`).join('')}</tbody></table></div>`:'<div class="card empty"><strong>No rashan records yet</strong>December 2026 onward delivery records will appear here after Operations sheet update.</div>';
    bindDeliveryCheckboxes($('#list'));
  };
  bindDeliveryCheckboxes(v);
  v.querySelectorAll('[data-rashan]').forEach(b=>b.onclick=()=>{rashanFilter=b.dataset.rashan;render();});
  $('#q').oninput=draw;draw();
  $('#exportRashan').onclick=()=>downloadCsv('rashan-delivery.csv',(D.permissions.admin||D.permissions.operations)?[['Month','Family','Delivery date','Status','Assigned to','Delivered by','Amount'],...filtered().map(r=>[formatDate(r.month),familyLabel(r),formatDate(r.delivery_date),r.status||'Pending',r.assigned_to||'',r.delivered_by||'',r.amount||''])]:[['Month','Family','Delivery date','Status'],...filtered().map(r=>[formatDate(r.month),familyLabel(r),formatDate(r.delivery_date),r.status||'Pending'])]);
}

function renderRozgaar(v){
  const admin=canSeeFamilyDetails();
  const families=admin?D.families.filter(f=>f.section==='Rozgaar'):assignedFamilies().filter(f=>f.section==='Rozgaar');
  const rows=recordsOf('rozgaar');
  v.innerHTML=`<div class="grid"><div class="card"><p class="kpi-label">${admin?'Rozgaar families':'Assigned Rozgaar families'}</p><div class="big">${families.length}</div><p class="sub">Separate from Rashan families</p></div><div class="card"><p class="kpi-label">Cases</p><div class="big">${rows.length}</div></div></div>
  <div class="section-head"><div><h2>Rozgaar families</h2><p>Kept separate from Rashan families and not counted in the Rashan total.</p></div></div>
  ${admin?`<div class="grid">${families.map(f=>`<article class="card family-card"><div class="family-top"><span class="pill yellow">Rozgaar</span>${statusPill(f.status)}</div><h3>${esc(cleanText(f.exact_name||f.label))}</h3><p class="family-meta">${esc(f.label)}${f.registration?' · Registration '+esc(f.registration):''}</p><div class="family-details"><span class="family-detail-row"><span class="family-detail-label">${esc(f.verified_label||'Verified on')}</span><b class="family-detail-value">${formatDate(f.verified_on)}</b></span><span class="family-detail-row"><span class="family-detail-label">Family added</span><b class="family-detail-value">${formatDate(f.addition_month)}</b></span><span class="family-detail-row"><span class="family-detail-label">Members</span><b class="family-detail-value">${esc(f.members_count||'')}</b></span><span class="family-detail-row family-address-row"><span class="family-detail-label">Address</span><b class="family-detail-value">${f.address?esc(cleanText(f.address)):'Not shown'}</b></span></div></article>`).join('')}</div>`:assignedFamilyCards(families)}
  ${recordSection('rozgaar','Rozgaar and Education case',['Case title','Details','Month','Status'])}`;
  bindRecordForm(v,'rozgaar');
}

function renderAudit(v){
  const items=auditItems();
  v.innerHTML=`<div class="grid audit-grid">${items.map(x=>`<article class="card audit-card ${x.count?'action-needed':''}"><div class="family-top audit-top"><h3>${esc(x.title)}</h3>${statusPill(x.count?'Action needed':'Clear')}</div><div class="big audit-count">${x.count}</div><p class="sub audit-detail">${esc(x.detail)}</p><p class="sub audit-checked">Checked for ${formatDate(currentMonth())}</p></article>`).join('')}</div><p class="muted">Major checks only. Minor legacy gaps are not shown in Audit.</p>`;
}
function renderReminders(v){
  const items=reminderItems();
  v.innerHTML=items.length?`<div class="grid">${items.map(x=>`<article class="card"><span class="pill yellow">Reminder</span><h3 style="margin-top:14px">${esc(x.title)}</h3><p class="sub">${esc(x.detail)}</p><button class="action" data-go="${esc(x.page)}">Open ${esc(x.page)}</button></article>`).join('')}</div>`:'<div class="card empty"><strong>All clear</strong>No reminders right now.</div>';
  bindGo(v);
}
function renderImport(v){
  v.innerHTML=`<div class="grid">
    <article class="card"><span class="pill green">Auto update</span><h3 style="margin-top:14px">Finance sheet</h3><p class="sub">Donations update from December 2026 onward. Summary rows are excluded and duplicate records are checked.</p><div class="detail-list"><div class="detail-row"><span>Donation records</span><strong>${D.donations.length}</strong></div><div class="detail-row"><span>Total</span><strong>${money(totals().don)}</strong></div></div></article>
    <article class="card"><span class="pill green">Auto update</span><h3 style="margin-top:14px">Operations sheet</h3><p class="sub">Rashan delivery updates from December 2026 onward.</p><div class="detail-list"><div class="detail-row"><span>Rashan records</span><strong>${D.rashan.length}</strong></div></div></article>
    <article class="card"><span class="pill green">Auto update</span><h3 style="margin-top:14px">Verification sheet</h3><p class="sub">Families update with Rashan and Rozgaar kept separate.</p><div class="detail-list"><div class="detail-row"><span>Rashan families</span><strong>${totalFamilies()}</strong></div>${D.permissions.admin&&D.family_summary?.rozgaar!==undefined?`<div class="detail-row"><span>Rozgaar families (separate)</span><strong>${D.family_summary.rozgaar}</strong></div>`:''}</div></article>
  </div><section class="card" style="margin-top:16px"><h3>Sync schedule</h3><p class="sub">The three approved sheets are checked daily at 11:00 PM PKT. Unmatched names are reported for Admin review and are not guessed.</p><button id="refreshData" class="action">Refresh portal data</button></section>`;
  $('#refreshData').onclick=async()=>{D=sanitizeBootstrap(await api('/api/bootstrap'));rememberNotifications();updateNotificationBadges();renderNav();render();toast('Portal data refreshed.');};
}
function renderReadiness(v){
  if(!D.permissions.admin){v.innerHTML='<div class="card empty"><strong>Admins only</strong>Real Data Readiness is available to Admins only.</div>';return;}
  const checks=[
    ['Active members',D.members.length===53,`${D.members.length} members`],
    ['Rashan families',totalFamilies()===50,`${totalFamilies()} Rashan families. Rozgaar families are separate and not counted in the total.`],
    ['Finance scope',true,'December 2026 onward only'],
    ['Rashan scope',true,'December 2026 onward only'],
    ['Audit',true,'Major checks only'],
    ['Expenses and Chapter Backup',D.expenses.length>0&&Number(D.settings.opening_balance||0)>0,D.expenses.length?`${D.expenses.length} expense records. Backup at start of January 2027 ${money(totals().backupStartJan)}.`:'Expenses sheet still needed for final backup']
  ];
  v.innerHTML=`<div class="grid readiness-grid">${checks.map(x=>`<article class="card readiness-card"><div class="family-top readiness-top"><h3>${esc(x[0])}</h3>${statusPill(x[1]?'Ready':'Pending')}</div><p class="sub readiness-detail">${esc(x[2])}</p><p class="sub readiness-checked">Checked ${formatDate(new Date())}</p></article>`).join('')}</div>`;
}
function renderProfile(v){
  const m=D.member;
  v.innerHTML=`<section class="digital">
    <div class="digital-top"><p class="eyebrow">DIGITAL MEMBERSHIP CARD</p><img class="digital-logo" src="logo.png" alt="Kaar-e-Kamal logo"></div>
    <div class="digital-main">${D.photo?`<img class="profile-photo" src="${D.photo}" alt="">`:`<div class="profile-initials">${esc(initials(m.name))}</div>`}<div><h2>${esc(m.name)}</h2><p>${esc(m.title||m.role)}</p><p>${esc(m.member_id)} · RG ${esc(m.rg)}${m.rg_lead?' Lead':''}</p></div></div>
    <div class="digital-grid">
      <div><span>Member ID</span><strong>${esc(m.member_id)}</strong></div>
      <div><span>RG</span><strong>RG ${esc(m.rg)}${m.rg_lead?' Lead':''}</strong></div>
      <div><span>Joining date</span><strong>${formatDate(m.joining_date)}</strong></div>
      <div><span>Phone</span><strong>${esc(m.phone||'')}</strong></div>
      <div><span>Chapter</span><strong>Attock</strong></div>
      <div><span>Tenure</span><strong>2027-2028</strong></div>
    </div>
  </section>
  <div class="grid-2" style="margin-top:16px">
    <section class="card"><h3>Profile details</h3><div class="detail-list">
      <div class="detail-row"><span>Joining date</span><strong>${formatDate(m.joining_date)}</strong></div>
      <div class="detail-row"><span>RG number</span><strong>RG ${esc(m.rg)}</strong></div>
      <div class="detail-row"><span>Phone</span><strong>${esc(m.phone||'')}</strong></div>
      <div class="detail-row"><span>Blood group</span><strong>${esc(m.blood_group||'')}</strong></div>
      <div class="detail-row"><span>Access</span><strong>${esc(m.access)}</strong></div>
    </div></section>
    <section class="card"><h3>${D.must_change?'Set your new password':'Change password'}</h3><p class="sub">Use at least 8 characters. Do not reuse your temporary password.</p><label class="field"><span>Current password</span><input id="currentPw" type="password" autocomplete="current-password"></label><label class="field"><span>New password</span><input id="newPw" type="password" autocomplete="new-password"></label><p id="pwMsg" class="message"></p><button class="action" id="changePw" style="margin-top:16px">Save password</button></section>
  </div>`;
  $('#changePw').onclick=async()=>{
    const btn=$('#changePw');btn.disabled=true;try{await api('/api/change-password',{current_password:$('#currentPw').value,password:$('#newPw').value});D.must_change=false;$('#pwMsg').textContent='Password saved.';$('#pwMsg').className='message success';renderNav();toast('Password saved.');}
    catch(e){$('#pwMsg').textContent=e.message;$('#pwMsg').className='message error-text';}finally{$('#changePw').disabled=false;}
  };
}

const RECORD_CONFIG={
  'Blood Appeals':{kind:'blood',intro:'Anyone in the organisation can submit a blood appeal. Attendant contact stays restricted by role.',labels:['Patient name','Disease or reason','Date','Status'],defaults:['','','','Open']},
  'HR and Buffer':{kind:'hr',intro:'Track new member inductions, Buffer progress and completed tenure.',labels:['Member or applicant name','Induction and Buffer progress details','Month','Status'],defaults:['','','','Buffer']},
  'Graphics Calendar':{kind:'graphics',intro:'Plan Friday donation appeals, monthly targets and ready checks one day before sharing.',labels:['Graphic title','Sharing plan and ready check details','Month','Status'],defaults:['','','','Planned']},
  'Notices and Events':{kind:'notice',intro:'Chapter announcements, meetings and events for members.',labels:['Announcement title','Message','Date','Status'],defaults:['','','','Published']}
};
function recordSection(kind,title,labels){
  const isNotice=kind==='notice';const isBlood=kind==='blood';
  const canAdd=isNotice?D.permissions.admin:isBlood?true:kind==='hr'?D.permissions.hr:kind==='graphics'?D.permissions.graphics:kind==='rozgaar'?(D.permissions.admin||D.permissions.documentation||isRozgaarLead()):D.permissions.admin;
  const addTitle=isNotice?'Add announcement':isBlood?'Add blood appeal':'Add record';
  return `<div class="section-head"><div><h2>${esc(isNotice?'Announcements and events':title+' records')}</h2><p>${isNotice?'Latest chapter announcements appear here and on the dashboard.':'Saved records appear below with DD/MM/YYYY dates.'}</p></div>${canAdd?`<button class="action" id="showRecordForm">${addTitle}</button>`:''}</div>
  <div id="recordList" class="grid"></div>
  ${canAdd?`<section class="card record-form-card hidden" id="recordFormCard" style="margin-top:16px"><h3 id="recordFormTitle">${addTitle}</h3><p class="sub">${isNotice?'Admins only. Published announcements send a notification to every active member. Draft announcements stay Admin only and send no notification.':isBlood?'Submitting a new open appeal sends a notification to every active member. Attendant contact is not included in the notification.':''}</p><div class="form-grid">
    ${isBlood?`
    <label class="field"><span>Patient name</span><input id="rt" autocomplete="off"></label>
    <label class="field"><span>Blood group</span><select id="bloodGroup"><option value="">Select blood group</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option><option>O+</option><option>O-</option></select></label>
    <label class="field"><span>Date</span><input id="rm" type="date" min="2026-12-01"></label>
    <label class="field"><span>Urgency</span><select id="bloodUrgency"><option>Normal</option><option>Urgent</option><option>Very urgent</option></select></label>
    <label class="field"><span>Hospital</span><input id="bloodHospital"></label>
    <label class="field"><span>City</span><input id="bloodCity"></label>
    <label class="field"><span>Attendant name</span><input id="bloodAttendant"></label>
    <label class="field"><span>Attendant contact</span><input id="bloodContact" inputmode="tel"></label>
    <label class="field"><span>Hb (optional)</span><input id="bloodHb"></label>
    <label class="field"><span>Status</span><select id="rs"><option>Open</option><option>Closed</option><option>Resolved</option></select></label>
    <label class="field"><span>Blood exchange possible</span><select id="bloodExchange"><option value="">Not specified</option><option>Yes</option><option>No</option></select></label>
    <label class="field"><span>Pick and drop</span><select id="bloodPickDrop"><option value="">Not specified</option><option>Available</option><option>Not available</option></select></label>
    <label class="field full"><span>Disease or reason</span><textarea id="rb"></textarea></label>`:`
    <label class="field"><span>${esc(labels[0])}</span><input id="rt" placeholder="${isNotice?'Announcement title':''}"></label>
    <label class="field"><span>${isNotice?'Date':esc(labels[2])}</span><input id="rm" type="${isNotice?'date':'month'}" min="${isNotice?'2026-12-01':'2026-12'}"></label>
    <label class="field full"><span>${esc(labels[1])}</span><textarea id="rb" placeholder="${isNotice?'Write the announcement message':''}"></textarea></label>
    <label class="field"><span>${esc(labels[3])}</span>${isNotice?'<select id="rs"><option>Published</option><option>Draft</option></select>':`<input id="rs">`}</label>`}
  </div><p id="rmsg" class="message"></p><div class="form-actions"><button class="action" id="saveRecord">${isNotice?'Publish announcement':isBlood?'Submit blood appeal':'Save record'}</button><button class="secondary" id="cancelRecord">Cancel</button></div></section>`:''}`;
}
function drawRecords(kind){
  let rows=recordsOf(kind);
  if(kind==='notice'&&!D.permissions.admin)rows=rows.filter(r=>String(r.status||'Published').toLowerCase()!=='draft');
  $('#recordList').innerHTML=rows.map(r=>{const canManage=kind==='notice'?D.permissions.admin:kind==='blood'?(D.permissions.admin||D.permissions.bdd||r.owner_id===D.member.member_id):kind==='hr'?D.permissions.hr:kind==='graphics'?D.permissions.graphics:kind==='rozgaar'?(D.permissions.admin||D.permissions.documentation||isRozgaarLead()):D.permissions.admin;const emptyText=kind==='notice'?'No announcements yet':kind==='blood'?'No blood appeals yet':'No records yet';return `<article class="card record-card"><div class="family-top"><span class="pill ${String(r.status||'').toLowerCase()==='draft'?'yellow':'green'}">${esc(cleanText(r.status||'Record'))}</span><span class="sub">${formatDate(r.month)}</span></div><h3>${esc(cleanText(r.title))}</h3><p>${esc(cleanText(r.body))}</p>${canManage?`<div class="record-actions"><button class="secondary" data-edit-record="${esc(r.id)}">Edit</button><button class="secondary danger" data-delete-record="${esc(r.id)}">Delete</button></div>`:''}</article>`;}).join('')||`<div class="card empty"><strong>${kind==='blood'?'No blood appeals yet':'No announcements yet'}</strong>New records will appear here.</div>`;
  document.querySelectorAll('[data-edit-record]').forEach(b=>b.onclick=()=>{
    const r=recordsOf(kind).find(x=>x.id===b.dataset.editRecord);if(!r)return;
    $('#recordFormCard').classList.remove('hidden');
    $('#recordFormTitle').textContent=kind==='notice'?'Edit announcement':kind==='blood'?'Edit blood appeal':'Edit record';
    $('#saveRecord').textContent=kind==='notice'?'Save announcement':kind==='blood'?'Save blood appeal':'Save record';
    $('#saveRecord').dataset.recordId=r.id;
    $('#rt').value=r.title||'';$('#rb').value=r.body||'';
    $('#rm').value=/^\d{4}-\d{2}-\d{2}$/.test(r.month||'')?r.month:(/^\d{4}-\d{2}$/.test(r.month||'')?(kind==='notice'||kind==='blood'?r.month+'-01':r.month):'');
    if(kind==='notice')$('#rs').value=String(r.status||'Published').toLowerCase()==='draft'?'Draft':'Published';
    else if(kind==='blood'){
      let d={};try{d=typeof r.data==='string'?JSON.parse(r.data||'{}'):(r.data||{});}catch(e){}
      $('#rt').value=d.patient_name||r.title||'';$('#rb').value=d.reason||'';
      $('#bloodGroup').value=d.blood_group||'';$('#bloodHospital').value=d.hospital||'';$('#bloodCity').value=d.city||'';
      $('#bloodAttendant').value=d.attendant_name||'';$('#bloodContact').value=d.attendant_contact||'';$('#bloodHb').value=d.hb||'';
      $('#bloodUrgency').value=d.urgency||'Normal';$('#bloodExchange').value=d.exchange||'';$('#bloodPickDrop').value=d.pick_drop||'';
      $('#rs').value=['Closed','Resolved'].includes(r.status)?r.status:'Open';
    }else $('#rs').value=r.status||'';
    $('#recordFormCard').scrollIntoView({behavior:'smooth',block:'start'});
  });
  document.querySelectorAll('[data-delete-record]').forEach(b=>b.onclick=async()=>{
    if(!confirm(kind==='blood'?'Delete this blood appeal?':kind==='notice'?'Delete this announcement?':'Delete this record?'))return;
    try{await api('/api/record-delete',{id:b.dataset.deleteRecord});D=sanitizeBootstrap(await api('/api/bootstrap'));rememberNotifications();updateNotificationBadges();renderNav();render();toast(kind==='blood'?'Blood appeal deleted.':kind==='notice'?'Announcement deleted.':'Record deleted.');}
    catch(e){toast(e.message);}
  });
}
function bindRecordForm(v,kind){
  drawRecords(kind);
  const form=$('#recordFormCard');
  if(!form)return;
  $('#showRecordForm').onclick=()=>{
    form.classList.remove('hidden');
    $('#recordFormTitle').textContent=kind==='notice'?'Add announcement':kind==='blood'?'Add blood appeal':'Add record';
    $('#saveRecord').textContent=kind==='notice'?'Publish announcement':kind==='blood'?'Submit blood appeal':'Save record';
    delete $('#saveRecord').dataset.recordId;
    $('#rt').value='';$('#rb').value='';const kp=karachiParts();$('#rm').value=(kind==='notice'||kind==='blood')?`${kp.year}-${kp.month}-${kp.day}`:currentMonth();
    if(kind==='notice')$('#rs').value='Published';
    if(kind==='blood'){for(const id of ['#bloodGroup','#bloodHospital','#bloodCity','#bloodAttendant','#bloodContact','#bloodHb','#bloodExchange','#bloodPickDrop'])$(id).value='';$('#bloodUrgency').value='Normal';$('#rs').value='Open';}
    form.scrollIntoView({behavior:'smooth',block:'start'});$('#rt').focus();
  };
  $('#cancelRecord').onclick=()=>form.classList.add('hidden');
  $('#saveRecord').onclick=async()=>{const saveBtn=$('#saveRecord');if(saveBtn.disabled)return;saveBtn.disabled=true;const savedStatus=$('#rs')?.value||'';
    try{
      if(kind==='notice'&&(!$('#rt').value.trim()||!$('#rb').value.trim()||!$('#rm').value))throw new Error('Title, message and date are required.');
      let payload={id:$('#saveRecord').dataset.recordId||undefined,kind,title:$('#rt').value,body:$('#rb').value,month:$('#rm').value,status:$('#rs').value};
      if(kind==='blood'){
        const data={patient_name:$('#rt').value.trim(),blood_group:$('#bloodGroup').value,date:$('#rm').value,urgency:$('#bloodUrgency').value,hospital:$('#bloodHospital').value.trim(),city:$('#bloodCity').value.trim(),attendant_name:$('#bloodAttendant').value.trim(),attendant_contact:$('#bloodContact').value.trim(),hb:$('#bloodHb').value.trim(),exchange:$('#bloodExchange').value,pick_drop:$('#bloodPickDrop').value,reason:$('#rb').value.trim()};
        if(!data.patient_name||!data.blood_group||!data.date||!data.hospital||!data.city||!data.attendant_name||!data.attendant_contact||!data.reason)throw new Error('Patient, blood group, date, hospital, city, attendant, contact and reason are required.');
        const details=[`Blood group: ${data.blood_group}`,`Reason: ${data.reason}`,`Hospital: ${data.hospital}`,`City: ${data.city}`,`Attendant: ${data.attendant_name}`,`Contact: ${data.attendant_contact}`];
        if(data.hb)details.push(`Hb: ${data.hb}`);
        if(data.exchange)details.push(`Exchange possible: ${data.exchange}`);
        if(data.pick_drop)details.push(`Pick and drop: ${data.pick_drop}`);
        payload={...payload,title:`${data.patient_name} - ${data.blood_group}`,body:details.join('. '),data};
      }
      const saved=await api('/api/record',payload);
      const wasEdit=!!$('#saveRecord').dataset.recordId;
      D=sanitizeBootstrap(await api('/api/bootstrap'));rememberNotifications();updateNotificationBadges();renderNav();render();
      toast(kind==='notice'?(savedStatus==='Draft'?'Draft announcement saved. Admins only.':`Announcement published and notification sent to ${saved.notifications_sent||D.members.length} members.`):kind==='blood'?(saved.notifications_sent?`Blood appeal ${wasEdit?'saved':'submitted'} and notification sent to ${saved.notifications_sent} members.`:'Blood appeal saved.'):'Record saved.');
    }catch(e){$('#rmsg').textContent=e.message;$('#rmsg').className='message error-text';}finally{const b=$('#saveRecord');if(b)b.disabled=false;}
  };
}


function inductionStatusOptions(current){return ['New','Under review','Buffer','Approved','Rejected','Completed'].map(x=>`<option ${x===current?'selected':''}>${x}</option>`).join('');}
function renderInductions(){
  const rows=Array.isArray(D.inductions)?D.inductions:[];
  const counts=Object.fromEntries(['New','Under review','Buffer','Approved','Rejected','Completed'].map(x=>[x,rows.filter(r=>r.status===x).length]));
  return `<section class="card induction-admin" style="margin-bottom:16px">
    <div class="section-head"><div><h2>HR Inductions</h2><p>Website applications are private. Only Admins and Director HR can see these details.</p></div><span class="pill yellow">${counts.New} new</span></div>
    <div class="induction-summary">${Object.entries(counts).map(([k,v])=>`<div><strong>${v}</strong><span>${esc(k)}</span></div>`).join('')}</div>
    <div class="induction-tools">${searchBox('inductionSearch','Search name, city, institute or reference')}<select id="inductionFilter" aria-label="Filter induction status"><option value="">All statuses</option>${inductionStatusOptions('')}</select></div>
    <div id="inductionList" class="grid"></div>
  </section>`;
}
function drawInductions(){
  const list=$('#inductionList');if(!list)return;
  const q=String($('#inductionSearch')?.value||'').toLowerCase(),filter=$('#inductionFilter')?.value||'';
  const rows=(D.inductions||[]).filter(r=>(!filter||r.status===filter)&&(!q||[r.id,r.name,r.email,r.city,r.current_institute,r.reference_name,r.phone].join(' ').toLowerCase().includes(q)));
  list.innerHTML=rows.map(r=>`<article class="card record-card induction-card">
    <div class="family-top"><span class="pill ${r.status==='New'?'yellow':r.status==='Rejected'?'red':'green'}">${esc(r.status)}</span><span class="sub">${esc(r.id)} · ${formatDate(r.created_at)}</span></div>
    <h3>${esc(cleanText(r.name))}</h3>
    <div class="detail-list">
      <div class="detail-row"><span>Email</span><strong>${esc(r.email)}</strong></div>
      <div class="detail-row"><span>Father name</span><strong>${esc(cleanText(r.father_name))}</strong></div>
      <div class="detail-row"><span>CNIC</span><strong>${esc(r.cnic)}</strong></div>
      <div class="detail-row"><span>WhatsApp</span><strong>${esc(r.phone)}</strong></div>
      <div class="detail-row"><span>Address</span><strong>${esc(cleanText(r.address))}</strong></div>
      <div class="detail-row"><span>City</span><strong>${esc(cleanText(r.city))}</strong></div>
      <div class="detail-row"><span>Date of birth</span><strong>${formatDate(r.date_of_birth)}</strong></div>
      <div class="detail-row"><span>Reference</span><strong>${esc(cleanText(r.reference_name))}</strong></div>
      <div class="detail-row"><span>Current institute</span><strong>${esc(cleanText(r.current_institute))}</strong></div>
      ${r.reviewed_by?`<div class="detail-row"><span>Reviewed by</span><strong>${esc(cleanText(r.reviewed_by))} · ${formatDate(r.reviewed_at)}</strong></div>`:''}
      <div class="detail-row"><span>Google Sheet</span><strong>${r.sheet_synced_at?'Synced '+formatDate(r.sheet_synced_at):'Pending sync'}</strong></div>
    </div>
    <div class="induction-status-row"><label class="field"><span>Status</span><select data-induction-status="${esc(r.id)}">${inductionStatusOptions(r.status)}</select></label><button class="action" type="button" data-save-induction="${esc(r.id)}">Save status</button></div>
  </article>`).join('')||'<div class="card empty"><strong>No induction applications</strong>New website applications will appear here for Admins and Director HR.</div>';
  list.querySelectorAll('[data-save-induction]').forEach(btn=>btn.onclick=async()=>{
    const select=list.querySelector(`[data-induction-status="${CSS.escape(btn.dataset.saveInduction)}"]`);
    btn.disabled=true;btn.textContent='Saving...';
    try{await api('/api/induction-status',{id:btn.dataset.saveInduction,status:select.value});D=sanitizeBootstrap(await api('/api/bootstrap'));rememberNotifications();updateNotificationBadges();renderNav();render();toast('Induction status saved.');}
    catch(e){toast(e.message);btn.disabled=false;btn.textContent='Save status';}
  });
}

function renderRecords(v){
  const cfg=RECORD_CONFIG[page]||RECORD_CONFIG['Notices and Events'];
  let extra='';
  if(page==='Graphics Calendar'){
    const fridays=[];const kp=karachiParts();const d=new Date(Date.UTC(Number(kp.year),Number(kp.month)-1,Number(kp.day)));d.setUTCDate(d.getUTCDate()+((5-d.getUTCDay()+7)%7));
    for(let i=0;i<4;i++){fridays.push(new Date(d));d.setUTCDate(d.getUTCDate()+7);}
    extra=`<div class="grid" style="margin-bottom:16px"><article class="card"><span class="pill yellow">Recurring</span><h3 style="margin-top:14px">Friday donation appeal</h3><p class="sub">Next dates: ${fridays.map(x=>formatDate(x)).join(', ')}</p><p class="sub">Ready check one day before sharing.</p></article><article class="card"><span class="pill">Monthly</span><h3 style="margin-top:14px">Monthly target graphic</h3><p class="sub">Prepare before the new month starts and check readiness one day before sharing.</p></article></div>`;
  }
  v.innerHTML=`${page==='HR and Buffer'?renderInductions():''}<section class="card" style="margin-bottom:16px"><h3>${esc(page)}</h3><p class="sub">${esc(cfg.intro)}</p></section>${extra}${recordSection(cfg.kind,page,cfg.labels)}`;
  if(page==='HR and Buffer'){drawInductions();$('#inductionSearch').oninput=drawInductions;$('#inductionFilter').onchange=drawInductions;}
  if(cfg.defaults[3]&&$('#rs'))$('#rs').value=cfg.defaults[3];
  bindRecordForm(v,cfg.kind);
}

if(localStorage.token){
  api('/api/bootstrap').then(d=>{D=sanitizeBootstrap(d);const btn=$('#publicLoginBtn');if(btn)btn.textContent='Open portal';const foot=$('#publicFooterLoginBtn');if(foot)foot.textContent='Open portal';if(location.hash==='#login')showMemberLogin();}).catch(()=>{localStorage.removeItem('token');D=null;showPublicLanding();});
}
