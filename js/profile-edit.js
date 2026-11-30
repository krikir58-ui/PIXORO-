// profile-edit.js - Edit Mattum da
function openEditSheet(){ document.getElementById('editSheet').style.display='flex'; }
function saveEdit(){
  let name = document.getElementById('editName').value;
  localStorage.setItem('pixoro_name', name);
  document.getElementById('displayName').innerText = name;
  document.getElementById('editSheet').style.display='none';
  showToast('Saved da');
}
function closeCrop(){ document.getElementById('cropOverlay').style.display='none'; }
function applyCrop(){ closeCrop(); showToast('Photo Saved da'); }
