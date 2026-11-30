// ===== PIXORO PROFILE-SETTINGS - v1107 - FULL SCREEN + SWITCH + STYLISH NAME da =====

// Settings ah Open Pannu da - Full Screen da
function openSettings(){
  let s = document.getElementById('setSheet');
  if(s) s.style.display='flex';
  // ✅ Name + Bio + PFP ah Set Pannu da - Style ah Kaamikka da
  let nameEl = document.getElementById('setUserName');
  if(nameEl) nameEl.innerText = window.VIEW_USER || window.ME_RAW || document.getElementById('topName')?.innerText || 'giri_office';
  let bioEl = document.getElementById('setUserBio');
  if(bioEl){
    let b = window.VIEW_PROFILE ? window.VIEW_PROFILE.bio : document.getElementById('bioText')?.innerText;
    bioEl.innerText = b || 'Pixoro User';
  }
  let pfp = document.getElementById('setPfpImg');
  if(pfp && window.MY_PFP) pfp.src = window.MY_PFP;
  else if(pfp && document.getElementById('pfpImg')?.src) pfp.src = document.getElementById('pfpImg').src;
  let letter = document.getElementById('setPfpLetter');
  if(letter) letter.innerText = (window.ME_RAW || 'P').charAt(0).toUpperCase();
  updatePrivacyUI();
  loadAllSwitches();
}
window.openSettings = openSettings;

function closeAllSheets(){
  ['setSheet','privacySheet','notifSheet','themeSheet','helpSheet','editSheet'].forEach(id=>{
    let el = document.getElementById(id);
    if(el) el.style.display='none';
  });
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
  ['privacySheet','notifSheet','themeSheet','helpSheet'].forEach(id=>{
    let el = document.getElementById(id);
    if(el) el.style.display='none';
  });
  let main = document.getElementById('setSheet');
  if(main) main.style.display='flex';
}
window.backToMain = backToMain;

// ✅ Privacy UI - SWITCH ku da - Button ku Illa da
function updatePrivacyUI(){
  let isPrivate = localStorage.getItem('pixoro_private')==='1';
  let sw = document.getElementById('privateToggle');
  if(sw) sw.checked = isPrivate;
  // Pazhaya Button Irundha - Adhayum Update Pannu da - Backup da
  let btn = document.getElementById('privateToggleBtn');
  if(btn){ btn.innerText = isPrivate ? 'ON' : 'OFF'; btn.style.background = isPrivate ? '#fff' : 'transparent'; btn.style.color = isPrivate ? '#000' : '#fff'; }
  let txt = document.getElementById('privacyStatusText');
  if(txt) txt.innerText = isPrivate ? 'Ippo : Private da' : 'Ippo : Public da';
}
window.updatePrivacyUI = updatePrivacyUI;

// ✅ Ella Switch ah Load Pannu da - Refresh Pannalum - ON / OFF Nyabagam Irukkanum da
function loadAllSwitches(){
  let keys = ['activity','tagging','mentions','likes','follows','comments','messages','reels','colour'];
  keys.forEach(k=>{
    let v = localStorage.getItem('pixoro_toggle_'+k);
    if(v===null) return; // First Time - Default ON da
    let inputs = document.querySelectorAll('input[onchange*="'+k+'"]');
    inputs.forEach(inp=>{ inp.checked = (v==='1'); });
  });
  let theme = localStorage.getItem('pixoro_theme') || 'black';
  let dark = document.getElementById('darkToggle');
  if(dark) dark.checked = (theme!=='white');
}
window.loadAllSwitches = loadAllSwitches;

// ✅ Private Switch - Idhu dha Main da
async function togglePrivateSwitch(el){
  let now = el.checked ? '1' : '0';
  localStorage.setItem('pixoro_private', now);
  updatePrivacyUI();
  showToast(now==='1' ? 'Private Aayiduchu da' : 'Public Aayiduchu da');
  try{
    let supa = (typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null;
    if(supa && window.ME_ID){
      await supa.from('profiles').update({ is_private: now==='1' }).eq('id', window.ME_ID);
    }
  }catch(e){}
}
window.togglePrivateSwitch = togglePrivateSwitch;

// Pazhaya Function - Backup da - Switch Illana - Idhu Work Aagum da
async function togglePrivate(){
  let sw = document.getElementById('privateToggle');
  if(sw){ sw.checked = !sw.checked; togglePrivateSwitch(sw); return; }
  let now = localStorage.getItem('pixoro_private')==='1' ? '0' : '1';
  localStorage.setItem('pixoro_private', now);
  updatePrivacyUI();
  showToast(now==='1' ? 'Private Aayiduchu da' : 'Public Aayiduchu da');
}
window.togglePrivate = togglePrivate;

// ✅ Ella Option Kulla - Switch da - Idhu dha da
function toggleMiniSwitch(el, key){
  if(!el || !key) return;
  localStorage.setItem('pixoro_toggle_'+key, el.checked ? '1' : '0');
  showToast(el.checked ? (key+' ON da') : (key+' OFF da'));
}
window.toggleMiniSwitch = toggleMiniSwitch;

// Pazhaya Button - Backup da
function toggleMini(btn){
  if(!btn) return;
  let isOn = btn.innerText.trim() === 'ON';
  btn.innerText = isOn ? 'OFF' : 'ON';
  let key = 'pixoro_notif_' + (btn.closest('.sItem')?.querySelector('span')?.innerText || 'all').toLowerCase();
  localStorage.setItem(key, isOn ? '0' : '1');
  showToast(isOn ? 'OFF Panniten da' : 'ON Panniten da');
}
window.toggleMini = toggleMini;

// ✅ Theme Switch da - Dark ON = Black, OFF = White da
function toggleThemeSwitch(el){
  if(!el) return;
  if(el.checked){
    document.body.style.background = '#000';
    document.body.style.color = '#fff';
    localStorage.setItem('pixoro_theme','black');
    showToast('Black Theme da');
  }else{
    document.body.style.background = '#fff';
    document.body.style.color = '#000';
    localStorage.setItem('pixoro_theme','white');
    showToast('White Theme da');
  }
}
window.toggleThemeSwitch = toggleThemeSwitch;

// Pazhaya Theme Function - Backup da
function setTheme(mode){
  localStorage.setItem('pixoro_theme', mode);
  let dark = document.getElementById('darkToggle');
  if(dark) dark.checked = (mode!=='white');
  toggleThemeSwitch({ checked: (mode!=='white') });
}
window.setTheme = setTheme;

// Page Open Aana - Theme + Switch ah Load Pannu da
document.addEventListener('DOMContentLoaded', function(){
  let theme = localStorage.getItem('pixoro_theme') || 'black';
  if(theme==='white'){
    document.body.style.background = '#fff';
    document.body.style.color = '#000';
  }
  updatePrivacyUI();
  loadAllSwitches();
});
