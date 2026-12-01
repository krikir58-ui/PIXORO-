// ===== PIXORO PROFILE-SETTINGS - v1155 - CLEAN + INSTAGRAM STYLE da =====
function pixoroToast(m){ let t=document.getElementById('toast'); if(!t) return; t.innerText=m; t.style.display='block'; setTimeout(()=>t.style.display='none',2000); }
window.showToast = pixoroToast;

function getMySettingKey(key){
  try{
    let uid = window.ME_ID || localStorage.getItem('pixoro_my_id') || 'guest';
    return 'pixoro_' + uid + '_safety_' + key;
  }catch(e){ return 'pixoro_guest_safety_' + key; }
}
window.getMySettingKey = getMySettingKey;

function fixId(u){ u=String(u||'').replace('@','').trim(); if(u==='' ) return 'giri_office'; return u; }
window.fixId = fixId;

function getSupaSafe(){
  try{
    if(typeof window.getSupa==='function') return window.getSupa();
    if(window.supabase) return window.supabase;
    return null;
  }catch(e){ return null; }
}

// ===== ✅ ADD PROFILE - Instagram Mari - 2 Option Sheet da =====
// Settings la Add profile Click Panna - Sheet Varum da - Login / Create new Pixoro da
function pixoroAddAccount(){
  // settings.html la Sheet Irundha - Adha Open Pannu da
  let sheet=document.getElementById('addSheet');
  if(sheet){ sheet.classList.add('show'); return; }
  // Vera Page la Irundha - settings.html ku Poyi Sheet Open Pannu da
  location.href='settings.html?add=1';
}
function pixoroCreateNewAccount(){
  // Create new Pixoro - Direct ah new-account.html ku Pogu da
  location.href='new-account.html';
}
window.pixoroAddAccount=pixoroAddAccount;
window.pixoroCreateNewAccount=pixoroCreateNewAccount;

// ===== ✅ FORGOT / CHANGE PASSWORD - Key Mattum Vachu Mudiyadhu da =====
// Correct Rule: Login aayirukka Owner mattum dhaan maatha mudiyum da
// Key mattum vachu reset panna mudiyadhu da - Supabase Auth dhaan da
async function pixoroChangePassword(){
  let supa=getSupaSafe(); if(!supa){ pixoroToast('Net check pannu'); return; }
  let {data:{user}}=await supa.auth.getUser();
  if(!user){ pixoroToast('Login pannitu vaa'); location.href='login.html'; return; }
  let newPass=prompt('New Password podu - Min 6:');
  if(!newPass||newPass.length<6){ pixoroToast('Min 6 podu'); return; }
  let r=await supa.auth.updateUser({password:newPass});
  if(r.error){ pixoroToast(r.error.message); return; }
  pixoroToast('✓ Password maathiyachu - Password Local la Save aagala');
}
window.pixoroChangePassword=pixoroChangePassword;

// ===== SETTINGS HELPERS da - Appadiye da =====
function isSafetyOn(key,def){ try{ let v=localStorage.getItem(getMySettingKey(key)); if(v===null) return def===true; return v==='1'; }catch(e){ return def===true; } }
window.isSafetyOn=isSafetyOn; window.mySettingIsOn=isSafetyOn;
function getSegVal(key,def){ try{ let v=localStorage.getItem(getMySettingKey(key+'_seg'))||localStorage.getItem(getMySettingKey(key)); if(v==='1'||v==='0') return def||'all'; return v||def||'all'; }catch(e){ return def||'all'; } }
window.getSegVal=getSegVal;

const ALL_SET_SHEETS=['setSheet','s1','s2','s3','s4','s5','s6','sBlocked','sHelp','sAccounts'];
function closeAllSheets(){ try{ ALL_SET_SHEETS.forEach(id=>{ let el=document.getElementById(id); if(el) el.style.display='none'; }); }catch(e){} }
window.closeAllSheets=closeAllSheets;
function openSubSheet(id){
  try{
    let m=document.getElementById('setSheet'); if(m) m.style.display='none';
    let el=document.getElementById(id); if(el) el.style.display='flex';
    if(id==='s2') updatePrivacyUI();
    if(id==='sAccounts'){ pixoroSaveCurrentAccount(); pixoroRenderAccounts(); }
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
function filterSettings(q){
  try{
    q=(q||'').toLowerCase().trim();
    document.querySelectorAll('#setSheet .setRow').forEach(el=>{ el.style.display=!q||el.innerText.toLowerCase().includes(q)?'flex':'none'; });
  }catch(e){}
}
window.filterSettings=filterSettings;
function updatePrivacyUI(){
  try{
    let isPrivate=localStorage.getItem(getMySettingKey('profileLock'))==='1';
    let sw=document.getElementById('privateToggle'); if(sw) sw.checked=isPrivate;
    document.querySelectorAll('input[data-skey="profileLock"]').forEach(i=>{ i.checked=isPrivate; });
    let txt=document.getElementById('privacyStatusText'); if(txt) txt.innerText=isPrivate?'Ippo : Private - Followers mattum':'Ippo : Public - Ellaarum';
    let pv=document.getElementById('privacyVal'); if(pv) pv.innerText=isPrivate?'Private':'Public';
  }catch(e){}
}
window.updatePrivacyUI=updatePrivacyUI;
function loadAllSwitches(){ try{ document.querySelectorAll('input[data-skey]').forEach(inp=>{ let k=inp.getAttribute('data-skey'); let v=localStorage.getItem(getMySettingKey(k)); if(v!==null&&(v==='1'||v==='0')) inp.checked=(v==='1'); }); updatePrivacyUI(); paintSegBoxes(); updateSettingHints(); }catch(e){} }
window.loadAllSwitches=loadAllSwitches;
function setSeg(btn,key,val){
  try{
    if(!btn||!key) return;
    let wrap=btn.parentElement; if(wrap) wrap.querySelectorAll('.segBtn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    try{ localStorage.setItem(getMySettingKey(key+'_seg'),val); }catch(e){}
    try{ localStorage.setItem(getMySettingKey(key),val); }catch(e){}
    try{ let supa=getSupaSafe(); if(supa&&window.ME_ID){ supa.from('profiles').update({['safety_'+key+'_seg']:val}).eq('id',window.ME_ID); } }catch(e){}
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
      let k=inp.getAttribute('data-skey'); let row=inp.closest('.inRow')||inp.parentElement; if(!row) return;
      let small=row.querySelector('small'); if(!small) return;
      let hint=row.querySelector('.pixHint');
      if(!hint){ hint=document.createElement('span'); hint.className='pixHint'; hint.style.cssText='display:block;font-size:11px;color:#888;margin-top:3px;line-height:1.3'; small.parentElement.appendChild(hint); }
      hint.innerText=inp.checked?'ON':'OFF';
    });
  }catch(e){}
}
window.updateSettingHints=updateSettingHints;
async function saveSafetyReal(key,isOn){
  try{ localStorage.setItem(getMySettingKey(key),isOn?'1':'0'); }catch(e){}
  try{ document.querySelectorAll('input[data-skey="'+key+'"]').forEach(i=>{ i.checked=!!isOn; }); }catch(e){}
  try{ let supa=getSupaSafe(); if(supa&&window.ME_ID){ await supa.from('profiles').update({['safety_'+key]:isOn}).eq('id',window.ME_ID); } }catch(e){}
  setTimeout(updateSettingHints,50);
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
  if(!el) return; let now=el.checked?'1':'0';
  try{ localStorage.setItem(getMySettingKey('profileLock'),now); localStorage.setItem(getMySettingKey('private'),now); }catch(e){}
  updatePrivacyUI(); paintAllowBoxes(); updateSettingHints();
  try{ let supa=getSupaSafe(); if(supa&&window.ME_ID) await supa.from('profiles').update({is_private:now==='1',safety_profileLock:now==='1'}).eq('id',window.ME_ID); }catch(e){}
}
window.togglePrivateSwitch=togglePrivateSwitch;

// ===== ✅ ADD / SWITCH - Password Illa da - ID Mattum da =====
function pixoroSavedAccounts(){ try{ return JSON.parse(localStorage.getItem('pixoro_saved_accounts')||'[]'); }catch(e){ return []; } }
function pixoroSaveAccounts(list){ try{ localStorage.setItem('pixoro_saved_accounts',JSON.stringify(list||[])); }catch(e){} }
function pixoroCurrentAccount(){
  let u=window.MY_USERNAME||localStorage.getItem('pixoro_username')||'giri_office';
  let id=window.ME_ID||localStorage.getItem('pixoro_my_id')||u;
  let avatar=window.MY_PFP||localStorage.getItem('pixoro_avatar')||'';
  // ✅ Password / Key / Phone / Email - Inga Save Panna Koodadhu da
  return {id:id,username:u,display_name:localStorage.getItem('pixoro_display_name')||u,avatar_url:avatar};
}
async function pixoroSaveCurrentAccount(){
  let cur=pixoroCurrentAccount(); if(!cur.username) return;
  let list=pixoroSavedAccounts(); let i=list.findIndex(a=>a.id===cur.id||a.username===cur.username);
  if(i>=0){ list[i]={...list[i],...cur}; } else list.push(cur);
  pixoroSaveAccounts(list);
}
window.pixoroSaveCurrentAccount=pixoroSaveCurrentAccount;
function pixoroRenderAccounts(){
  let list=pixoroSavedAccounts(); let el=document.getElementById('pixoroAccountsList'); if(!el) return;
  let curUser=window.MY_USERNAME||localStorage.getItem('pixoro_username')||'';
  if(!list.length){ el.innerHTML='<div style="padding:12px;border:1px solid #333;border-radius:12px;color:#888;font-size:12px">Innum vera account illa - Add profile click pannu</div>'; return; }
  let cur=list.find(a=>a.username===curUser)||list[0];
  let others=list.filter(a=>a.username!==cur.username);
  let card=(a,isCur)=>{
    let letter=(a.username||'G').charAt(0).toUpperCase();
    return '<div onclick="pixoroSwitchAccountByUser(\''+a.username+'\')" style="display:flex;gap:10px;align-items:center;background:'+(isCur?'#B388FF':'#1a1a1a')+';border-radius:12px;padding:11px;margin-bottom:8px;cursor:pointer">'
    + '<div style="width:36px;height:36px;border-radius:50%;background:'+(isCur?'#FFD700':'#333')+';color:#000;display:grid;place-items:center;font-weight:900;overflow:hidden;flex-shrink:0">'+(a.avatar_url?'<img src="'+a.avatar_url+'" style="width:100%;height:100%;object-fit:cover">':letter)+'</div>'
    + '<div style="flex:1;min-width:0"><b style="display:block;font-size:13px;color:'+(isCur?'#000':'#fff')+';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(a.display_name||a.username)+'</b><span style="font-size:11px;color:'+(isCur?'#333':'#888')+'">@'+a.username+'</span></div>'
    + '<span style="color:'+(isCur?'#000':'#888')+';font-size:16px">›</span></div>';
  };
  el.innerHTML='<div style="font-size:11px;color:#888;margin:6px 0">Current Account</div>'+card(cur,true)+(others.length?'<div style="font-size:11px;color:#888;margin:10px 0 6px">Other</div>'+others.map(a=>card(a,false)).join(''):'');
}
window.pixoroRenderAccounts=pixoroRenderAccounts;
function pixoroSwitchAccountByUser(u){
  let list=pixoroSavedAccounts(); let idx=list.findIndex(a=>a.username===u); if(idx>=0) pixoroSwitchAccount(idx);
}
window.pixoroSwitchAccountByUser=pixoroSwitchAccountByUser;
async function pixoroSwitchAccount(idx){
  let list=pixoroSavedAccounts(); let a=list[idx]; if(!a) return;
  let curUser=window.MY_USERNAME||localStorage.getItem('pixoro_username')||'';
  if(a.username===curUser){ pixoroToast('Idhu dhaan current account'); return; }
  pixoroSaveCurrentAccount();
  try{
    localStorage.setItem('pixoro_username',a.username);
    localStorage.setItem('pixoro_my_id',a.id);
    if(a.avatar_url) localStorage.setItem('pixoro_avatar',a.avatar_url);
    window.MY_USERNAME=a.username; window.ME_ID=a.id;
  }catch(e){}
  pixoroToast(a.username+' ku switch aayiduchu');
  setTimeout(()=>{ location.reload(); },600);
}
window.pixoroSwitchAccount=pixoroSwitchAccount;
function pixoroRemoveAccount(idx){
  let list=pixoroSavedAccounts(); list.splice(idx,1); pixoroSaveAccounts(list); pixoroRenderAccounts(); pixoroToast('Account remove aachu - Delete aagala');
}
window.pixoroRemoveAccount=pixoroRemoveAccount;

document.addEventListener('DOMContentLoaded',function(){
  try{
    updatePrivacyUI(); loadAllSwitches();
    setTimeout(paintAllowBoxes,300); setTimeout(paintSegBoxes,300);
    // ✅ settings.html la ?add=1 na - Add Sheet ah Auto Open Pannu da
    if(location.search.includes('add=1')){ let s=document.getElementById('addSheet'); if(s) s.classList.add('show'); }
    setTimeout(()=>{ pixoroSaveCurrentAccount(); pixoroRenderAccounts(); },800);
  }catch(e){}
});
