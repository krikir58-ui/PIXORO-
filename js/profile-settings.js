// ===== PIXORO PROFILE-SETTINGS - v1146 - CLEAN + SAFE + GOLD ADD ACCOUNT + MASTER KEY da =====
function pixoroToast(m){ let t=document.getElementById('toast'); if(!t) return; t.innerText=m; t.style.display='block'; setTimeout(()=>t.style.display='none',2000); }
window.showToast = pixoroToast;

function getMySettingKey(key){
  try{
    let uid = window.ME_ID || localStorage.getItem('pixoro_my_id') || 'guest';
    return 'pixoro_' + uid + '_safety_' + key;
  }catch(e){ return 'pixoro_guest_safety_' + key; }
}
window.getMySettingKey = getMySettingKey;
function fixId(u){ u=String(u||'').replace('@','').trim(); if(u==='kirik_giri'||u==='kirikgiri'||u==='') return 'giri_office'; return u; }
window.fixId = fixId;
function getSupaSafe(){
  try{
    if(typeof window.__pixoroRealGetSupa==='function') return window.__pixoroRealGetSupa();
    if(typeof window.getSupa==='function') return window.getSupa();
    if(window.supabase) return window.supabase;
    return null;
  }catch(e){ return null; }
}

// ===== ✅ MASTER KEY - 1 Phone = 1 Master Key = Original da =====
function pixoroMakeKeyFromId(id){
  let s=String(id||'').replace(/[^a-zA-Z0-9]/g,'').toUpperCase();
  if(!s) s='GIRIOFFICE';
  while(s.length<8) s=s+s;
  return 'PIXORO-'+s.slice(0,4)+'-'+s.slice(4,8);
}
function pixoroGetMasterKey(){
  try{ let m=localStorage.getItem('pixoro_master_key'); if(m) return m; }catch(e){}
  try{ let j=JSON.parse(localStorage.getItem('pixoro_master')||'null'); if(j&&j.master_key) return j.master_key; }catch(e){}
  return null;
}
function pixoroGetAccountKey(){
  // ✅ Master irundha - Master Key dhaan Original da - Vera key kudukka koodadhu da
  let mk=pixoroGetMasterKey(); if(mk) return mk;
  let k=null; try{ k=localStorage.getItem('pixoro_account_key'); }catch(e){}
  if(k) return k;
  let uid=window.ME_ID||localStorage.getItem('pixoro_my_id')||'giri_office';
  k=pixoroMakeKeyFromId(uid);
  try{ localStorage.setItem('pixoro_account_key',k); }catch(e){}
  return k;
}
function pixoroShowAccountKey(){ let k=pixoroGetAccountKey(); let el=document.getElementById('pixoroAccountKey'); if(el) el.innerText=k; }
function pixoroCopyAccountKey(){ let k=pixoroGetAccountKey(); try{ navigator.clipboard.writeText(k); pixoroToast('Key Copy Aachu - Safe ah vechukko'); }catch(e){ prompt('Copy Pannu:',k); } }
window.pixoroGetAccountKey=pixoroGetAccountKey; window.pixoroShowAccountKey=pixoroShowAccountKey; window.pixoroCopyAccountKey=pixoroCopyAccountKey; window.pixoroGetMasterKey=pixoroGetMasterKey;

// ===== ✅ ADD / CREATE - add-account.html ku Pogum da - login.html Illa da =====
function pixoroAddAccount(){
  try{ if(typeof pixoroSaveCurrentAccount==='function') pixoroSaveCurrentAccount(); }catch(e){}
  location.href='add-account.html';
}
function pixoroCreateNewAccount(){
  try{ if(typeof pixoroSaveCurrentAccount==='function') pixoroSaveCurrentAccount(); }catch(e){}
  location.href='add-account.html';
}
window.pixoroAddAccount=pixoroAddAccount; window.pixoroCreateNewAccount=pixoroCreateNewAccount;

// ===== PASSWORD - Prompt Illa da =====
async function pixoroChangePassword(){
  let supa=getSupaSafe(); if(!supa){ pixoroToast('Supa kedaikala'); return; }
  let email=localStorage.getItem('pixoro_my_email')||prompt('Email podu:');
  if(!email) return;
  let r=await supa.auth.resetPasswordForEmail(email);
  if(r.error){ pixoroToast('OTP anuppa mudiyala'); return; }
  pixoroToast('Email ku OTP anuppitom - Check pannu');
}
window.pixoroChangePassword=pixoroChangePassword;
function pixoroTogglePass(id,el){ let inp=document.getElementById(id); if(!inp) return; if(inp.type==='password'){ inp.type='text'; if(el) el.innerText='🙈'; } else { inp.type='password'; if(el) el.innerText='👁️'; } }
window.pixoroTogglePass=pixoroTogglePass;

// ===== SETTINGS HELPERS da =====
function isSafetyOn(key,def){ try{ let v=localStorage.getItem(getMySettingKey(key)); if(v===null) return def===true; return v==='1'; }catch(e){ return def===true; } }
window.isSafetyOn=isSafetyOn; window.mySettingIsOn=isSafetyOn;
function getSegVal(key,def){ try{ let v=localStorage.getItem(getMySettingKey(key+'_seg'))||localStorage.getItem(getMySettingKey(key)); if(v==='1'||v==='0') return def||'all'; return v||def||'all'; }catch(e){ return def||'all'; } }
window.getSegVal=getSegVal;
async function getOtherUserSetting(userId,key){
  if(!userId||userId===window.ME_ID) return null;
  try{ let supa=getSupaSafe(); if(!supa) return null; let {data,error}=await supa.from('profiles').select('*').eq('id',userId).single(); if(error||!data) return null; if(data['safety_'+key+'_seg']!==undefined&&data['safety_'+key+'_seg']!==null) return data['safety_'+key+'_seg']; if(data['safety_'+key]!==undefined&&data['safety_'+key]!==null) return data['safety_'+key]===true; if(key==='profileLock'&&data.is_private!==undefined) return data.is_private===true; return null; }catch(e){ return null; }
}
window.getOtherUserSetting=getOtherUserSetting;

const ALL_SET_SHEETS=['setSheet','s1','s2','s3','s4','s5','s6','sBlocked','sHelp','sAccounts'];
function closeAllSheets(){ try{ ALL_SET_SHEETS.forEach(id=>{ let el=document.getElementById(id); if(el) el.style.display='none'; }); }catch(e){} }
window.closeAllSheets=closeAllSheets;
function openSubSheet(id){
  try{
    let m=document.getElementById('setSheet'); if(m) m.style.display='none';
    let el=document.getElementById(id); if(el) el.style.display='flex';
    if(id==='s2') updatePrivacyUI();
    if(id==='sAccounts'){ pixoroSaveCurrentAccount(); pixoroRenderAccounts(); }
    loadAllSwitches(); paintAllowBoxes(); paintSegBoxes(); syncSettingTop(); updateSettingHints(); autoFixSettingUI();
  }catch(e){}
}
window.openSubSheet=openSubSheet;
function backToMain(){
  try{
    ALL_SET_SHEETS.forEach(id=>{ if(id==='setSheet') return; let el=document.getElementById(id); if(el) el.style.display='none'; });
    let m=document.getElementById('setSheet'); if(m) m.style.display='flex';
    loadAllSwitches(); paintAllowBoxes(); paintSegBoxes(); syncSettingTop(); autoFixSettingUI();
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
function getSettingMeaning(key,isOn){
  let m={ profileLock:['Followers mattum','Ellaarum - Public'], twofa:['OTP varum - Safe','Password mattum'], hide_loc:['Location theriyadhu','Location theriyum'], approve_tag:['Tag mudiyum','Tag mudiyadhu'], allow_mention:['Mention mudiyum','Mention mudiyadhu'], allow_remix:['Remix mudiyum','Remix mudiyadhu'], allow_duet:['Duet mudiyum','Duet mudiyadhu'], read_receipt:['Seen theriyum','Seen theriyadhu'], typing:['Typing kaamikkum','Kaamikadhu'], online:['Online kaamikkum','Kaamikadhu'], filter_spam:['Spam thaniya','Spam serndhu varum'], secret_chat:['Encrypt','Normal'], hide_words:['Ketta words ***','Ketta words apdiye'], fakeLink:['Fake hide','Fake varum'], spam_detect:['Spam auto detect','Detect aagadhu'], login_alert:['Alert varum','Alert varadhu'], screenshot:['Screenshot mudiyadhu','Screenshot mudiyum'], dnd:['Notif varadhu - Silent','Notif varum'], notif:['Notif varum','Notif varadhu'], notif_like:['Like Notif varum','Varadhu'], notif_comment:['Comment Notif varum','Varadhu'], notif_follow:['Follow Notif varum','Varadhu'], notif_mention:['Mention Notif varum','Varadhu'], data_saver:['Data save','Fast load'], reduce_motion:['Animation kammi','Animation jaasthi'], limit:['Daily limit ON','Limit OFF'], story_reply:['Reply mudiyum','Reply mudiyadhu'], auto_logout:['30 min la Logout','Logout Illa'], msg_requests:['Msg varum','Msg varadhu'] };
  if(!m[key]) return isOn?'ON':'OFF';
  return isOn?'ON - '+m[key][0]:'OFF - '+m[key][1];
}
window.getSettingMeaning=getSettingMeaning;
function updateSettingHints(){
  try{
    document.querySelectorAll('input[data-skey]').forEach(inp=>{
      let k=inp.getAttribute('data-skey'); let row=inp.closest('.inRow')||inp.parentElement; if(!row) return;
      let small=row.querySelector('small'); if(!small) return;
      let hint=row.querySelector('.pixHint');
      if(!hint){ hint=document.createElement('span'); hint.className='pixHint'; hint.style.cssText='display:block;font-size:11px;color:#888;margin-top:3px;line-height:1.3'; small.parentElement.appendChild(hint); }
      hint.innerText=getSettingMeaning(k,!!inp.checked);
    });
  }catch(e){}
}
window.updateSettingHints=updateSettingHints;
function autoFixSettingUI(){
  try{
    let n=document.getElementById('setNameStyle'); if(n&&n.innerText.trim()==='kirik_giri') n.innerText='giri_office';
    let t=document.getElementById('topUsername'); if(t&&t.innerText.trim()==='kirik_giri') t.innerText='giri_office';
  }catch(e){}
}
window.autoFixSettingUI=autoFixSettingUI;
setInterval(autoFixSettingUI,800);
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
function setOnOff(btn,key,isOn){ if(key==='profileLock'){ togglePrivateSwitch({checked:isOn}); } else if(key==='theme_dark'){ setTheme(isOn?'dark':'white'); } else saveSafetyReal(key,isOn); setTimeout(paintAllowBoxes,50); }
window.setOnOff=setOnOff;
async function togglePrivateSwitch(el){
  if(!el) return; let now=el.checked?'1':'0';
  try{ localStorage.setItem(getMySettingKey('profileLock'),now); localStorage.setItem(getMySettingKey('private'),now); }catch(e){}
  updatePrivacyUI(); paintAllowBoxes(); updateSettingHints();
  try{ let supa=getSupaSafe(); if(supa&&window.ME_ID) await supa.from('profiles').update({is_private:now==='1',safety_profileLock:now==='1'}).eq('id',window.ME_ID); }catch(e){}
}
window.togglePrivateSwitch=togglePrivateSwitch;
async function togglePrivate(){ let sw=document.getElementById('privateToggle'); if(sw){ sw.checked=!sw.checked; togglePrivateSwitch(sw); return; } let now=localStorage.getItem(getMySettingKey('profileLock'))==='1'?'0':'1'; try{ localStorage.setItem(getMySettingKey('profileLock'),now); }catch(e){} updatePrivacyUI(); paintAllowBoxes(); }
window.togglePrivate=togglePrivate;
function toggleMiniSwitch(el,key){ if(!el||!key) return; saveSafetyReal(key,!!el.checked); }
window.toggleMiniSwitch=toggleMiniSwitch;
function applyPixoroTheme(name){
  try{ name=name||'dark'; document.body.setAttribute('data-theme',name); try{ localStorage.setItem(getMySettingKey('pixoro_theme'),name); }catch(e){} document.querySelectorAll('.themeRow').forEach(r=>{ r.classList.toggle('active',r.getAttribute('data-theme')===name); }); }catch(e){}
}
window.applyPixoroTheme=applyPixoroTheme;
function setTheme(mode){ applyPixoroTheme(mode); }
window.setTheme=setTheme;
function toggleThemeSwitch(el){ if(!el) return; try{ applyPixoroTheme(el.checked?'dark':'white'); }catch(e){} }
window.toggleThemeSwitch=toggleThemeSwitch;
function syncSettingTop(){
  try{
    let photo=window.MY_PFP||localStorage.getItem("pixoro_avatar")||"";
    let topId=document.getElementById("topUsername")?.innerText?.trim()||"";
    let raw=topId||window.MY_USERNAME||localStorage.getItem("pixoro_username")||"giri_office";
    let user=fixId(raw);
    let disp=fixId(window.MY_DISPLAY_NAME)||"";
    let domDisp=document.getElementById("displayName")?.innerText?.trim()||"";
    if(!disp&&domDisp&&domDisp!==user) disp=domDisp; if(!disp) disp=user;
    let bio=document.getElementById("bioText")?.innerText?.trim()||window.MY_BIO||""; if(bio==='Summa'||bio===user) bio="";
    let img=document.getElementById("setPfpImg"), letter=document.getElementById("setPfpLetter");
    if(img&&photo){ img.src=photo; img.style.display="block"; if(letter) letter.style.display="none"; }
    else if(letter){ letter.innerText="G"; letter.style.display="grid"; }
    let nameEl=document.getElementById("setNameStyle"); if(nameEl) nameEl.innerText=user;
    let dispEl=document.getElementById("setDisplayName"); if(dispEl) dispEl.innerText=disp;
    let bioEl=document.getElementById("setBioStyle"); if(bioEl) bioEl.innerText=bio;
    let topName=document.getElementById("topUsername"); if(topName&&user) topName.innerText=user;
    try{ localStorage.setItem("pixoro_username",user); localStorage.setItem("pixoro_user",user); window.MY_USERNAME=user; window.PIXORO_USERNAME=user; }catch(e){}
  }catch(e){}
}
window.syncSettingTop=syncSettingTop;
async function canMessageUserReal(targetId){
  try{
    if(!targetId||targetId===window.ME_ID) return {ok:false,msg:'Self msg mudiyadhu'};
    let mode=await getOtherUserSetting(targetId,'msg_others'); if(mode==='none') return {ok:false,msg:'Msg Not Allow'};
    if(mode==='followers'){ let supa=getSupaSafe(); if(!supa) return {ok:true,mode:'direct'}; let {data:follow}=await supa.from('follows').select('*').eq('follower_id',window.ME_ID).eq('following_id',targetId).maybeSingle(); if(!follow) return {ok:false,msg:'Followers mattum msg panna mudiyum'}; }
    return {ok:true,mode:'direct'};
  }catch(e){ return {ok:true,mode:'direct'}; }
}
window.canMessageUserReal=canMessageUserReal;
async function openDMReal(targetId){ let check=await canMessageUserReal(targetId); if(!check.ok) return; location.href='dm.html?user='+targetId; }
window.openDMReal=openDMReal;
async function canCommentReal(ownerId){
  try{ if(!ownerId||ownerId===window.ME_ID) return true; let mode=await getOtherUserSetting(ownerId,'comment_followers'); if(mode==='none') return false; if(mode==='followers'||mode===true){ let supa=getSupaSafe(); if(!supa) return true; let {data:f}=await supa.from('follows').select('*').eq('follower_id',window.ME_ID).eq('following_id',ownerId).maybeSingle(); if(!f) return false; } return true; }catch(e){ return true; }
}
window.canCommentReal=canCommentReal;
async function checkProfileAccessReal(ownerId){
  try{ if(!ownerId||ownerId===window.ME_ID) return true; let isPrivate=await getOtherUserSetting(ownerId,'profileLock'); if(isPrivate===true){ let supa=getSupaSafe(); if(!supa) return true; let {data:f}=await supa.from('follows').select('*').eq('follower_id',window.ME_ID).eq('following_id',ownerId).maybeSingle(); if(!f) return false; } return true; }catch(e){ return true; }
}
window.checkProfileAccessReal=checkProfileAccessReal;
function filterTextReal(text){
  try{ if(!text) return text; if(mySettingIsOn('hide_words',true)){ ['fuck','shit','bitch','porn'].forEach(w=>{ text=text.replace(new RegExp(w,'gi'),'***'); }); } if(mySettingIsOn('fakeLink',true)&&/https?:\/\/(?!pixoro|instagram|youtube|google)/i.test(text)) return '🔗 Fake link hide pannitom'; return text; }catch(e){ return text; }
}
window.filterTextReal=filterTextReal;

// ===== ✅ ADD / SWITCH - PHOTO MAARI - Purple Current + Grey Other da =====
function pixoroSavedAccounts(){ try{ return JSON.parse(localStorage.getItem('pixoro_saved_accounts')||'[]'); }catch(e){ return []; } }
function pixoroSaveAccounts(list){ try{ localStorage.setItem('pixoro_saved_accounts',JSON.stringify(list||[])); }catch(e){} let c=document.getElementById('pixoroAccountCount'); if(c) c.innerText=(list||[]).length+' Accounts • Switch'; }
function pixoroCurrentAccount(){
  let u=window.MY_USERNAME||localStorage.getItem('pixoro_username')||'giri_office';
  let id=window.ME_ID||localStorage.getItem('pixoro_my_id')||u;
  let email=localStorage.getItem('pixoro_my_email')||'';
  let phone=localStorage.getItem('pixoro_my_phone')||'';
  let avatar=window.MY_PFP||localStorage.getItem('pixoro_avatar')||'';
  let mk=pixoroGetMasterKey()||pixoroGetAccountKey();
  return {id:id,username:u,display_name:localStorage.getItem('pixoro_display_name')||u,avatar_url:avatar,email:email,phone:phone,account_key:mk,master_key:mk,is_master:true};
}
async function pixoroSaveCurrentAccount(){
  let cur=pixoroCurrentAccount(); if(!cur.username) return;
  let list=pixoroSavedAccounts(); let i=list.findIndex(a=>a.id===cur.id||a.username===cur.username);
  if(i>=0){ // Pazhaya account ku - Master key ah vechukko da - Maatha koodadhu da
    list[i]={...list[i],...cur,master_key:list[i].master_key||cur.master_key,account_key:list[i].master_key||cur.master_key};
  } else list.push(cur);
  pixoroSaveAccounts(list);
}
window.pixoroSaveCurrentAccount=pixoroSaveCurrentAccount;
function pixoroRenderAccounts(){
  let list=pixoroSavedAccounts(); let el=document.getElementById('pixoroAccountsList'); if(!el) return;
  let curUser=window.MY_USERNAME||localStorage.getItem('pixoro_username')||'';
  if(!list.length){ el.innerHTML='<div style="padding:12px;border:1px solid #333;border-radius:12px;color:#888;font-size:12px">Innum vera account illa - + Add Account click pannu</div>'; return; }
  let cur=list.find(a=>a.username===curUser)||list[0];
  let others=list.filter(a=>a.username!==cur.username);
  let card=(a,isCur)=>{
    let letter=(a.username||'G').charAt(0).toUpperCase();
    return '<div onclick="pixoroSwitchAccountByUser(\''+a.username+'\')" style="display:flex;gap:10px;align-items:center;background:'+(isCur?'#B388FF':'#1a1a1a')+';border-radius:12px;padding:11px;margin-bottom:8px;cursor:pointer">'
    + '<div style="width:36px;height:36px;border-radius:50%;background:'+(isCur?'#FFD700':'#333')+';color:#000;display:grid;place-items:center;font-weight:900;overflow:hidden;flex-shrink:0">'+(a.avatar_url?'<img src="'+a.avatar_url+'" style="width:100%;height:100%;object-fit:cover">':letter)+'</div>'
    + '<div style="flex:1;min-width:0"><b style="display:block;font-size:13px;color:'+(isCur?'#000':'#fff')+';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(a.display_name||a.username)+'</b><span style="font-size:11px;color:'+(isCur?'#333':'#888')+'">@'+a.username+(a.is_master?' • ★ Master':'')+'</span></div>'
    + '<span style="color:'+(isCur?'#000':'#888')+';font-size:16px">✎</span></div>';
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
  // ✅ Switch ku OTP Illa da - Master already verify aayiduchu da - Direct ah switch pannu da
  try{
    localStorage.setItem('pixoro_username',a.username); localStorage.setItem('pixoro_user',a.username);
    localStorage.setItem('pixoro_my_id',a.id); localStorage.setItem('pixoro_my_email',a.email||'');
    localStorage.setItem('pixoro_my_phone',a.phone||''); localStorage.setItem('pixoro_master_key',a.master_key||a.account_key||'');
    if(a.avatar_url) localStorage.setItem('pixoro_avatar',a.avatar_url);
    window.MY_USERNAME=a.username; window.PIXORO_USERNAME=a.username; window.ME_ID=a.id;
  }catch(e){}
  pixoroToast(a.username+' ku switch aayiduchu');
  setTimeout(()=>{ location.reload(); },600);
}
window.pixoroSwitchAccount=pixoroSwitchAccount;
function pixoroRemoveAccount(idx){
  let list=pixoroSavedAccounts(); let a=list[idx]; if(!a) return;
  list.splice(idx,1); pixoroSaveAccounts(list); pixoroRenderAccounts(); pixoroToast('Account remove aachu - Delete aagala');
}
window.pixoroRemoveAccount=pixoroRemoveAccount;
async function pixoroRefreshAccounts(){ pixoroRenderAccounts(); pixoroToast('Accounts refresh aachu'); }
window.pixoroRefreshAccounts=pixoroRefreshAccounts;

document.addEventListener('DOMContentLoaded',function(){ try{ let t=localStorage.getItem(getMySettingKey('pixoro_theme')); if(t) applyPixoroTheme(t); updatePrivacyUI(); loadAllSwitches(); setTimeout(paintAllowBoxes,300); setTimeout(paintSegBoxes,300); setTimeout(updateSettingHints,300); setTimeout(syncSettingTop,500); setTimeout(()=>{ pixoroSaveCurrentAccount(); pixoroRenderAccounts(); },800); }catch(e){} });
