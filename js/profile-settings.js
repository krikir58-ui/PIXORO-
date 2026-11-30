// ===== PIXORO PROFILE-SETTINGS - v1113 - FINAL + PER-USER + ALLOW/NOT ALLOW + SERVER + REAL da =====
// ===== FIXED - Supa + OpenSettings 404 Guard + No Loop + Theme da =====

function getMySettingKey(key){
  try{
    let uid = window.ME_ID || localStorage.getItem('pixoro_my_id') || localStorage.getItem('pixoro_user_id') || 'guest';
    return 'pixoro_' + uid + '_safety_' + key;
  }catch(e){ return 'pixoro_guest_safety_' + key; }
}
window.getMySettingKey = getMySettingKey;

// ✅ FIX 1 - Supa Function Define Panniten da
function pixoroProfileGetSupa(){
  try{
    if(typeof window.getSupa === 'function') return window.getSupa();
    if(typeof window.__pixoroRealGetSupa === 'function') return window.__pixoroRealGetSupa();
    if(window.supabase) return window.supabase;
    return null;
  }catch(e){ return null; }
}
window.pixoroProfileGetSupa = pixoroProfileGetSupa;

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
    let supa = (typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null;
    if(!supa) return null;
    let { data, error } = await supa.from('profiles').select('*').eq('id', userId).single();
    if(error || !data) return null;
    if(data['safety_'+key]!==undefined && data['safety_'+key]!==null) return data['safety_'+key]===true;
    if(key==='profileLock' && data.is_private!==undefined) return data.is_private===true;
    return null;
  }catch(e){ return null; }
}
window.getOtherUserSetting = getOtherUserSetting;

// ✅ FIX 2 - openSettings - 404 Guard + No Infinite Loop da
function openSettings(){
  try{
    let s = document.getElementById('setSheet');
    if(!s){
      if(window.__settingsLoading) return;
      window.__settingsLoading = true;
      fetch('settings.html?v=1113').then(function(r){
        if(!r.ok) throw new Error('settings.html 404 da - File Illa da');
        return r.text();
      }).then(function(html){
        if(!html || html.indexOf('setSheet') === -1) throw new Error('settings.html la setSheet Illa da');
        let h = document.getElementById('settingsHolder');
        if(h) h.innerHTML = html;
        window.__settingsLoading = false;
        setTimeout(openSettings, 100);
      }).catch(function(e){
        window.__settingsLoading = false;
        try{ showToast('Setting file illa da - settings.html upload pannu da'); }catch(err){}
        alert('Setting file illa da: ' + e.message + '\n\nGitHub la settings.html file profile.html kooda irukka nu paaru da');
      });
      return;
    }
    s.style.display='flex';
    let nameEl = document.getElementById('setNameStyle');
    if(nameEl) nameEl.innerText = window.VIEW_USER || window.ME_RAW || document.getElementById('topName')?.innerText || 'Pixoro User';
    let bioEl = document.getElementById('setBioStyle');
    if(bioEl){ let b = window.VIEW_PROFILE ? window.VIEW_PROFILE.bio : document.getElementById('bioText')?.innerText; bioEl.innerText = b || 'Un Profile - Un Control da'; }
    let pfpBox = document.getElementById('setPfpMini');
    if(pfpBox){
      let src = window.MY_PFP || '';
      if(src && (src.indexOf('http')===0 || src.indexOf('data:')===0)){
        pfpBox.innerHTML = '<img src="'+src+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">';
      } else { pfpBox.innerText = (window.ME_RAW || 'P').charAt(0).toUpperCase(); }
    }
    updatePrivacyUI(); loadAllSwitches(); paintAllowBoxes();
  }catch(e){}
}
window.openSettings = openSettings;

const ALL_SET_SHEETS = ['setSheet','privacySheet','photoSheet','notifSheet','timeSheet','themeSheet','helpSheet','aboutSheet','editSheet','accountSheet','msgSheet','tagSheet','commentSheet','shareSheet','hiddenSheet','limitSheet','fakeSheet','closeSheet','blockedSheet','favSheet','muteSheet','langSheet','permSheet','faceSheet','familySheet','likeSheet','savedSheet'];
function closeAllSheets(){ try{ ALL_SET_SHEETS.forEach(id=>{ let el=document.getElementById(id); if(el) el.style.display='none'; }); }catch(e){} }
window.closeAllSheets = closeAllSheets;
function openSubSheet(id){ try{ let m=document.getElementById('setSheet'); if(m) m.style.display='none'; let el=document.getElementById(id); if(el) el.style.display='flex'; if(id==='privacySheet') updatePrivacyUI(); loadAllSwitches(); paintAllowBoxes(); }catch(e){} }
window.openSubSheet = openSubSheet;
function backToMain(){ try{ ALL_SET_SHEETS.forEach(id=>{ if(id==='setSheet') return; let el=document.getElementById(id); if(el) el.style.display='none'; }); let m=document.getElementById('setSheet'); if(m) m.style.display='flex'; let pv=document.getElementById('privacyVal'); if(pv) pv.innerText = localStorage.getItem(getMySettingKey('profileLock'))==='1' ? 'Private ›' : 'Public ›'; }catch(e){} }
window.backToMain = backToMain;
function filterSettings(q){ try{ q=(q||'').toLowerCase(); document.querySelectorAll('#setSheet .sItem').forEach(el=>{ el.style.display = el.innerText.toLowerCase().includes(q) ? 'flex' : 'none'; }); }catch(e){} }
window.filterSettings = filterSettings;

function updatePrivacyUI(){
  try{
    let isPrivate = localStorage.getItem(getMySettingKey('profileLock'))==='1' || localStorage.getItem(getMySettingKey('private'))==='1';
    if(localStorage.getItem('pixoro_private')==='1' && localStorage.getItem(getMySettingKey('profileLock'))===null){ localStorage.setItem(getMySettingKey('profileLock'),'1'); isPrivate=true; }
    let sw=document.getElementById('privateToggle'); if(sw) sw.checked=isPrivate;
    let btn=document.getElementById('privateToggleBtn'); if(btn){ btn.innerText=isPrivate?'ON':'OFF'; btn.style.background=isPrivate?'#fff':'transparent'; btn.style.color=isPrivate?'#000':'#fff'; }
    let txt=document.getElementById('privacyStatusText'); if(txt) txt.innerText=isPrivate ? 'Ippo : Private da - Followers mattum paakkalaam da' : 'Ippo : Public da - Ellaarum paakkalaam da';
    let pv=document.getElementById('privacyVal'); if(pv) pv.innerText=isPrivate ? 'Private ›' : 'Public ›';
  }catch(e){}
}
window.updatePrivacyUI = updatePrivacyUI;

function loadAllSwitches(){
  try{
    document.querySelectorAll('input[data-skey]').forEach(inp=>{ let k=inp.getAttribute('data-skey'); let v=localStorage.getItem(getMySettingKey(k)); if(v!==null) inp.checked=(v==='1'); });
    updatePrivacyUI();
  }catch(e){}
}
window.loadAllSwitches = loadAllSwitches;

async function saveSafetyReal(key, isOn){
  try{ localStorage.setItem(getMySettingKey(key), isOn ? '1' : '0'); }catch(e){}
  if(key==='limit'){ let lv=document.getElementById('limitVal'); if(lv) lv.innerText = isOn ? 'On ›' : 'Off ›'; }
  try{
    let supa = (typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null;
    if(supa && window.ME_ID){
      let r = await supa.from('profiles').update({ ['safety_'+key]: isOn }).eq('id', window.ME_ID);
      if(r && r.error) console.log('Server skip da - Phone la save aachu da');
    }
  }catch(e){ console.log('Net illa da - Phone la mattum save aachu da'); }
  try{ showToast(isOn ? '✅ Unakku mattum ON aachu da' : '✅ Unakku mattum OFF aachu da'); }catch(e){}
}
window.saveSafetyReal = saveSafetyReal;
window.saveSafety = saveSafetyReal;

// ===== ✅ PUDHU - v1113 - ALLOW / NOT ALLOW + ON / OFF PILL - REAL da =====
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

// ✅ FIX 3 - Theme Fix da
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
  try{ showToast(now==='1' ? '🔒 Un Profile mattum Private aachu da' : '🌍 Un Profile mattum Public aachu da'); }catch(e){}
  try{ let supa = (typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null; if(supa && window.ME_ID) await supa.from('profiles').update({ is_private: now==='1', safety_profileLock: now==='1' }).eq('id', window.ME_ID); }catch(e){}
}
window.togglePrivateSwitch = togglePrivateSwitch;
async function togglePrivate(){
  let sw=document.getElementById('privateToggle');
  if(sw){ sw.checked=!sw.checked; togglePrivateSwitch(sw); return; }
  let now=localStorage.getItem(getMySettingKey('profileLock'))==='1' ? '0' : '1';
  try{ localStorage.setItem(getMySettingKey('profileLock'), now); }catch(e){}
  updatePrivacyUI(); paintAllowBoxes();
  try{ showToast(now==='1' ? 'Private Aayiduchu da' : 'Public Aayiduchu da'); }catch(e){}
}
window.togglePrivate = togglePrivate;

function toggleMiniSwitch(el, key){ if(!el||!key) return; saveSafetyReal(key, !!el.checked); }
window.toggleMiniSwitch = toggleMiniSwitch;
function toggleMini(btn){ if(!btn) return; let isOn=btn.innerText.trim()==='ON'; btn.innerText=isOn?'OFF':'ON'; }
window.toggleMini = toggleMini;

function toggleThemeSwitch(el){
  if(!el) return;
  try{
    if(el.checked){ document.body.style.background='#000'; document.body.style.color='#fff'; localStorage.setItem(getMySettingKey('theme_dark'),'1'); }
    else{ document.body.style.background='#fff'; document.body.style.color='#000'; localStorage.setItem(getMySettingKey('theme_dark'),'0'); }
    showToast(el.checked?'Black Theme da':'White Theme da');
  }catch(e){}
}
window.toggleThemeSwitch = toggleThemeSwitch;
function setTheme(mode){ try{ localStorage.setItem(getMySettingKey('theme_dark'), mode!=='white'?'1':'0'); let dark=document.getElementById('darkToggle'); if(dark) dark.checked=(mode!=='white'); toggleThemeSwitch({checked:(mode!=='white')}); }catch(e){} }
window.setTheme = setTheme;
function doPixoroLogout(){ try{ localStorage.removeItem('pixoro_my_id'); }catch(e){} window.ME_ID=null; location.reload(); }
window.doPixoroLogout = doPixoroLogout;
function setAppLimit(v){ try{ localStorage.setItem(getMySettingKey('appLimitTime'), String(v)); showToast(v+' min limit vechiten da'); }catch(e){} }
window.setAppLimit = setAppLimit;

// ✅ FIX 4 - Supa Null Check da - Crash Aagadhu da
async function canMessageUserReal(targetId){
  try{
    if(!targetId || targetId===window.ME_ID) return { ok:false, msg:'Unakku nee ye msg panna mudiyadhu da' };
    let others = await getOtherUserSetting(targetId, 'msg_others');
    let followers = await getOtherUserSetting(targetId, 'msg_followers');
    if(others===null && followers===null) return { ok:true, mode:'direct' };
    let supa = (typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null;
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
  if(!check.ok){ try{ showToast(check.msg); }catch(e){} return; }
  if(check.mode==='request'){
    try{ let supa=(typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null; if(supa) await supa.from('message_requests').insert({ from_id: window.ME_ID, to_id: targetId, status:'pending' }); }catch(e){}
    try{ showToast('Request anuppitom da - Avanga OK sonna mattum chat varum da'); }catch(e){}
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
      let supa=(typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null;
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
      let supa=(typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null;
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

document.addEventListener('DOMContentLoaded', function(){ try{ if(localStorage.getItem(getMySettingKey('theme_dark'))==='0'){ document.body.style.background='#fff'; document.body.style.color='#000'; } updatePrivacyUI(); loadAllSwitches(); setTimeout(paintAllowBoxes, 300); }catch(e){} });
