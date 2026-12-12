// ===== PIXORO PROFILE-EDIT - v1240 - BIO EMPTY + NO FORCE + SERVER SYNC + AVATAR FIX + BOY/GIRL AVATAR + FLIP da =====
// ✅ v1240 FIX - Adha Peyar Illa da - Pixoro Peyar Mattum Dhaan da
// ✅ v1240 FIX - Avatar Click Fix da - & URL Bug Kill da - data-idx la Vachachu da
// ✅ v1240 FIX - Pixoro Mari da - Edit picture or avatar - Boy / Girl Avatar Picker da
// ✅ v1240 FIX - Boy Click Panna - 8 Boy Avatar da - Girl Click Panna - 8 Girl Avatar da
// ✅ v1240 FIX - Avatar Select Panna - Preview la Kaatum da - Save Panna Dhaan Profile la Varum da
// ✅ v1240 FIX - Avatar Flip da - Front Avatar / Back Animation da - Thirupuna Suthum da
// ✅ v1234 FIX - 1st Photo Mari da - Edit Open Panna - Ippo Irukka Avatar Dhaan Kaatum da
// ✅ v1234 FIX - Crop Fix da - Nee Move / Zoom Panna Adhu Dhaan Save Aagum da
// ✅ v1131 - BIO EMPTY + NO FORCE + SERVER SYNC da - Apdiye da
let pixoroSelectedPfpFile=null, pixoroCropFile=null;
let cropX=0, cropY=0, cropScale=1, cropDragging=false;
let cropStartX=0, cropStartY=0, cropOrigX=0, cropOrigY=0;
let cropImgEl=null;
let pixoroSelectedAvatarUrl=null;
let pixoroCurrentAvatarTab='boy';

function openEditSheet(){
  if(!window.VIEW_PROFILE || String(window.VIEW_PROFILE.id)!==String(window.ME_ID)) return;
  // ✅ v1131 - EDIT - Real Bio Dhaan da - Empty na Empty da - Naan Edhuvum Vaikka Maaten da
  document.getElementById('editName').value = window.VIEW_PROFILE.name || window.VIEW_PROFILE.full_name || window.VIEW_PROFILE.display_name || '';
  document.getElementById('editUsername').value = window.VIEW_USER || '';
  document.getElementById('editBio').value = window.VIEW_PROFILE.bio || '';
  document.getElementById('editLink').value = window.VIEW_PROFILE.link || window.VIEW_PROFILE.website || '';
  // ✅ v1234 - Avatar Preview da - Ippo Irukka Avatar Dhaan Kaatum da - 1st Photo Mari da
  var _curPfp = window.VIEW_PROFILE.avatar_url || window.VIEW_PROFILE.profile_pic || window.VIEW_PROFILE.photo_url || window.MY_PFP || window.ME_PFP || '';
  var _ep = document.getElementById('editPfpPreview');
  if(_ep){
    if(_curPfp){ _ep.src = _curPfp; _ep.style.display = 'block'; }
    else { _ep.src = ''; _ep.style.display = 'none'; }
  }
  // ✅ v1234 - Pazhaya File Clear da - Illana Pazhaya Photo Save Aayidum da
  pixoroSelectedPfpFile = null; pixoroCropFile = null; pixoroSelectedAvatarUrl = null;
  var _pi = document.getElementById('pfpInput'); if(_pi) _pi.value = '';
  document.getElementById('editSheet').style.display='flex';
}
window.openEditSheet = openEditSheet;

async function saveEdit(){
  let supa = (typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null;
  if(!supa) return alert('Supabase connect aagala da');
  let {data:{user}} = await supa.auth.getUser();
  if(!user) return alert('Login pannala da');
  let n = document.getElementById('editName').value.trim();
  let u = (typeof cleanUser==='function') ? cleanUser(document.getElementById('editUsername').value.trim()) : document.getElementById('editUsername').value.trim();
  // ✅ v1131 - BIO - Nee Type Panna Dhaan da - .trim() Pannaadha da - Empty na Empty ah Save Aagum da - Force Illa da
  let b = document.getElementById('editBio').value;
  let l = document.getElementById('editLink').value.trim();
  if(!u) return showToast('Username podu da');
  let photoUrl=null;
  // ✅ v1240 - Avatar Select Pannirundha - Upload Vendaam da - Avatar URL Dhaan Save Aagum da
  if(pixoroSelectedAvatarUrl){ photoUrl = pixoroSelectedAvatarUrl; }
  else if(pixoroSelectedPfpFile){
    let fileName = user.id+'/'+Date.now()+'_profile.jpg';
    let {error:upErr} = await supa.storage.from('avatars').upload(fileName, pixoroSelectedPfpFile, {upsert:true, contentType:'image/jpeg'});
    if(upErr) return alert('Upload fail da: '+upErr.message);
    let {data} = supa.storage.from('avatars').getPublicUrl(fileName);
    photoUrl = data.publicUrl;
  }
  // ✅ v1131 - 1 Update la Ellaam da - 2 Update na - Bio Miss Aagum da - Adhan Video la Vera Bio Vandhuchu da
  let base={username:u, bio:b, name:n, full_name:n, display_name:n, link:l, website:l};
  if(photoUrl){ base.avatar_url=photoUrl; base.profile_pic=photoUrl; base.photo_url=photoUrl; }
  let {error:e1} = await supa.from('profiles').update(base).eq('id', user.id);
  if(e1) return showToast('Save Aagala da: '+e1.message);
  if(photoUrl){ window.MY_PFP=photoUrl; window.ME_PFP=photoUrl; if(window.VIEW_PROFILE) window.VIEW_PROFILE.avatar_url=photoUrl; }
  if(u!==window.ME_RAW){
    supa.from('posts').update({username:u}).eq('username', window.ME_RAW).then(()=>{});
    supa.from('stories').update({username:u}).eq('username', window.ME_RAW).then(()=>{});
  }
  // ✅ v1131 - Save Panna Odane - Local la Update Pannu da - Aprom Dhaan Redirect da
  if(window.VIEW_PROFILE){ window.VIEW_PROFILE.bio=b; window.VIEW_PROFILE.name=n; window.VIEW_PROFILE.full_name=n; window.VIEW_PROFILE.display_name=n; window.VIEW_PROFILE.username=u; window.VIEW_PROFILE.link=l; window.VIEW_PROFILE.website=l; }
  let _bioEl=document.getElementById('bioText'); if(_bioEl) _bioEl.innerText=b;
  let _dnEl=document.getElementById('displayName'); if(_dnEl) _dnEl.innerText=n;
  let _linkEl=document.getElementById('linkText'); if(_linkEl) _linkEl.innerText=l;
  // ✅ v1234 - Profile PFP Udaney Maathidu da - Reload Panna Kooda Correct ah Varum da
  if(photoUrl){
    let _pfpEl=document.getElementById('pfpImg'); if(_pfpEl){ _pfpEl.src=photoUrl; _pfpEl.style.display='block'; }
    try{ localStorage.setItem('pixoro_avatar_'+user.id, photoUrl); }catch(e){}
    // ✅ v1240 - Flip ku - Front Avatar Set Pannu da
    if(typeof window.pixoroSetAvatarFlipImages==='function') window.pixoroSetAvatarFlipImages(photoUrl, photoUrl);
  }
  try{ localStorage.removeItem('pixoro_bio'); }catch(e){}
  showToast('Server la save aayiduchu da ✅');
  pixoroSelectedPfpFile=null; pixoroCropFile=null; pixoroSelectedAvatarUrl=null;
  document.getElementById('editSheet').style.display='none';
  // ✅ v1240 - Redirect Fix da - ?user=username + v=1240 da
  setTimeout(()=>{ location.href='profile.html?user='+encodeURIComponent(u)+'&v=1240'; },600);
}
window.saveEdit = saveEdit;

function updateCropTransform(){ if(!cropImgEl) return; cropImgEl.style.transform=`translate(-50%,-50%) translate(${cropX}px,${cropY}px) scale(${cropScale})`; }
function openCrop(src){
  cropX=0; cropY=0; cropScale=1;
  let zr=document.getElementById('zoomRange'); if(zr) zr.value=1;
  cropImgEl=document.getElementById('cropImg');
  if(cropImgEl){ cropImgEl.src=src; cropImgEl.onload=()=>{ let w=cropImgEl.naturalWidth,h=cropImgEl.naturalHeight; if(w>h){ cropImgEl.style.width='auto'; cropImgEl.style.height='280px'; }else{ cropImgEl.style.width='280px'; cropImgEl.style.height='auto'; } updateCropTransform(); }; }
  document.getElementById('cropOverlay').style.display='flex';
  document.getElementById('editSheet').style.display='none';
}
function closeCrop(){ document.getElementById('cropOverlay').style.display='none'; document.getElementById('editSheet').style.display='flex'; }
window.closeCrop=closeCrop;
function resetCrop(){ cropX=0; cropY=0; cropScale=1; let z=document.getElementById('zoomRange'); if(z) z.value=1; updateCropTransform(); }
window.resetCrop=resetCrop;
function applyCrop(){
  let cropImg=document.getElementById('cropImg');
  if(!cropImg || !pixoroCropFile){ let ov=document.getElementById('cropOverlay'); if(ov) ov.style.display='none'; document.getElementById('editSheet').style.display='flex'; return; }
  // ✅ v1234 - Crop Fix da - Nee Move / Zoom Panna Adhu Dhaan Save Aagum da
  let canvas=document.createElement('canvas'); let size=400; canvas.width=size; canvas.height=size;
  let ctx=canvas.getContext('2d');
  let iw=cropImg.naturalWidth, ih=cropImg.naturalHeight;
  // ✅ Display Size ku Natural Size Ratio da
  let dispW = cropImg.clientWidth || 280, dispH = cropImg.clientHeight || 280;
  let scaleX = iw / dispW, scaleY = ih / dispH;
  // ✅ Center Square + Nee Move Panna Offset da
  let s = Math.min(iw, ih);
  let cx = iw/2 - (cropX * scaleX / cropScale);
  let cy = ih/2 - (cropY * scaleY / cropScale);
  let cropSize = s / cropScale;
  let sx = cx - cropSize/2, sy = cy - cropSize/2;
  sx = Math.max(0, Math.min(iw - cropSize, sx)); sy = Math.max(0, Math.min(ih - cropSize, sy));
  ctx.drawImage(cropImg, sx, sy, cropSize, cropSize, 0, 0, size, size);
  canvas.toBlob((blob)=>{ if(blob){ pixoroSelectedPfpFile=new File([blob],'profile.jpg',{type:'image/jpeg'}); pixoroSelectedAvatarUrl=null; let ep=document.getElementById('editPfpPreview'); if(ep) ep.src=URL.createObjectURL(blob); } document.getElementById('cropOverlay').style.display='none'; document.getElementById('editSheet').style.display='flex'; },'image/jpeg',0.9);
}
window.applyCrop=applyCrop;

// ✅ ===== v1240 - PIXORO MARI AVATAR PICKER da - Boy / Girl da - & Bug Illa da =====
var PIXORO_AVATARS = {
  boy: [
    'https://api.dicebear.com/9.x/adventurer/png?seed=Boy1&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/adventurer/png?seed=Boy2&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/adventurer/png?seed=Boy3&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/adventurer/png?seed=Boy4&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/personas/png?seed=Boy5&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/personas/png?seed=Boy6&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/personas/png?seed=Boy7&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/personas/png?seed=Boy8&backgroundColor=transparent'
  ],
  girl: [
    'https://api.dicebear.com/9.x/adventurer/png?seed=Girl1&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/adventurer/png?seed=Girl2&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/adventurer/png?seed=Girl3&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/adventurer/png?seed=Girl4&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/personas/png?seed=Girl5&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/personas/png?seed=Girl6&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/personas/png?seed=Girl7&backgroundColor=transparent',
    'https://api.dicebear.com/9.x/personas/png?seed=Girl8&backgroundColor=transparent'
  ]
};
function pixoroOpenAvatarPicker(){
  var sh=document.getElementById('avatarPickerSheet');
  if(sh){ sh.style.display='flex'; pixoroShowAvatarTab('boy'); return; }
  // ✅ Sheet Illana - Photo Picker Open Pannidu da
  var _pi=document.getElementById('pfpInput'); if(_pi) _pi.click();
}
window.pixoroOpenAvatarPicker = pixoroOpenAvatarPicker;
function pixoroShowAvatarTab(tab){
  pixoroCurrentAvatarTab = tab;
  var list = document.getElementById('avatarPickerList');
  if(!list) return;
  // ✅ v1240 - onclick la URL Poda Koodadhu da - data-idx Mattum da - Adhan & Bug Pogaadhu da
  list.innerHTML = PIXORO_AVATARS[tab].map(function(url, i){
    return '<img src="'+url+'" data-idx="'+i+'" class="pixoro-avatar-item" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:50%;background:#1a1a1a;border:1px solid #333;cursor:pointer">';
  }).join('');
  // ✅ Click - JS la Dhaan da - HTML la Illa da
  list.querySelectorAll('.pixoro-avatar-item').forEach(function(img){
    img.onclick = function(){ pixoroSelectAvatar(PIXORO_AVATARS[pixoroCurrentAvatarTab][Number(img.getAttribute('data-idx'))]); };
  });
  var bb=document.getElementById('avatarTabBoy'); var gg=document.getElementById('avatarTabGirl');
  if(bb) bb.style.borderColor = tab==='boy' ? '#0095F6' : '#fff';
  if(gg) gg.style.borderColor = tab==='girl' ? '#0095F6' : '#fff';
}
window.pixoroShowAvatarTab = pixoroShowAvatarTab;
function pixoroOpenPhotoPicker(){
  var sh=document.getElementById('avatarPickerSheet'); if(sh) sh.style.display='none';
  var _pi = document.getElementById('pfpInput'); if(_pi) _pi.click();
}
window.pixoroOpenPhotoPicker = pixoroOpenPhotoPicker;
function pixoroSelectAvatar(url){
  var sh=document.getElementById('avatarPickerSheet'); if(sh) sh.style.display='none';
  // ✅ v1240 - Preview la Kaamikkum da - Save Button Press Panna Dhaan Profile la Varum da
  pixoroSelectedAvatarUrl = url; pixoroSelectedPfpFile = null;
  var ep = document.getElementById('editPfpPreview'); if(ep){ ep.src=url; ep.style.display='block'; }
  showToast('Avatar Select Pannitiya da - Save Pannidu da ❤️');
  // ✅ Edit Sheet ah Marubadiyum Kaamikkum da
  var es=document.getElementById('editSheet'); if(es) es.style.display='flex';
}
window.pixoroSelectAvatar = pixoroSelectAvatar;

document.addEventListener('DOMContentLoaded', function(){
  let _zr=document.getElementById('zoomRange');
  if(_zr) _zr.addEventListener('input', e=>{ cropScale=parseFloat(e.target.value); updateCropTransform(); });
  let circle=document.getElementById('cropCircle');
  if(circle){
    circle.addEventListener('pointerdown', e=>{ cropDragging=true; cropStartX=e.clientX; cropStartY=e.clientY; cropOrigX=cropX; cropOrigY=cropY; circle.setPointerCapture(e.pointerId); });
    circle.addEventListener('pointermove', e=>{ if(!cropDragging) return; cropX=cropOrigX+(e.clientX-cropStartX); cropY=cropOrigY+(e.clientY-cropStartY); cropX=Math.max(-100,Math.min(100,cropX)); cropY=Math.max(-100,Math.min(100,cropY)); updateCropTransform(); });
    circle.addEventListener('pointerup', ()=>cropDragging=false);
  }
  let _pfpInput=document.getElementById('pfpInput');
  if(_pfpInput) _pfpInput.addEventListener('change', e=>{ let f=e.target.files[0]; if(!f) return; pixoroCropFile=f; let r=new FileReader(); r.onload=ev=>{ openCrop(ev.target.result); }; r.readAsDataURL(f); });
});
