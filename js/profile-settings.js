// ===== PIXORO PROFILE-SETTINGS - v1173 - CLEAN + REAL WORK da =====
// ✅ v1173 - Fake Switch Illa da - Hardcode Peru Illa da - 1 Email 1 ID da
function pixoroToast(m){ let t=document.getElementById('toast'); if(!t) return; t.innerText=m; t.style.display='block'; setTimeout(()=>t.style.display='none',2000); }
window.showToast = pixoroToast;
function pixoroCleanSettingsName(u){ return String(u||'').trim().replace(/^@+/,'').toLowerCase().replace(/[^a-z0-9_.]/g,''); }
function getMySettingKey(key){
  try{
    // ✅ v1173 - Active ID Dhaan da - pixoro_my_id Illa da
    let uid = localStorage.getItem('pixoro_active_id') || window.ME_ID || 'guest';
    return 'pixoro_' + uid + '_safety_' + key;
  }catch(e){ return 'pixoro_guest_safety_' + key; }
}
window.getMySettingKey = getMySettingKey;
// ✅ v1173 - Hardcode 'giri_office' Illa da - Blank Dhaan da
function fixId(u){ u=pixoroCleanSettingsName(u); return u||''; }
window.fixId = fixId;
function getSupaSafe(){
  try{
    if(typeof window.pixoroProfileGetSupa==='function'){ let s2=window.pixoroProfileGetSupa(); if(s2&&s2.auth) return s2; }
    if(typeof window.getSupa==='function' && window.getSupa!==getSupaSafe){ let s=window.getSupa(); if(s&&s.auth) return s; }
    if(window.supa&&window.supa.auth) return window.supa;
    if(window.__pixoroSupa) return window.__pixoroSupa;
    return null;
  }catch(e){ return null; }
}
window.getSupaSafe = getSupaSafe;
// ===== ✅ ADD PROFILE - Direct Page da =====
function pixoroAddAccount(){ location.href='create-new-id.html?v=1173'; }
function pixoroCreateNewAccount(){ location.href='create-new-id.html?v=1173'; }
window.pixoroAddAccount=pixoroAddAccount;
window.pixoroCreateNewAccount=pixoroCreateNewAccount;
// ===== ✅ FORGOT / CHANGE PASSWORD - Owner Mattum Dhaan da =====
async function pixoroChangePassword(){
  let supa=getSupaSafe(); if(!supa){ pixoroToast('Net check pannu da'); return; }
  let {data:{user}}=await supa.auth.getUser();
  if(!user){ pixoroToast('Login pannitu vaa da'); location.href='login.html?v=1173'; return; }
  let newPass=prompt('New Password podu da - Min 6:');
  if(!newPass||newPass.length<6){ pixoroToast('Min 6 podu da'); return; }
  let r=await supa.auth.updateUser({password:newPass});
  if(r.error){ pixoroToast(r.error.message); return; }
  pixoroToast('✓ Password maathiyachu da - Password Local la Save aagala da');
}
window.pixoroChangePassword=pixoroChangePassword;
window.pixoroForgotPassword=pixoroChangePassword;
// ===== SETTINGS HELPERS da =====
function isSafetyOn(key,def){ try{ let v=localStorage.getItem(getMySettingKey(key)); if(v===null) return def===true; return v==='1'; }catch(e){ return def===true; } }
window.isSafetyOn=isSafetyOn; window.mySettingIsOn=isSafetyOn;
function getSegVal(key,def){ try{ let v=localStorage.getItem(getMySettingKey(key+'_seg'))||localStorage.getItem(getMySettingKey(key)); if(v==='1'||v==='0') return def||'all'; return v||def||'all'; }catch(e){ return def||'all'; } }
window.getSegVal=getSegVal;
function pixoroSettingsKey(){ try{ return 'pixoro_settings_'+(localStorage.getItem('pixoro_active_id')||'global'); }catch(e){ return 'pixoro_settings_global'; } }
function pixoroGetSettings(){ try{ return JSON.parse(localStorage.getItem(pixoroSettingsKey())||'{}'); }catch(e){ return {}; } }
function pixoroSaveSettingsToServer(obj){
  try{
    let supa=getSupaSafe(); if(!supa) return;
    let active=''; try{ active=localStorage.getItem('pixoro_active_id')||''; }catch(e){}
    if(!active) return;
    supa.from('profiles').update({ settings: obj }).eq('id', active).then(function(){});
  }catch(e){}
}
function pixoroApplySettings(s){
  s=s||pixoroGetSettings();
  try{ document.body.classList.toggle('pixoro-reduce-motion', !!s.reduce_motion); }catch(e){}
  try{ document.body.classList.toggle('pixoro-dnd', !!s.dnd); }catch(e){}
  try{ let pt=document.getElementById('privateToggle'); if(pt) pt.checked=!!s.profileLock; let ps=document.getElementById('privacyStatusText'); if(ps) ps.innerText=s.profileLock?'Ippo : Private - Followers mattum':'Ippo : Public - Ellaarum'; }catch(e){}
  try{ document.querySelectorAll('input[data-skey]').forEach(function(inp){ let k=inp.getAttribute('data-skey'); if(k in s) inp.checked=!!s[k]; }); }catch(e){}
}
window.pixoroGetSettings=pixoroGetSettings; window.pixoroApplySettings=pixoroApplySettings;
const ALL_SET_SHEETS=['setSheet','s1','s2','s3','s4','s5','s6','sBlocked','sHelp','sAccounts'];
function closeAllSheets(){ try{ ALL_SET_SHEETS.forEach(id=>{ let el=document.getElementById(id); if(el) el.style.display='none'; }); }catch(e){} }
window.closeAllSheets=closeAllSheets;
function openSubSheet(id){
  try{
    let m=document.getElementById('setSheet'); if(m) m.style.display='none';
    let el=document.getElementById(id); if(el) el.style.display='flex';
    if(id==='s2') updatePrivacyUI();
    if(id==='sAccounts'){ pixoroSaveCurrentAccount(); pixoroRenderAccounts(); if(typeof window.pixoroRefreshAccounts==='function') window.pixoroRefreshAccounts(); }
    loadAllSwitches(); paintAllowBoxes(); paintSegBoxes(); syncSettingTop(); updateSettingHints();
  }catch(e){}
}
window.openSubSheet=openSubSheet;
function backToMain(){
  try{
    ALL_SET_SHEETS.forEach(id=>{ if(id==='setSheet') return; let el=document.getElementById(id); if(el) el.style.display='none'; });
    let m=document.getElementById('setSheet'); if(m) m.style.display='flex';
    loadAllSwitches(); paintAllowBoxes(); paintSegBoxes(); syncSettingTop();
  }catch(e){}
}
window.backToMain=backToMain;
function filterSettings(q){ try{ q=(q||'').toLowerCase().trim(); document.querySelectorAll('#setSheet .setRow').forEach(el=>{ el.style.display=!q||el.innerText.toLowerCase().includes(q)?'flex':'none'; }); }catch(e){} }
window.filterSettings=filterSettings;
function updatePrivacyUI(){
  try{
    let s=pixoroGetSettings();
    let isPrivate = s.profileLock === true || localStorage.getItem(getMySettingKey('profileLock'))==='1';
    let sw=document.getElementById('privateToggle'); if(sw) sw.checked=isPrivate;
    document.querySelectorAll('input[data-skey="profileLock"]').forEach(i=>{ i.checked=isPrivate; });
    let txt=document.getElementById('privacyStatusText'); if(txt) txt.innerText=isPrivate?'Ippo : Private - Followers mattum':'Ippo : Public - Ellaarum';
    let pv=document.getElementById('privacyVal'); if(pv) pv.innerText=isPrivate?'Private':'Public';
  }catch(e){}
}
window.updatePrivacyUI=updatePrivacyUI;
function loadAllSwitches(){
  try{
    let s=pixoroGetSettings();
    document.querySelectorAll('input[data-skey]').forEach(inp=>{
      let k=inp.getAttribute('data-skey');
      if(k in s) inp.checked=!!s[k];
      else { let v=localStorage.getItem(getMySettingKey(k)); if(v!==null&&(v==='1'||v==='0')) inp.checked=(v==='1'); }
    });
    updatePrivacyUI(); paintSegBoxes(); updateSettingHints(); pixoroApplySettings(s);
  }catch(e){}
}
window.loadAllSwitches=loadAllSwitches;
function setSeg(btn,key,val){
  try{
    if(!btn||!key) return;
    let wrap=btn.parentElement; if(wrap) wrap.querySelectorAll('.segBtn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    try{ localStorage.setItem(getMySettingKey(key+'_seg'),val); }catch(e){}
    try{ localStorage.setItem(getMySettingKey(key),val); }catch(e){}
    let s=pixoroGetSettings(); s[key]=val; try{ localStorage.setItem(pixoroSettingsKey(), JSON.stringify(s)); }catch(e){} pixoroSaveSettingsToServer(s);
    pixoroToast('Saved da');
  }catch(e){}
}
window.setSeg=setSeg;
function paintSegBoxes(){
  try{
    document.querySelectorAll('.segBtn').forEach(b=>{
      let m=b.getAttribute('onclick')||''; if(!m.includes('setSeg')) return;
      let parts=[...m.matchAll(/'([^']+)'/g)].map(x=>x[1]); if(parts.length<2) return;
      let saved=getSegVal(parts[0],'all'); b.classList.toggle('active',parts[1]===saved);
    });
  }catch(e){}
}
window.paintSegBoxes=paintSegBoxes;
function updateSettingHints(){
  try{
    document.querySelectorAll('input[data-skey]').forEach(inp=>{
      let row=inp.closest('.inRow')||inp.parentElement; if(!row) return;
      let small=row.querySelector('small'); if(!small) return;
      let hint=row.querySelector('.pixHint');
      if(!hint){ hint=document.createElement('span'); hint.className='pixHint'; hint.style.cssText='display:block;font-size:11px;color:#888;margin-top:3px;line-height:1.3'; small.parentElement.appendChild(hint); }
      hint.innerText=inp.checked?'ON':'OFF';
    });
  }catch(e){}
}
window.updateSettingHints=updateSettingHints;
function toggleMiniSwitch(el,key){ if(!el||!key) return; let isOn=!!el.checked; saveSafetyReal(key,isOn); pixoroToast(key+' '+(isOn?'ON':'OFF')); }
window.toggleMiniSwitch=toggleMiniSwitch;
function applyPixoroTheme(theme){
  let s=pixoroGetSettings(); s.theme=theme;
  try{ localStorage.setItem(pixoroSettingsKey(), JSON.stringify(s)); }catch(e){}
  pixoroSaveSettingsToServer(s);
  try{ document.body.setAttribute('data-theme',theme); document.documentElement.setAttribute('data-pixoro-theme',theme); }catch(e){}
  pixoroToast('Theme: '+theme);
}
window.applyPixoroTheme=applyPixoroTheme;
async function saveSafetyReal(key,isOn){
  try{ localStorage.setItem(getMySettingKey(key),isOn?'1':'0'); }catch(e){}
  try{ document.querySelectorAll('input[data-skey="'+key+'"]').forEach(i=>{ i.checked=!!isOn; }); }catch(e){}
  try{ let s=pixoroGetSettings(); s[key]=!!isOn; try{ localStorage.setItem(pixoroSettingsKey(), JSON.stringify(s)); }catch(e){} pixoroSaveSettingsToServer(s); }catch(e){}
  if(key==='profileLock' || key==='private'){
    try{ let supa=getSupaSafe(); if(supa&&window.ME_ID){ await supa.from('profiles').update({is_private:!!isOn}).eq('id',window.ME_ID); } }catch(e){}
  }
  setTimeout(updateSettingHints,50); pixoroApplySettings();
}
window.saveSafetyReal=saveSafetyReal; window.saveSafety=saveSafetyReal;
function paintAllowBoxes(){
  try{
    document.querySelectorAll('[data-allow]').forEach(box=>{
      let k=box.getAttribute('data-allow'); let v=localStorage.getItem(getMySettingKey(k)); let isOn=v===null?true:v==='1';
      box.querySelectorAll('.allowBtn').forEach((b,i)=>{ b.classList.remove('active-allow','active-deny'); if(i===0&&isOn) b.classList.add('active-allow'); if(i===1&&!isOn) b.classList.add('active-deny'); });
    });
  }catch(e){}
}
window.paintAllowBoxes=paintAllowBoxes;
function setAllow(btn,key,isOn){ saveSafetyReal(key,isOn); setTimeout(paintAllowBoxes,50); }
window.setAllow=setAllow;
async function togglePrivateSwitch(el){
  if(!el) return; let now=el.checked;
  let s=pixoroGetSettings(); s.profileLock=now;
  try{ localStorage.setItem(pixoroSettingsKey(), JSON.stringify(s)); }catch(e){}
  try{ localStorage.setItem(getMySettingKey('profileLock'),now?'1':'0'); localStorage.setItem(getMySettingKey('private'),now?'1':'0'); }catch(e){}
  updatePrivacyUI(); paintAllowBoxes(); updateSettingHints(); pixoroApplySettings(s);
  pixoroSaveSettingsToServer(s);
  try{ let supa=getSupaSafe(); if(supa&&window.ME_ID) await supa.from('profiles').update({is_private:now}).eq('id',window.ME_ID); }catch(e){}
  pixoroToast(now?'Private Aayiduchu da 🔒':'Public Aayiduchu da');
}
window.togglePrivateSwitch=togglePrivateSwitch;
// ===== ✅ ADD / SWITCH - Server Dhaan Main da =====
function pixoroSavedAccounts(){ try{ return JSON.parse(localStorage.getItem('pixoro_saved_accounts')||'[]'); }catch(e){ return []; } }
function pixoroSaveAccounts(list){ try{ localStorage.setItem('pixoro_saved_accounts',JSON.stringify(list||[])); localStorage.setItem('pixoro_accounts',JSON.stringify(list||[])); }catch(e){} }
function pixoroGetAccounts(){
  try{
    if(window.MY_OWNED_PROFILES && window.MY_OWNED_PROFILES.length){
      return window.MY_OWNED_PROFILES.map(function(p){ return {id:p.id, username:pixoroCleanSettingsName(p.username), display_name:p.display_name||p.username, gmail:String(p.gmail||p.email||'').toLowerCase(), avatar_url:p.avatar_url||''}; });
    }
    // ✅ v1173 - Profile oda Real GetAccounts ah Override Panna Koodadhu da - Vera Peru la Koopidu da
    if(typeof window.pixoroGetAccounts==='function' && window.pixoroGetAccounts!==pixoroGetAccounts) return window.pixoroGetAccounts();
  }catch(e){}
  return pixoroSavedAccounts();
}
function pixoroCurrentAccount(){
  // ✅ v1173 - Hardcode 'giri_office' Illa da - Blank Dhaan da
  let u=pixoroCleanSettingsName(window.ME_RAW||localStorage.getItem('pixoro_username')||'');
  let id=window.ME_ID||localStorage.getItem('pixoro_active_id')||'';
  let avatar=window.ME_PFP||window.MY_PFP||'';
  let gmail=String(localStorage.getItem('pixoro_gmail')||'').toLowerCase();
  return {id:id,username:u,display_name:u,gmail:gmail,avatar_url:avatar,avatar:avatar};
}
async function pixoroSaveCurrentAccount(){
  let cur=pixoroCurrentAccount(); if(!cur.username || !cur.id) return;
  let list=pixoroSavedAccounts();
  // ✅ v1173 - 1 Email 1 ID - Orey Gmail la 2 ID Vara Koodadhu da
  if(cur.gmail){ list=list.filter(a=> String(a.gmail||a.email||'').toLowerCase()!==cur.gmail || String(a.id)===String(cur.id)); }
  let i=list.findIndex(a=>String(a.id)===String(cur.id)||a.username===cur.username);
  if(i>=0){ list[i]={...list[i],...cur}; } else list.push(cur);
  pixoroSaveAccounts(list);
}
window.pixoroSaveCurrentAccount=pixoroSaveCurrentAccount;
function pixoroRenderAccounts(){
  let list=pixoroSavedAccounts(); let el=document.getElementById('pixoroAccountsList'); if(!el) return;
  if(typeof window.pixoroRefreshAccounts==='function' && window.MY_OWNED_PROFILES){ try{ window.pixoroRefreshAccounts(); return; }catch(e){} }
  let curUser=pixoroCleanSettingsName(window.ME_RAW||localStorage.getItem('pixoro_username')||'');
  if(!list.length){ el.innerHTML='<div style="padding:12px;border:1px solid #333;border-radius:12px;color:#888;font-size:12px">Innum vera account illa - Add profile click pannu da</div>'; return; }
  let cur=list.find(a=>a.username===curUser)||list[0];
  let others=list.filter(a=>a.username!==cur.username);
  let card=(a,isCur)=>{
    let letter=(a.username||'P').charAt(0).toUpperCase();
    return '<div onclick="pixoroSwitchAccountByUser(\''+a.username+'\')" style="display:flex;gap:10px;align-items:center;background:'+(isCur?'#B388FF':'#1a1a1a')+';border-radius:12px;padding:11px;margin-bottom:8px;cursor:pointer">'
    + '<div style="width:36px;height:36px;border-radius:50%;background:'+(isCur?'#FFD700':'#333')+';color:#000;display:grid;place-items:center;font-weight:900;overflow:hidden;flex-shrink:0">'+(a.avatar_url?'<img src="'+a.avatar_url+'" style="width:100%;height:100%;object-fit:cover">':letter)+'</div>'
    + '<div style="flex:1;min-width:0"><b style="display:block;font-size:13px;color:'+(isCur?'#000':'#fff')+';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(a.display_name||a.username)+'</b><span style="font-size:11px;color:'+(isCur?'#333':'#888')+'">@'+a.username+'</span></div>'
    + '<span style="color:'+(isCur?'#000':'#888')+';font-size:16px">›</span></div>';
  };
  el.innerHTML='<div style="font-size:11px;color:#888;margin:6px 0">Current Account</div>'+card(cur,true)+(others.length?'<div style="font-size:11px;color:#888;margin:10px 0 6px">Other</div>'+others.map(a=>card(a,false)).join(''):'');
}
window.pixoroRenderAccounts=pixoroRenderAccounts;
function pixoroSwitchAccountByUser(u){
  u=pixoroCleanSettingsName(u); let list=pixoroSavedAccounts(); let a=list.find(a=>a.username===u); if(!a) return;
  // ✅ v1173 - Profile oda Real Switch Dhaan da - Settings la Backup Switch Illa da
  if(typeof window.pixoroSwitchAccount==='function'){
    try{ window.pixoroSwitchAccount(a.id); return; }catch(e){}
  }
  pixoroSwitchAccountLocal(a);
}
window.pixoroSwitchAccountByUser=pixoroSwitchAccountByUser;
function pixoroSwitchAccountLocal(a){
  if(!a) return;
  try{
    localStorage.setItem('pixoro_active_id', a.id);
    localStorage.setItem('pixoro_username', a.username);
    if(a.gmail) localStorage.setItem('pixoro_gmail', String(a.gmail).toLowerCase());
    localStorage.setItem('pixoro_just_switched', a.username);
  }catch(e){}
  pixoroToast(a.username+' ku switch aayiduchu da');
  // ✅ v1173 - user= Username la Poo da - u= ID la Illa da
  setTimeout(()=>{ location.href='profile.html?user='+encodeURIComponent(a.username)+'&v=1173'; },400);
}
// ✅ v1173 - pixoroSwitchAccount ah Settings la Override Panna Koodadhu da - Profile oda Dhaan da - Idhu Backup Peru Mattum da
function pixoroSwitchAccountSettingsBackup(idx){
  let list=pixoroSavedAccounts(); let a=list[idx]; if(!a) return;
  pixoroSwitchAccountLocal(a);
}
window.pixoroSwitchAccountSettingsBackup=pixoroSwitchAccountSettingsBackup;
function pixoroRemoveAccount(idx){
  let list=pixoroSavedAccounts(); list.splice(idx,1); pixoroSaveAccounts(list); pixoroRenderAccounts(); pixoroToast('Account remove aachu da - Delete aagala da');
}
window.pixoroRemoveAccount=pixoroRemoveAccount;
function pixoroCopyAccountKey(){ try{ var k=localStorage.getItem('pixoro_account_key')||'PIXORO-••••-••••'; navigator.clipboard.writeText(k); pixoroToast('Key Copy Aayiduchu da'); }catch(e){} }
function pixoroShowAccountKey(){ try{ alert('Un Key da: '+(localStorage.getItem('pixoro_account_key')||'PIXORO-••••-••••')); }catch(e){} }
window.pixoroCopyAccountKey=pixoroCopyAccountKey; window.pixoroShowAccountKey=pixoroShowAccountKey;
document.addEventListener('DOMContentLoaded',function(){
  try{
    updatePrivacyUI(); loadAllSwitches();
    setTimeout(paintAllowBoxes,300); setTimeout(paintSegBoxes,300);
    if(location.search.includes('add=1')){ location.href='create-new-id.html?v=1173'; }
    setTimeout(()=>{ pixoroSaveCurrentAccount(); pixoroRenderAccounts(); },800);
  }catch(e){}
});
