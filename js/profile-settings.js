// ===== PIXORO PROFILE-SETTINGS - v1106 - THANI FILE da =====

// Settings ah Open Pannu da - profile.js la Irundha - Inga Kondu Vandhuten da
function openSettings(){
  let s = document.getElementById('setSheet');
  if(s) s.style.display='flex';
  // Privacy Status ah Load Pannu da
  updatePrivacyUI();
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

// Privacy UI ah Update Pannu da
function updatePrivacyUI(){
  let isPrivate = localStorage.getItem('pixoro_private')==='1';
  let btn = document.getElementById('privateToggleBtn');
  let txt = document.getElementById('privacyStatusText');
  if(btn) btn.innerText = isPrivate ? 'ON' : 'OFF';
  if(txt) txt.innerText = isPrivate ? 'Ippo : Private da' : 'Ippo : Public da';
  if(btn) btn.style.background = isPrivate ? '#fff' : 'transparent';
  if(btn) btn.style.color = isPrivate ? '#000' : '#fff';
}
window.updatePrivacyUI = updatePrivacyUI;

// Private / Public - Server la Save Pannu da
async function togglePrivate(){
  let now = localStorage.getItem('pixoro_private')==='1' ? '0' : '1';
  localStorage.setItem('pixoro_private', now);
  updatePrivacyUI();
  showToast(now==='1' ? 'Private Aayiduchu da' : 'Public Aayiduchu da');
  // Supabase la Save Pannu da - Vera Phone la yum Theriyanum da
  try{
    let supa = (typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null;
    if(supa && window.ME_ID){
      await supa.from('profiles').update({ is_private: now==='1' }).eq('id', window.ME_ID);
    }
  }catch(e){}
}
window.togglePrivate = togglePrivate;

// Notif ON / OFF da
function toggleMini(btn){
  if(!btn) return;
  let isOn = btn.innerText.trim() === 'ON';
  btn.innerText = isOn ? 'OFF' : 'ON';
  let key = 'pixoro_notif_' + (btn.closest('.sItem')?.querySelector('span')?.innerText || 'all').toLowerCase();
  localStorage.setItem(key, isOn ? '0' : '1');
  showToast(isOn ? 'OFF Panniten da' : 'ON Panniten da');
}
window.toggleMini = toggleMini;

// Theme da - Black / White
function setTheme(mode){
  localStorage.setItem('pixoro_theme', mode);
  if(mode==='white'){
    document.body.style.background = '#fff';
    document.body.style.color = '#000';
    showToast('White Theme da');
  }else{
    document.body.style.background = '#000';
    document.body.style.color = '#fff';
    showToast('Black Theme da');
  }
  // Theme ah Load Panna - Page Refresh Panna Kooda Irukkanum da
}
window.setTheme = setTheme;

// Page Open Aana - Theme ah Load Pannu da
document.addEventListener('DOMContentLoaded', function(){
  let theme = localStorage.getItem('pixoro_theme') || 'black';
  if(theme==='white'){
    document.body.style.background = '#fff';
    document.body.style.color = '#000';
  }
  updatePrivacyUI();
});
