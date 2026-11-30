// ===== PIXORO PROFILE-SETTINGS - v1124 - FINAL + 50 REAL SETTINGS + NO ALERT + @ REMOVE + REELS CLAPPER + THEME FULL APP + SETTING TOP REAL PHOTO + FULL PAGE da =====
// ===== openSettings / Logout - profile.js + profile.html la Irukku da - Inga Illa da =====
// ✅ ALERT / TOAST ELLAAM REMOVE da - Setting la Edhuvum Kuthadhu da
function _noAlert(){}
window.showToast = _noAlert;

function getMySettingKey(key){
  try{
    let uid = window.ME_ID || localStorage.getItem('pixoro_my_id') || localStorage.getItem('pixoro_user_id') || 'guest';
    return 'pixoro_' + uid + '_safety_' + key;
  }catch(e){ return 'pixoro_guest_safety_' + key; }
}
window.getMySettingKey = getMySettingKey;

function getSupaSafe(){
  try{
    if(typeof window.pixoroProfileGetSupa === 'function') return window.pixoroProfileGetSupa();
    if(typeof window.__pixoroRealGetSupa === 'function') return window.__pixoroRealGetSupa();
    if(typeof window.getSupa === 'function') return window.getSupa();
    if(window.supabase) return window.supabase;
    return null;
  }catch(e){ return null; }
}

function isSafetyOn(key, def){
  try{
    let v = localStorage.getItem(getMySettingKey(key));
    if(v===null) return def===true;
    return v==='1';
  }catch(e){ return def===true; }
}
window.isSafetyOn = isSafetyOn;
window.mySettingIsOn = isSafetyOn;

async function getOtherUserSetting(userId, key){
  if(!userId || userId===window.ME_ID) return null;
  try{
    let supa = getSupaSafe();
    if(!supa) return null;
    let { data, error } = await supa.from('profiles').select('*').eq('id', userId).single();
    if(error || !data) return null;
    if(data['safety_'+key]!==undefined && data['safety_'+key]!==null) return data['safety_'+key]===true;
    if(key==='profileLock' && data.is_private!==undefined) return data.is_private===true;
    return null;
  }catch(e){ return null; }
}
window.getOtherUserSetting = getOtherUserSetting;

// ✅ v1124 - 50 SETTINGS - Ella Sheets um Inga Irukkanum da - Illana Back Button Work Aagadhu da
const ALL_SET_SHEETS = ['setSheet','privacySheet','photoSheet','notifSheet','timeSheet','themeSheet','helpSheet','aboutSheet','accountSheet','msgSheet','tagSheet','commentSheet','shareSheet','hiddenSheet','limitSheet','fakeSheet','closeSheet','blockedSheet','favSheet','muteSheet','langSheet','permSheet','faceSheet','familySheet','likeSheet','savedSheet','s1','s2','s3','s4','s5','s6','sBlocked','sHelp'];
function closeAllSheets(){ try{ ALL_SET_SHEETS.forEach(id=>{ let el=document.getElementById(id); if(el) el.style.display='none'; }); }catch(e){} }
window.closeAllSheets = closeAllSheets;

function openSubSheet(id){
  try{
    let m=document.getElementById('setSheet'); if(m) m.style.display='none';
    let el=document.getElementById(id); if(el) el.style.display='flex';
    if(id==='privacySheet' || id==='s2') updatePrivacyUI();
    loadAllSwitches(); paintAllowBoxes(); paintSegBoxes(); syncSettingTop();
  }catch(e){}
}
window.openSubSheet = openSubSheet;

function backToMain(){
  try{
    ALL_SET_SHEETS.forEach(id=>{ if(id==='setSheet') return; let el=document.getElementById(id); if(el) el.style.display='none'; });
    let m=document.getElementById('setSheet'); if(m) m.style.display='flex';
    let pv=document.getElementById('privacyVal'); if(pv) pv.innerText = localStorage.getItem(getMySettingKey('profileLock'))==='1' ? 'Private ›' : 'Public ›';
    loadAllSwitches(); paintAllowBoxes(); paintSegBoxes(); syncSettingTop();
  }catch(e){}
}
window.backToMain = backToMain;

function filterSettings(q){
  try{
    q=(q||'').toLowerCase().trim();
    document.querySelectorAll('#setSheet .sItem, #setSheet .setRow').forEach(el=>{
      el.style.display = !q || el.innerText.toLowerCase().includes(q) ? 'flex' : 'none';
    });
    document.querySelectorAll('#setSheet .setHead, #setSheet .setSectionTitle').forEach(head=>{
      if(!q){ head.style.display=''; return; }
      let next = head.nextElementSibling, show = false;
      while(next && !next.classList.contains('setHead') && !next.classList.contains('setSectionTitle')){
        if(next.style.display!=='none'){ show = true; break; }
        next = next.nextElementSibling;
      }
      head.style.display = show ? '' : 'none';
    });
  }catch(e){}
}
window.filterSettings = filterSettings;

function updatePrivacyUI(){
  try{
    let isPrivate = localStorage.getItem(getMySettingKey('profileLock'))==='1' || localStorage.getItem(getMySettingKey('private'))==='1';
    if(localStorage.getItem('pixoro_private')==='1' && localStorage.getItem(getMySettingKey('profileLock'))===null){ localStorage.setItem(getMySettingKey('profileLock'),'1'); isPrivate=true; }
    let sw=document.getElementById('privateToggle'); if(sw) sw.checked=isPrivate;
    document.querySelectorAll('input[data-skey="profileLock"]').forEach(i=>{ i.checked = isPrivate; });
    let btn=document.getElementById('privateToggleBtn'); if(btn){ btn.innerText=isPrivate?'ON':'OFF'; btn.style.background=isPrivate?'#fff':'transparent'; btn.style.color=isPrivate?'#000':'#fff'; }
    let txt=document.getElementById('privacyStatusText'); if(txt) txt.innerText=isPrivate ? 'Ippo : Private da - Followers mattum paakkalaam da' : 'Ippo : Public da - Ellaarum paakkalaam da';
    let pv=document.getElementById('privacyVal'); if(pv) pv.innerText=isPrivate ? 'Private ›' : 'Public ›';
    let txt2=document.getElementById('privacyStatusText2'); if(txt2) txt2.innerText=isPrivate ? 'Private na Followers mattum paakkalaam da' : 'Public na Ellaarum paakkalaam da';
  }catch(e){}
}
window.updatePrivacyUI = updatePrivacyUI;

function loadAllSwitches(){
  try{
    document.querySelectorAll('input[data-skey]').forEach(inp=>{ let k=inp.getAttribute('data-skey'); let v=localStorage.getItem(getMySettingKey(k)); if(v!==null) inp.checked=(v==='1'); });
    updatePrivacyUI(); paintSegBoxes();
  }catch(e){}
}
window.loadAllSwitches = loadAllSwitches;

// ✅ v1124 - 50 SETTINGS REAL - SEG BUTTON - Everyone / Followers / No One da
function setSeg(btn, key, val){
  try{
    if(!btn || !key) return;
    let wrap = btn.parentElement;
    if(wrap) wrap.querySelectorAll('.segBtn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    try{ localStorage.setItem(getMySettingKey(key), val); }catch(e){}
    try{ localStorage.setItem(getMySettingKey(key+'_seg'), val); }catch(e){}
    // ✅ Real Save - Comment / Msg ku - ON/OFF aave Maathu da
    if(key==='comment_followers') saveSafetyReal('comment_followers', val!=='none');
    if(key==='msg_others') saveSafetyReal('msg_others', val!=='none');
    // ✅ ALERT ILLA da - Silent ah Save Aagum da
  }catch(e){}
}
window.setSeg = setSeg;

function paintSegBoxes(){
  try{
    // ✅ Reload Panna Kooda - Seg Button Active ah Irukkanum da
    document.querySelectorAll('.segBtn').forEach(b=>{
      let m = b.getAttribute('onclick') || '';
      let keyMatch = m.match(/setSeg\(this,'([^']+)'/);
      if(!keyMatch) return;
      let key = keyMatch[1];
      let saved = localStorage.getItem(getMySettingKey(key)) || localStorage.getItem(getMySettingKey(key+'_seg'));
      if(!saved) return;
      let valMatch = m.match(/,'([^']+)'\)/);
      let val = valMatch ? valMatch[1] : '';
      b.classList.toggle('active', val===saved);
    });
  }catch(e){}
}
window.paintSegBoxes = paintSegBoxes;

async function saveSafetyReal(key, isOn){
  try{ localStorage.setItem(getMySettingKey(key), isOn ? '1' : '0'); }catch(e){}
  if(key==='limit'){ let lv=document.getElementById('limitVal'); if(lv) lv.innerText = isOn ? 'On ›' : 'Off ›'; }
  try{ document.querySelectorAll('input[data-skey="'+key+'"]').forEach(i=>{ i.checked = !!isOn; }); }catch(e){}
  try{
    let supa = getSupaSafe();
    if(supa && window.ME_ID){
      await supa.from('profiles').update({ ['safety_'+key]: isOn }).eq('id', window.ME_ID);
    }
  }catch(e){}
}
window.saveSafetyReal = saveSafetyReal;
window.saveSafety = saveSafetyReal;

function paintAllowBoxes(){
  try{
    document.querySelectorAll('[data-allow]').forEach(box=>{
      let k = box.getAttribute('data-allow');
      let v = localStorage.getItem(getMySettingKey(k));
      let isOn = v===null ? true : v==='1';
      if(k==='msg_others' && v===null) isOn = false;
      if(k==='allow_download' && v===null) isOn = false;
      if(k==='allow_remix' && v===null) isOn = false;
      if(k==='approve_tag' && v===null) isOn = false;
      box.querySelectorAll('.allowBtn').forEach((b,i)=>{
        b.classList.remove('active-allow','active-deny');
        if(i===0 && isOn) b.classList.add('active-allow');
        if(i===1 && !isOn) b.classList.add('active-deny');
      });
    });
    document.querySelectorAll('[data-onoff]').forEach(box=>{
      let k = box.getAttribute('data-onoff');
      let v = localStorage.getItem(getMySettingKey(k));
      let isOn = v===null ? true : v==='1';
      if(k==='profileLock' && v===null) isOn = false;
      if(k==='limit' && v===null) isOn = false;
      box.querySelectorAll('.onOffBtn').forEach((b,i)=>{
        b.classList.remove('active-on','active-off');
        if(i===0 && isOn) b.classList.add('active-on');
        if(i===1 && !isOn) b.classList.add('active-off');
      });
    });
  }catch(e){}
}
window.paintAllowBoxes = paintAllowBoxes;
function setAllow(btn, key, isOn){ saveSafetyReal(key, isOn); setTimeout(paintAllowBoxes, 50); }
window.setAllow = setAllow;

function setOnOff(btn, key, isOn){
  if(key==='profileLock'){ togglePrivateSwitch({checked:isOn}); }
  else if(key==='theme_dark'){ setTheme(isOn ? 'dark' : 'white'); }
  else saveSafetyReal(key, isOn);
  setTimeout(paintAllowBoxes, 50);
}
window.setOnOff = setOnOff;

async function togglePrivateSwitch(el){
  if(!el) return;
  let now = el.checked ? '1' : '0';
  try{ localStorage.setItem(getMySettingKey('profileLock'), now); localStorage.setItem(getMySettingKey('private'), now); }catch(e){}
  updatePrivacyUI(); paintAllowBoxes();
  try{ let supa = getSupaSafe(); if(supa && window.ME_ID) await supa.from('profiles').update({ is_private: now==='1', safety_profileLock: now==='1' }).eq('id', window.ME_ID); }catch(e){}
}
window.togglePrivateSwitch = togglePrivateSwitch;
async function togglePrivate(){
  let sw=document.getElementById('privateToggle');
  if(sw){ sw.checked=!sw.checked; togglePrivateSwitch(sw); return; }
  let now=localStorage.getItem(getMySettingKey('profileLock'))==='1' ? '0' : '1';
  try{ localStorage.setItem(getMySettingKey('profileLock'), now); }catch(e){}
  updatePrivacyUI(); paintAllowBoxes();
}
window.togglePrivate = togglePrivate;

function toggleMiniSwitch(el, key){ if(!el||!key) return; saveSafetyReal(key, !!el.checked); }
window.toggleMiniSwitch = toggleMiniSwitch;
function toggleMini(btn){ if(!btn) return; let isOn=btn.innerText.trim()==='ON'; btn.innerText=isOn?'OFF':'ON'; }
window.toggleMini = toggleMini;

function applyPixoroTheme(name){
  try{
    name = name || 'dark';
    document.body.setAttribute('data-theme', name);
    try{ localStorage.setItem(getMySettingKey('pixoro_theme'), name); localStorage.setItem(getMySettingKey('theme_dark'), name==='dark'?'1':'0'); }catch(e){}
    document.querySelectorAll('.themeRow').forEach(r=>{ r.classList.toggle('active', r.getAttribute('data-theme')===name); });
    let tv=document.getElementById('themeVal'); if(tv) tv.innerText = name.charAt(0).toUpperCase()+name.slice(1)+' • Full App';
  }catch(e){}
}
window.applyPixoroTheme = applyPixoroTheme;
function setTheme(mode){ if(mode==='white') applyPixoroTheme('white'); else if(mode==='dark') applyPixoroTheme('dark'); else applyPixoroTheme(mode); }
window.setTheme = setTheme;
function toggleThemeSwitch(el){
  if(!el) return;
  try{ applyPixoroTheme(el.checked ? 'dark' : 'white'); }catch(e){}
}
window.toggleThemeSwitch = toggleThemeSwitch;
function setAppLimit(v){ try{ localStorage.setItem(getMySettingKey('appLimitTime'), String(v)); }catch(e){} }
window.setAppLimit = setAppLimit;

// ✅ v1124 - SETTING MELA REAL PHOTO + ID NAME SYNC - @ REMOVE da
function syncSettingTop(){
  try{
    let photo = window.MY_PFP || localStorage.getItem("pixoro_avatar") || localStorage.getItem("pixoro_pfp") || "";
    let pfpEl = document.getElementById("pfpImg");
    if(!photo && pfpEl && pfpEl.src) photo = pfpEl.src;
    let user = window.MY_USERNAME || window.PIXORO_USERNAME || localStorage.getItem("pixoro_username") || localStorage.getItem("pixoro_user") || "kirik_giri";
    user = String(user).replace('@','').trim();
    let disp = document.getElementById("displayName")?.innerText?.trim() || user;
    let bio = document.getElementById("bioText")?.innerText?.trim() || "Summa";
    let img = document.getElementById("setPfpImg"), letter = document.getElementById("setPfpLetter");
    if(img && photo){ img.src = photo; img.style.display="block"; if(letter) letter.style.display="none"; }
    else if(letter){ letter.innerText = (user||"P").charAt(0).toUpperCase(); letter.style.display="grid"; }
    let nameEl = document.getElementById("setNameStyle"); if(nameEl) nameEl.innerText = user;
    let dispEl = document.getElementById("setDisplayName"); if(dispEl) dispEl.innerText = disp;
    let bioEl = document.getElementById("setBioStyle"); if(bioEl) bioEl.innerText = bio;
    let topName = document.getElementById("topUsername"); if(topName && user) topName.innerText = user;
  }catch(e){}
}
window.syncSettingTop = syncSettingTop;

// ✅ v1124 - @ REMOVE + REELS 🎬 CLAPPER - Auto Fix da
function fixPixoroAtAndReels(){
  try{
    let t=document.getElementById('topUsername'); if(t && t.innerText && t.innerText.includes('@')) t.innerText=t.innerText.replace('@','').trim();
    let n=document.getElementById('setNameStyle'); if(n && n.innerText && n.innerText.includes('@')) n.innerText=n.innerText.replace('@','').trim();
    document.querySelectorAll('.gridReelIcon').forEach(function(el){
      if(el.getAttribute('data-fixed')) return; el.setAttribute('data-fixed','1');
      el.innerHTML='<svg viewBox="0 0 24 24"><path d="M20 6L9 6M20 6L21 4L4 8L3 10L20 6z"/><path d="M3 10V20H21V6"/><path d="M7 14l4 2-4 2V14z"/></svg>';
    });
  }catch(e){}
}
window.fixPixoroAtAndReels = fixPixoroAtAndReels;
setInterval(fixPixoroAtAndReels, 800);

async function canMessageUserReal(targetId){
  try{
    if(!targetId || targetId===window.ME_ID) return { ok:false, msg:'Unakku nee ye msg panna mudiyadhu da' };
    let others = await getOtherUserSetting(targetId, 'msg_others');
    let followers = await getOtherUserSetting(targetId, 'msg_followers');
    if(others===null && followers===null) return { ok:true, mode:'direct' };
    let supa = getSupaSafe();
    if(!supa) return { ok:true, mode:'direct' };
    let { data: follow } = await supa.from('follows').select('*').eq('follower_id', window.ME_ID).eq('following_id', targetId).maybeSingle();
    let isFollower = !!follow;
    if(others===false && !isFollower) return { ok:false, msg:'Avan msg others Not Allow panni irukkaan da' };
    if(followers===false) return { ok:false, msg:'Avan msg Not Allow panni irukkaan da' };
    let chatReq = await getOtherUserSetting(targetId, 'chatReq');
    if(chatReq===true) return { ok:true, mode:'request' };
    return { ok:true, mode:'direct' };
  }catch(e){ return { ok:true, mode:'direct' }; }
}
window.canMessageUserReal = canMessageUserReal;
async function openDMReal(targetId){
  let check = await canMessageUserReal(targetId);
  if(!check.ok){ return; }
  if(check.mode==='request'){
    try{ let supa=getSupaSafe(); if(supa) await supa.from('message_requests').insert({ from_id: window.ME_ID, to_id: targetId, status:'pending' }); }catch(e){}
    return;
  }
  location.href = 'dm.html?user='+targetId;
}
window.openDMReal = openDMReal;
async function canCommentReal(ownerId){
  try{
    if(!ownerId || ownerId===window.ME_ID) return true;
    let followersOnly = await getOtherUserSetting(ownerId, 'comment_followers');
    if(followersOnly===true){
      let supa = getSupaSafe();
      if(!supa) return true;
      let { data: f } = await supa.from('follows').select('*').eq('follower_id', window.ME_ID).eq('following_id', ownerId).maybeSingle();
      if(!f) return false;
    }
    return true;
  }catch(e){ return true; }
}
window.canCommentReal = canCommentReal;
async function checkProfileAccessReal(ownerId){
  try{
    if(!ownerId || ownerId===window.ME_ID) return true;
    let isPrivate = await getOtherUserSetting(ownerId, 'profileLock');
    if(isPrivate===true){
      let supa = getSupaSafe();
      if(!supa) return true;
      let { data: f } = await supa.from('follows').select('*').eq('follower_id', window.ME_ID).eq('following_id', ownerId).maybeSingle();
      if(!f) return false;
    }
    return true;
  }catch(e){ return true; }
}
window.checkProfileAccessReal = checkProfileAccessReal;
function filterTextReal(text){
  try{
    if(!text) return text;
    if(mySettingIsOn('hide_words', true)){ ['fuck','shit','bitch','porn'].forEach(w=>{ text=text.replace(new RegExp(w,'gi'),'***'); }); }
    if(mySettingIsOn('fakeLink', true) && /https?:\/\/(?!pixoro|instagram|youtube|google)/i.test(text)) return '🔗 Fake link hide pannitom da';
    return text;
  }catch(e){ return text; }
}
window.filterTextReal = filterTextReal;

document.addEventListener('DOMContentLoaded', function(){ try{ let t = localStorage.getItem(getMySettingKey('pixoro_theme')); if(t) applyPixoroTheme(t); else if(localStorage.getItem(getMySettingKey('theme_dark'))==='0'){ applyPixoroTheme('white'); } updatePrivacyUI(); loadAllSwitches(); setTimeout(paintAllowBoxes, 300); setTimeout(paintSegBoxes, 300); setTimeout(syncSettingTop, 500); setTimeout(fixPixoroAtAndReels, 500); }catch(e){} });
