// ===== PIXORO PROFILE-EDIT - v1272 - CLEAN da =====
// ✅ v1272 FIX - HAT Remove da - Butterfly Remove da - Hi / Cute / Love Name Remove da
// ✅ v1272 FIX - Auto Flip Illa da - Pop-Out Illa da - Nitta Nikkum da - MANUAL Mattum da
// ✅ v1272 FIX - Boy na Boy Mari - Girl na Girl Mari da - Hair / Body / Shirt Thani da
// ✅ v1272 FIX - Avatar Editor - THANIIYA FILE da - avatar-editor.html da
// ✅ v1272 FIX - Edit Profile la - Name / Username / Bio / Link / Save Mattum da
// ✅ v1272 FIX - Ella Page la Photo - Thotta Mattum Full Aagum da

let pixoroSelectedPfpFile=null, pixoroCropFile=null;
let cropX=0, cropY=0, cropScale=1, cropDragging=false;
let cropStartX=0, cropStartY=0, cropOrigX=0, cropOrigY=0;
let cropImgEl=null;
let pixoroSelectedAvatarUrl=null;
let pixoroMyPhotoUrl='';

// ✅ Avatar Data - Display ku Mattum da - Edit Panna Thaniya Page da - v1272 da
window.pixoroFull = { enabled:true, gender:'boy', skin:'#E8B88A', hair:'short', hairColor:'#1A1A1A', shirt:'tee', shirtColor:'#0095F6', pants:'pant', pantsColor:'#222222' };

// ✅ Real Manushan SVG - Boy / Girl Thani da - Nitta Nikkum da - HAT / Butterfly / Hi Illa da
window.pixoroGetFullBodyAvatar = function(){
  var a = window.pixoroFull; var isGirl = a.gender==='girl';
  var hair = isGirl ? 'M66 55 C60 10 90 0 110 2 C135 4 152 20 150 55 L142 55 C142 30 130 18 110 18 C90 18 78 30 78 55 Z M66 55 L66 120 C66 125 72 125 72 110 L72 55 Z M150 55 L150 120 C150 125 144 125 144 110 L144 55 Z' : 'M70 30 C70 10 90 4 110 6 C132 8 148 22 146 44 C144 48 140 42 138 32 C130 18 108 16 94 20 C80 24 72 32 70 44 Z';
  var legs = isGirl ? '<path d="M96 250 L98 320 L106 320 L108 250 Z" fill="'+a.skin+'"/><path d="M112 250 L114 320 L122 320 L124 250 Z" fill="'+a.skin+'"/>' : '<path d="M96 250 L94 330 L108 330 L110 250 Z" fill="'+a.pantsColor+'"/><path d="M110 250 L124 250 L126 330 L112 330 Z" fill="'+a.pantsColor+'"/>';
  var body = '<path d="M72 128 C72 108 90 100 110 100 C130 100 148 108 148 128 L148 250 L72 250 Z" fill="'+a.shirtColor+'"/>';
  return '<svg viewBox="0 0 220 360" width="100%" height="100%" style="background:transparent;display:block">'
    + legs + '<ellipse cx="100" cy="338" rx="14" ry="7" fill="#fff"/><ellipse cx="122" cy="338" rx="14" ry="7" fill="#fff"/>'
    + body + '<rect x="100" y="86" width="20" height="20" rx="8" fill="'+a.skin+'"/>'
    + '<path d="M72 118 L60 162 L70 166 L80 124 Z" fill="'+a.skin+'"/><circle cx="64" cy="170" r="8" fill="'+a.skin+'"/>'
    + '<path d="M148 118 L140 162 L150 166 L160 124 Z" fill="'+a.skin+'"/><circle cx="156" cy="170" r="8" fill="'+a.skin+'"/>'
    + '<ellipse cx="110" cy="52" rx="42" ry="44" fill="'+a.skin+'"/><path d="'+hair+'" fill="'+a.hairColor+'"/>'
    + '<ellipse cx="94" cy="52" rx="4" ry="5" fill="#111"/><ellipse cx="126" cy="52" rx="4" ry="5" fill="#111"/>'
    + '<path d="M84 40 Q94 34 104 40" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M116 40 Q126 34 136 40" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '<path d="M110 52 L106 64 Q110 68 114 64" stroke="#C88A5A" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    + '<path d="M96 74 Q110 84 124 74" stroke="#8A3A3A" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
};
window.pixoroGetHumanAvatar = window.pixoroGetFullBodyAvatar;
window.pixoroRenderFullAvatar = function(){
  var back = document.querySelector('.pixoro-flip-back');
  if(back) back.innerHTML = ''; // ✅ Back la Onnum Illa da - Flip Illa da
  var front = document.getElementById('pixoroFullPreview');
  if(front) front.innerHTML = window.pixoroGetFullBodyAvatar();
};
window.pixoroLoadFullAvatar = function(){
  try{ var v = localStorage.getItem('pixoro_full_v1272') || localStorage.getItem('pixoro_full_v1271') || localStorage.getItem('pixoro_full_v1270'); if(v) window.pixoroFull = JSON.parse(v); }catch(e){}
  window.pixoroRenderFullAvatar();
};
// ✅ Pop-Out Remove da - Cute Pop Illa da
window.pixoroPopOut = function(){ /* Remove da - Pop-Out Illa da */ };
window.pixoroAvatarFlipped = false;
// ✅ MANUAL ONLY da - Kaiya Thotta Mattum Full Aagum da - Auto Illa da
window.pixoroProfilePfpClick = function(){
  var wrap = document.getElementById('profilePfpWrap'); if(!wrap) return;
  wrap.classList.toggle('pixoro-fullscreen');
};
window.pixoroFlipAvatar = function(){ /* Auto Flip Remove da - Manual Mattum da */ };
window.pixoroSetAvatarFlipImages = function(frontUrl){
  var front = document.getElementById('pfpImg');
  if(front && frontUrl){ front.src = frontUrl; window.pixoroMyPhotoUrl = frontUrl; }
  window.pixoroLoadFullAvatar();
};
// ✅ Thaniya Page ku Pogum da - Inga Editor Illa da
window.pixoroGoAvatarEditor = function(){ location.href='avatar-editor.html'; };
window.pixoroOpenFullAvatarEditor = window.pixoroGoAvatarEditor;

function openEditSheet(){
  if(!window.VIEW_PROFILE || String(window.VIEW_PROFILE.id)!==String(window.ME_ID)) return;
  document.getElementById('editName').value = window.VIEW_PROFILE.name || window.VIEW_PROFILE.full_name || window.VIEW_PROFILE.display_name || '';
  document.getElementById('editUsername').value = window.VIEW_USER || '';
  document.getElementById('editBio').value = window.VIEW_PROFILE.bio || '';
  document.getElementById('editLink').value = window.VIEW_PROFILE.link || window.VIEW_PROFILE.website || '';
  var _curPfp = window.VIEW_PROFILE.avatar_url || window.VIEW_PROFILE.profile_pic || window.VIEW_PROFILE.photo_url || window.MY_PFP || window.ME_PFP || '';
  window.pixoroMyPhotoUrl = _curPfp;
  var _ep = document.getElementById('editPfpPreview');
  if(_ep){ if(_curPfp){ _ep.src=_curPfp; _ep.style.display='block'; } else { _ep.src=''; _ep.style.display='none'; } }
  pixoroSelectedPfpFile=null; pixoroCropFile=null; pixoroSelectedAvatarUrl=null;
  var _pi=document.getElementById('pfpInput'); if(_pi) _pi.value='';
  document.getElementById('editSheet').style.display='flex';
}
window.openEditSheet=openEditSheet;

async function saveEdit(){
  let supa = (typeof pixoroProfileGetSupa==='function') ? pixoroProfileGetSupa() : null;
  if(!supa) return alert('Supabase connect aagala da');
  let {data:{user}} = await supa.auth.getUser();
  if(!user) return alert('Login pannala da');
  let n=document.getElementById('editName').value.trim();
  let u=(typeof cleanUser==='function') ? cleanUser(document.getElementById('editUsername').value.trim()) : document.getElementById('editUsername').value.trim();
  let b=document.getElementById('editBio').value;
  let l=document.getElementById('editLink').value.trim();
  if(!u) return showToast('Username podu da');
  let photoUrl=null;
  if(pixoroSelectedAvatarUrl){ photoUrl=pixoroSelectedAvatarUrl; }
  else if(pixoroSelectedPfpFile){
    let fileName=user.id+'/'+Date.now()+'_profile.jpg';
    let {error:upErr}=await supa.storage.from('avatars').upload(fileName, pixoroSelectedPfpFile, {upsert:true, contentType:'image/jpeg'});
    if(upErr) return alert('Upload fail da: '+upErr.message);
    let {data}=supa.storage.from('avatars').getPublicUrl(fileName);
    photoUrl=data.publicUrl;
  }
  let base={username:u, bio:b, name:n, full_name:n, display_name:n, link:l, website:l};
  if(photoUrl){ base.avatar_url=photoUrl; base.profile_pic=photoUrl; base.photo_url=photoUrl; }
  base.avatar_back_url = 'pixoro-full:' + JSON.stringify(window.pixoroFull);
  let {error:e1}=await supa.from('profiles').update(base).eq('id', user.id);
  if(e1) return showToast('Save Aagala da: '+e1.message);
  if(photoUrl){ window.MY_PFP=photoUrl; window.ME_PFP=photoUrl; if(window.VIEW_PROFILE) window.VIEW_PROFILE.avatar_url=photoUrl; }
  if(u!==window.ME_RAW){ supa.from('posts').update({username:u}).eq('username', window.ME_RAW).then(()=>{}); supa.from('stories').update({username:u}).eq('username', window.ME_RAW).then(()=>{}); }
  if(window.VIEW_PROFILE){ window.VIEW_PROFILE.bio=b; window.VIEW_PROFILE.name=n; window.VIEW_PROFILE.full_name=n; window.VIEW_PROFILE.display_name=n; window.VIEW_PROFILE.username=u; window.VIEW_PROFILE.link=l; window.VIEW_PROFILE.website=l; }
  let _bioEl=document.getElementById('bioText'); if(_bioEl) _bioEl.innerText=b;
  let _dnEl=document.getElementById('displayName'); if(_dnEl) _dnEl.innerText=n;
  let _linkEl=document.getElementById('linkText'); if(_linkEl) _linkEl.innerText=l;
  if(photoUrl){ let _pfpEl=document.getElementById('pfpImg'); if(_pfpEl){ _pfpEl.src=photoUrl; _pfpEl.style.display='block'; } try{ localStorage.setItem('pixoro_avatar_'+user.id, photoUrl); }catch(e){} window.pixoroSetAvatarFlipImages(photoUrl); }
  try{ localStorage.removeItem('pixoro_bio'); }catch(e){}
  showToast('Server la save aayiduchu da ✅');
  pixoroSelectedPfpFile=null; pixoroCropFile=null; pixoroSelectedAvatarUrl=null;
  document.getElementById('editSheet').style.display='none';
  setTimeout(()=>{ location.href='profile.html?user='+encodeURIComponent(u)+'&v=1272'; },600);
}
window.saveEdit=saveEdit;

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
  let canvas=document.createElement('canvas'); let size=400; canvas.width=size; canvas.height=size;
  let ctx=canvas.getContext('2d');
  let iw=cropImg.naturalWidth, ih=cropImg.naturalHeight;
  let dispW=cropImg.clientWidth||280, dispH=cropImg.clientHeight||280;
  let scaleX=iw/dispW, scaleY=ih/dispH;
  let s=Math.min(iw,ih);
  let cx=iw/2-(cropX*scaleX/cropScale);
  let cy=ih/2-(cropY*scaleY/cropScale);
  let cropSize=s/cropScale;
  let sx=cx-cropSize/2, sy=cy-cropSize/2;
  sx=Math.max(0,Math.min(iw-cropSize,sx)); sy=Math.max(0,Math.min(ih-cropSize,sy));
  ctx.drawImage(cropImg, sx, sy, cropSize, cropSize, 0, 0, size, size);
  canvas.toBlob((blob)=>{ if(blob){ pixoroSelectedPfpFile=new File([blob],'profile.jpg',{type:'image/jpeg'}); pixoroSelectedAvatarUrl=null; let ep=document.getElementById('editPfpPreview'); if(ep) ep.src=URL.createObjectURL(blob); } document.getElementById('cropOverlay').style.display='none'; document.getElementById('editSheet').style.display='flex'; },'image/jpeg',0.9);
}
window.applyCrop=applyCrop;

function pixoroOpenAvatarPicker(){
  var sh=document.getElementById('avatarPickerSheet');
  if(sh){ sh.style.display='flex'; return; }
  var _pi=document.getElementById('pfpInput'); if(_pi) _pi.click();
}
window.pixoroOpenAvatarPicker=pixoroOpenAvatarPicker;
function pixoroOpenPhotoPicker(){
  var sh=document.getElementById('avatarPickerSheet'); if(sh) sh.style.display='none';
  var _pi=document.getElementById('pfpInput'); if(_pi) _pi.click();
}
window.pixoroOpenPhotoPicker=pixoroOpenPhotoPicker;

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
  setTimeout(function(){ var f=document.getElementById('pfpImg'); if(f && f.src) window.pixoroSetAvatarFlipImages(f.src); else window.pixoroLoadFullAvatar(); }, 800);
  // ✅ Auto Flip / Pop-Out - Full Remove da - Inga Onnum Illa da - Nitta Nikkum da
});
