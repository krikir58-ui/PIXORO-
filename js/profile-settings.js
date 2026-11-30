// profile-settings.js - Settings Mattum da
function openSubSheet(id){
  document.getElementById('setSheet').style.display='none';
  document.getElementById(id).style.display='flex';
}
function backToMain(){
  ['privacySheet','notifSheet','themeSheet','helpSheet'].forEach(x=>document.getElementById(x).style.display='none');
  document.getElementById('setSheet').style.display='flex';
}
function togglePrivate(){
  let now = localStorage.getItem('pixoro_private')==='1' ? '0' : '1';
  localStorage.setItem('pixoro_private', now);
  showToast(now==='1' ? 'Private Aayiduchu da' : 'Public Aayiduchu da');
}
