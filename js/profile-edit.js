// ===== PIXORO PROFILE-EDIT - v1260 - BIO EMPTY + NO FORCE + SERVER SYNC + SONDHA SYSTEM da =====
// ✅ v1260 FIX - DiceBear / Atomic Avatar - Full Remove da
// ✅ v1260 FIX - Hi Text - Full Remove da
// ✅ v1260 FIX - Front = Namba Photo da - Back = Namba Photo Cartoon da
// ✅ v1260 FIX - Kaiya Thotta - Flip Aagum da - Auto 5 Sec ku Thirupum da
// ✅ v1260 FIX - Edit la Avatar Thotta - Back Circle Maaru da - Nikkum da - Asaiyum da
// ✅ v1260 FIX - Nariya Features da - Pose / BG / Expression da
// ✅ v1260 FIX - Adha Peyar Illa da - Pixoro Peyar Mattum Dhaan da
// ✅ v1260 FIX - Avatar Click Fix da - & URL Bug Kill da
// ✅ v1234 FIX - 1st Photo Mari da - Edit Open Panna - Ippo Irukka Avatar Dhaan Kaatum da
// ✅ v1234 FIX - Crop Fix da - Nee Move / Zoom Panna Adhu Dhaan Save Aagum da
// ✅ v1131 - BIO EMPTY + NO FORCE + SERVER SYNC da - Apdiye da

let pixoroSelectedPfpFile=null, pixoroCropFile=null;
let cropX=0, cropY=0, cropScale=1, cropDragging=false;
let cropStartX=0, cropStartY=0, cropOrigX=0, cropOrigY=0;
let cropImgEl=null;
let pixoroSelectedAvatarUrl=null;
let pixoroCurrentAvatarTab='photo';

// ===== v1260 - SONDHA AVATAR SYSTEM - Namba Photo la Irundhu Dhaan da =====
window.pixoroMyAvatar = { pose:'wave', expression:'smile', bg:'#1a1a1a', filter:'cartoon' };
window.pixoroCustomAvatarUrl = null;
window.pixoroMyPhotoUrl = '';

// ✅ Namba Photo la Irundhu - Cartoon Avatar Create Pannu da - DiceBear Illa da
window.pixoroCreateMyAvatarFromPhoto = function(photoUrl){
  if(!photoUrl) photoUrl = window.pixoroMyPhotoUrl || document.getElementById('pfpImg')?.src;
  if(!photoUrl) return;
  window.pixoroMyPhotoUrl = photoUrl;
  var img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = function(){
    var c = document.createElement('canvas'); c.width=400; c.height=400;
    var ctx = c.getContext('2d');
    ctx.save();
    ctx.beginPath(); ctx.arc(200,200,200,0,Math.PI*2); ctx.clip();
    ctx.filter = 'contrast(1.25) saturate(1.6) brightness(1.05)';
    var s = Math.min(img.width, img.height);
    ctx.drawImage(img, (img.width-s)/2, (img.height-s)/2, s, s, 0, 0, 400, 400);
    ctx.restore();
    var url = c.toDataURL('image/png');
    window.pixoroCustomAvatarUrl = url;
    var back = document.getElementById('pixoroAvatarBackImg');
    if(back){ back.src = url; back.style.display='block'; }
    try{ localStorage.setItem('pixoro_my_avatar_' + window.ME_ID, url); }catch(e){}
    try{ localStorage.setItem('pixoro_my_photo_' + window.ME_ID, photoUrl); }catch(e){}
    window.pixoroApplyAvatarPose();
    if(typeof showToast==='function') showToast('Un Sondha Avatar Ready da ❤️');
  };
  img.onerror = function(){
    // ✅ Photo Load Aagalana - Apdiye Photo va Back la Podu da - Atomic Podadha da
    var back = document.getElementById('pixoroAvatarBackImg');
    if(back){ back.src = photoUrl; back.style.display='block'; }
    window.pixoroApplyAvatarPose();
  };
  img.src = photoUrl;
};
window.pixoroApplyAvatarPose = function(){
  var back = document.getElementById('pixoroAvatarBackImg');
  if(!back) return;
  var p = window.pixoroMyAvatar.pose;
  back.classList.remove('pixoro-pose-wave','pixoro-pose-stand','pixoro-pose-dance','pixoro-pose-wink');
  back.classList.add('pixoro-avatar-anim');
  if(p==='wave') back.classList.add('pixoro-pose-wave');
  if(p==='stand') back.classList.add('pixoro-pose-stand');
  if(p==='dance') back.classList.add('pixoro-pose-dance');
  if(p==='wink') back.classList.add('pixoro-pose-wink');
  var backDiv = back.parentElement;
  if(backDiv) backDiv.style.background = window.pixoroMyAvatar.bg;
};
window.pixoroLoadMyAvatar = function(){
  try{
    var saved = localStorage.getItem('pixoro_my_avatar_' + window.ME_ID);
    var photo = localStorage.getItem('pixoro_my_photo_' + window.ME_ID);
    if(photo) window.pixoroMyPhotoUrl = photo;
    if(saved){ window.pixoroCustomAvatarUrl = saved; var back=document.getElementById('pixoroAvatarBackImg'); if(back) back.src=saved; window.pixoroApplyAvatarPose(); return saved; }
  }catch(e){}
  return null;
};

// ===== v1260 - FLIP - Kaiya Thotta Thirupum da =====
window.pixoroAvatarFlipped = false;
window.pixoroFlipAvatar = function(){
  var wrap = document.getElementById('profilePfpWrap');
  if(!wrap) return;
  window.pixoroAvatarFlipped = !window.pixoroAvatarFlipped;
  if(window.pixoroAvatarFlipped) wrap.classList.add('pixoro-flipped');
  else wrap.classList.remove('pixoro-flipped');
};
window.pixoroSetAvatarFlipImages = function(frontUrl, backUrl){
  var front = document.getElementById('pfpImg');
  var back = document.getElementById('pixoroAvatarBackImg');
  if(front && frontUrl){ front.src = frontUrl; window.pixoroMyPhotoUrl = frontUrl; }
  if(!back) return;
  var saved = window.pixoroLoadMyAvatar();
  if(saved) return;
  if(frontUrl) window.pixoroCreateMyAvatarFromPhoto(frontUrl);
};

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
  if(window.pixoroCustomAvatarUrl) base.avatar_back_url=window.pixoroCustomAvatarUrl;
  let {error:e1}=await supa.from('profiles').update(base).eq('id', user.id);
  if(e1) return showToast('Save Aagala da: '+e1.message);
  if(photoUrl){ window.MY_PFP=photoUrl; window.ME_PFP=photoUrl; if(window.VIEW_PROFILE) window.VIEW_PROFILE.avatar_url=photoUrl; window.pixoroCreateMyAvatarFromPhoto(photoUrl); }
  if(u!==window.ME_RAW){ supa.from('posts').update({username:u}).eq('username', window.ME_RAW).then(()=>{}); supa.from('stories').update({username:u}).eq('username', window.ME_RAW).then(()=>{}); }
  if(window.VIEW_PROFILE){ window.VIEW_PROFILE.bio=b; window.VIEW_PROFILE.name=n; window.VIEW_PROFILE.full_name=n; window.VIEW_PROFILE.display_name=n; window.VIEW_PROFILE.username=u; window.VIEW_PROFILE.link=l; window.VIEW_PROFILE.website=l; }
  let _bioEl=document.getElementById('bioText'); if(_bioEl) _bioEl.innerText=b;
  let _dnEl=document.getElementById('displayName'); if(_dnEl) _dnEl.innerText=n;
  let _linkEl=document.getElementById('linkText'); if(_linkEl) _linkEl.innerText=l;
  if(photoUrl){ let _pfpEl=document.getElementById('pfpImg'); if(_pfpEl){ _pfpEl.src=photoUrl; _pfpEl.style.display='block'; } try{ localStorage.setItem('pixoro_avatar_'+user.id, photoUrl); }catch(e){} window.pixoroSetAvatarFlipImages(photoUrl, null); }
  try{ localStorage.removeItem('pixoro_bio'); }catch(e){}
  showToast('Server la save aayiduchu da ✅');
  pixoroSelectedPfpFile=null; pixoroCropFile=null; pixoroSelectedAvatarUrl=null;
  document.getElementById('editSheet').style.display='none';
  setTimeout(()=>{ location.href='profile.html?user='+encodeURIComponent(u)+'&v=1260'; },600);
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

// ✅ v1260 - Avatar Picker - Photo / Sondha Avatar - DiceBear Illa da
function pixoroOpenAvatarPicker(){
  var sh=document.getElementById('avatarPickerSheet');
  if(sh){ sh.style.display='flex'; pixoroShowAvatarTab('photo'); return; }
  var _pi=document.getElementById('pfpInput'); if(_pi) _pi.click();
}
window.pixoroOpenAvatarPicker=pixoroOpenAvatarPicker;
function pixoroShowAvatarTab(tab){
  pixoroCurrentAvatarTab=tab;
  var list=document.getElementById('avatarPickerList');
  if(!list) return;
  var photo = window.pixoroMyPhotoUrl || document.getElementById('pfpImg')?.src || '';
  list.innerHTML='';
  if(tab==='photo'){
    list.innerHTML='<img src="'+photo+'" class="pixoro-avatar-item pixoro-avatar-photo" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:50%;background:#1a1a1a;border:2px solid #0095F6;cursor:pointer">';
    list.querySelector('img').onclick=function(){ pixoroSelectAvatar(photo); };
  } else {
    var styles=['wave','stand','dance','wink'];
    list.innerHTML=styles.map(function(st){ return '<div data-style="'+st+'" class="pixoro-avatar-item" style="width:100%;aspect-ratio:1/1;border-radius:50%;background:#1a1a1a;border:1px solid #333;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden"><img src="'+photo+'" style="width:100%;height:100%;object-fit:cover"></div>'; }).join('');
    list.querySelectorAll('.pixoro-avatar-item').forEach(function(el){
      el.onclick=function(){
        window.pixoroMyAvatar.pose=el.getAttribute('data-style');
        window.pixoroCreateMyAvatarFromPhoto(photo);
        var sh=document.getElementById('avatarPickerSheet'); if(sh) sh.style.display='none';
        var es=document.getElementById('editSheet'); if(es) es.style.display='flex';
      };
    });
  }
}
window.pixoroShowAvatarTab=pixoroShowAvatarTab;
function pixoroOpenPhotoPicker(){
  var sh=document.getElementById('avatarPickerSheet'); if(sh) sh.style.display='none';
  var _pi=document.getElementById('pfpInput'); if(_pi) _pi.click();
}
window.pixoroOpenPhotoPicker=pixoroOpenPhotoPicker;
function pixoroSelectAvatar(url){
  var sh=document.getElementById('avatarPickerSheet'); if(sh) sh.style.display='none';
  pixoroSelectedAvatarUrl=url; pixoroSelectedPfpFile=null;
  window.pixoroCreateMyAvatarFromPhoto(url);
  var ep=document.getElementById('editPfpPreview'); if(ep){ ep.src=url; ep.style.display='block'; }
  showToast('Avatar Select Pannitiya da - Save Pannidu da ❤️');
  var es=document.getElementById('editSheet'); if(es) es.style.display='flex';
}
window.pixoroSelectAvatar=pixoroSelectAvatar;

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
  setTimeout(function(){ var f=document.getElementById('pfpImg'); if(f && f.src) window.pixoroSetAvatarFlipImages(f.src, null); }, 800);
  // ✅ Kaiya Thotta - Flip da - Auto 5 Sec ku Thirupum da
  setInterval(function(){ window.pixoroFlipAvatar(); }, 5000);
});
