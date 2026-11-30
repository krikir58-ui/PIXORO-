// ===== PIXORO PROFILE-SETTINGS - v1108 - FULL CORRECT + PER-USER + FULL SCREEN da =====

// ===== 1. UN SETTING - UNAKKU MATTUM da - AVANGALUKKU POGADHU da =====
function getMySettingKey(key){
  let uid = window.ME_ID || localStorage.getItem('pixoro_my_id') || 'guest';
  return 'pixoro_' + uid + '_safety_' + key;
}
window.getMySettingKey = getMySettingKey;

function isSafetyOn(key, def){
  let v = localStorage.getItem(getMySettingKey(key));
  if(v===null) return def===true;
  return v==='1';
}
window.isSafetyOn = isSafetyOn;

// ===== 2. SETTINGS OPEN - FULL SCREEN da =====
function openSettings(){
  let s = document.getElementById('setSheet');
  if(s) s.style.display='flex';
  // ✅ CORRECTED ID da - setNameStyle / setBioStyle / setPfpMini da - Un CSS ku Match da
  let nameEl = document.getElementById('setNameStyle');
  if(nameEl) nameEl.innerText = window.VIEW_USER || window.ME_RAW || document.getElementById('topName')?.innerText || 'Pixoro User';
  let bioEl = document.getElementById('setBioStyle');
  if(bioEl){
    let b = window.VIEW_PROFILE ? window.VIEW_PROFILE.bio : document.getElementById('bioText')?.innerText;
    bioEl.innerText = b || 'Un Profile - Un Control da';
  }
  let pfpBox = document.getElementById('setPfpMini');
  if(pfpBox){
    let src = window.MY_PFP || document.getElementById('pfpImg')?.src || '';
    if(src && src.indexOf('http')===0 || src.indexOf('data:')===0){
      pfpBox.innerHTML = '<img src="'+src+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">';
    } else {
      pfpBox.innerText = (window.ME_RAW || 'P').charAt(0).toUpperCase();
    }
  }
  updatePrivacyUI();
  loadAllSwitches();
}
window.openSettings = openSettings;

// ===== 3. CORRECTED - ELLA SHEET AH MOODU da =====
const ALL_SET_SHEETS = ['setSheet','privacySheet','photoSheet','notifSheet','timeSheet','themeSheet','helpSheet','aboutSheet','editSheet','accountSheet','msgSheet','tagSheet','commentSheet','shareSheet','hiddenSheet','limitSheet','fakeSheet','closeSheet','blockedSheet','favSheet','muteSheet','langSheet','permSheet','faceSheet','familySheet','likeSheet','savedSheet'];

function closeAllSheets(){
  ALL_SET_SHEETS.forEach(id=>{ let el=document.getElementById(id); if(el) el.style.display='none'; });
}
window.closeAllSheets = closeAllSheets;

function openSubSheet(id){
  let main = document.getElementById('setSheet');
  if(main) main.style.display='none';
  let el = document.getElementById(id);
  if(el) el.style.display='flex';
  if(id==='privacySheet') updatePrivacyUI();
  loadAllSwitches();
}
window.openSubSheet = openSubSheet;

function backToMain(){
  // ✅ CORRECTED - Main Thavira - Ella Sub Sheet ah Moodu da
  ALL_SET_SHEETS.forEach(id=>{ if(id==='setSheet') return; let el=document.getElementById(id); if(el) el.style.display='none'; });
  let main = document.getElementById('setSheet');
  if(main) main.style.display='flex';
  let pv = document.getElementById('privacyVal');
  if(pv) pv.innerText = (localStorage.getItem(getMySettingKey('profileLock'))==='1' || localStorage.getItem(getMySettingKey('private'))==='1') ? 'Private ›' : 'Public ›';
}
window.backToMain = backToMain;

// ===== 4. SEARCH - Settings la Thedu da =====
function filterSettings(q){
  q = (q||'').toLowerCase();
  document.querySelectorAll('#setSheet .sItem').forEach(el=>{
    el.style.display = el.innerText.toLowerCase().includes(q) ? 'flex' : 'none';
  });
}
window.filterSettings = filterSettings;

// ===== 5. PRIVACY UI - Per-User da =====
function updatePrivacyUI(){
  let isPrivate = localStorage.getItem(getMySettingKey('profileLock'))==='1' || localStorage.getItem(getMySettingKey('private'))==='1';
  // Pazhaya Global Key Irundha - Per-User ku Maathu da - Oru Thadava Mattum da
  if(localStorage.getItem('pixoro_private')==='1' && localStorage.getItem(getMySettingKey('profileLock'))===null){
    localStorage.setItem(getMySettingKey('profileLock'), '1');
    isPrivate = true;
  }
  let sw = document.getElementById('privateToggle');
  if(sw) sw.checked = isPrivate;
  let btn = document.getElementById('privateToggleBtn');
  if(btn){ btn.innerText = isPrivate ? 'ON' : 'OFF'; btn.style.background = isPrivate ? '#fff' : 'transparent'; btn.style.color = isPrivate ? '#000' : '#fff'; }
  let txt = document.getElementById('privacyStatusText');
  if(txt) txt.innerText = isPrivate ? 'Ippo : Private da - Followers mattum paakkalaam da' : 'Ippo : Public da - Ellaarum paakkalaam da';
  let pv = document.getElementById('privacyVal');
  if(pv) pv.innerText = isPrivate ? 'Private ›' : 'Public ›';
}
window.updatePrivacyUI = updatePrivacyUI;

// ===== 6. ELLA SWITCH AH LOAD PANNU da - CORRECTED - data-key Method da =====
function loadAllSwitches(){
  // data-key Irukka Input ah Mattum Paaru da - onchange Theda Vendaam da
  document.querySelectorAll('input[data-skey]').forEach(inp=>{
    let k = inp.getAttribute('data-skey');
    let v = localStorage.getItem(getMySettingKey(k));
    if(v!==null) inp.checked = (v==='1');
  });
  // Pazhaya Toggle - Backup da - toggleMiniSwitch ku da
  ['activity','tagging','mentions','likes','follows','comments','messages','reels','colour'].forEach(k=>{
    let v = localStorage.getItem(getMySettingKey(k));
    if(v===null) return;
    document.querySelectorAll('input[data-skey="'+k+'"]').forEach(inp=>{ inp.checked = (v==='1'); });
  });
  let theme = localStorage.getItem(getMySettingKey('theme_dark'));
  let dark = document.getElementById('darkToggle');
  if(dark && theme!==null) dark.checked = (theme==='1');
  updatePrivacyUI();
}
window.loadAllSwitches = loadAllSwitches;

// ===== 7. SAVE - Unakku Mattum + Server la Un Row la Mattum da =====
async function saveSafetyReal(key, isOn){
  localStorage.setItem(getMySettingKey(key), isOn ? '1' : '0');
  // Limit Value ah Main la Update Pannu da
  if(key==='limit'){ let lv=document.getElementById('limitVal'); if(lv) lv.innerText = isOn ? 'On ›' : 'Off ›'; }
  try{
    let supa = (typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null;
    if(supa && window.ME_ID){
      await supa.from('profiles').update({ ['safety_'+key]: isOn }).eq('id', window.ME_ID);
    }
  }catch(e){}
  showToast(isOn ? '✅ Unakku mattum ON aachu da' : '✅ Unakku mattum OFF aachu da');
}
window.saveSafetyReal = saveSafetyReal;
window.saveSafety = saveSafetyReal;

// ===== 8. PRIVATE SWITCH - Main da - Per-User da =====
async function togglePrivateSwitch(el){
  if(!el) return;
  let now = el.checked ? '1' : '0';
  localStorage.setItem(getMySettingKey('profileLock'), now);
  localStorage.setItem(getMySettingKey('private'), now);
  updatePrivacyUI();
  showToast(now==='1' ? '🔒 Un Profile mattum Private aachu da' : '🌍 Un Profile mattum Public aachu da');
  try{
    let supa = (typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null;
    if(supa && window.ME_ID){
      await supa.from('profiles').update({ is_private: now==='1', safety_profileLock: now==='1' }).eq('id', window.ME_ID);
    }
  }catch(e){}
}
window.togglePrivateSwitch = togglePrivateSwitch;

async function togglePrivate(){
  let sw = document.getElementById('privateToggle');
  if(sw){ sw.checked = !sw.checked; togglePrivateSwitch(sw); return; }
  let now = localStorage.getItem(getMySettingKey('profileLock'))==='1' ? '0' : '1';
  localStorage.setItem(getMySettingKey('profileLock'), now);
  updatePrivacyUI();
  showToast(now==='1' ? 'Private Aayiduchu da' : 'Public Aayiduchu da');
}
window.togglePrivate = togglePrivate;

// ===== 9. MINI SWITCH - Per-User da =====
function toggleMiniSwitch(el, key){
  if(!el || !key) return;
  saveSafetyReal(key, el.checked);
}
window.toggleMiniSwitch = toggleMiniSwitch;

function toggleMini(btn){
  if(!btn) return;
  let isOn = btn.innerText.trim() === 'ON';
  btn.innerText = isOn ? 'OFF' : 'ON';
  let key = 'pixoro_notif_' + (btn.closest('.sItem')?.querySelector('span')?.innerText || 'all').toLowerCase();
  localStorage.setItem(getMySettingKey(key), isOn ? '0' : '1');
  showToast(isOn ? 'OFF Panniten da' : 'ON Panniten da');
}
window.toggleMini = toggleMini;

// ===== 10. THEME - Per-User da =====
function toggleThemeSwitch(el){
  if(!el) return;
  if(el.checked){
    document.body.style.background = '#000'; document.body.style.color = '#fff';
    localStorage.setItem(getMySettingKey('theme_dark'), '1');
    showToast('Black Theme da');
  }else{
    document.body.style.background = '#fff'; document.body.style.color = '#000';
    localStorage.setItem(getMySettingKey('theme_dark'), '0');
    showToast('White Theme da');
  }
}
window.toggleThemeSwitch = toggleThemeSwitch;

function setTheme(mode){
  localStorage.setItem(getMySettingKey('theme_dark'), mode!=='white' ? '1' : '0');
  let dark = document.getElementById('darkToggle');
  if(dark) dark.checked = (mode!=='white');
  toggleThemeSwitch({ checked: (mode!=='white') });
}
window.setTheme = setTheme;

// ===== 11. LOGOUT - Un Setting ah Screen la Irundhu Clear Pannu da =====
function doPixoroLogout(){
  localStorage.removeItem('pixoro_my_id');
  window.ME_ID = null;
  location.reload();
}
window.doPixoroLogout = doPixoroLogout;

// ===== 12. TIME LIMIT - Backup da =====
function setAppLimit(v){
  localStorage.setItem(getMySettingKey('appLimitTime'), String(v));
  showToast(v + ' min limit vechiten da');
}
window.setAppLimit = setAppLimit;

// ===== 13. PAGE OPEN AANA - Theme + Switch Load da =====
document.addEventListener('DOMContentLoaded', function(){
  let theme = localStorage.getItem(getMySettingKey('theme_dark'));
  if(theme==='0'){ document.body.style.background = '#fff'; document.body.style.color = '#000'; }
  updatePrivacyUI();
  loadAllSwitches();
});
