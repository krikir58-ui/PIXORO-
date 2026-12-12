// ===== PIXORO PROFILE-EDIT - v1265 - BIO EMPTY + NO FORCE + SERVER SYNC + PIXORO SECRET 3D da =====
// ✅ v1265 FIX - PIXORO SECRET da - 3D Uyiroda Nitta da
// ✅ v1265 FIX - Back la Photo Illa da - 3D Avatar Mattum da
// ✅ v1265 FIX - DiceBear / Atomic Avatar - Full Remove da
// ✅ v1265 FIX - Hi Text - Illa da - Pose Text Mattum da - Hi na Hi da - Cute na Cute da
// ✅ v1265 FIX - Front = Namba Photo da - Back = 3D Avatar da
// ✅ v1265 FIX - Kaiya Thotta - Flip Aagum da - Auto 5 Sec ku Thirupum da
// ✅ v1265 FIX - Edit la Avatar Thotta - Back Circle Maaru da - Nikkum da - Asaiyum da
// ✅ v1265 FIX - Adha Peyar Illa da - Pixoro Peyar Mattum Dhaan da
// ✅ v1234 FIX - 1st Photo Mari da - Edit Open Panna - Ippo Irukka Avatar Dhaan Kaatum da
// ✅ v1234 FIX - Crop Fix da - Nee Move / Zoom Panna Adhu Dhaan Save Aagum da
// ✅ v1131 - BIO EMPTY + NO FORCE + SERVER SYNC da - Apdiye da

let pixoroSelectedPfpFile=null, pixoroCropFile=null;
let cropX=0, cropY=0, cropScale=1, cropDragging=false;
let cropStartX=0, cropStartY=0, cropOrigX=0, cropOrigY=0;
let cropImgEl=null;
let pixoroSelectedAvatarUrl=null;
let pixoroCurrentAvatarTab='photo';

// ===== v1265 - PIXORO SECRET - 3D Avatar - Photo Illa da =====
window.pixoroSecret = { skin:'#F1C27D', hair:'#111', shirt:'#0095F6', pants:'#111', pose:'hi' };
window.pixoroMyAvatar = window.pixoroSecret;
window.pixoroCustomAvatarUrl = null;
window.pixoroMyPhotoUrl = '';

window.pixoroGet3DAvatar = function(){
  var s = window.pixoroSecret;
  var face = s.pose==='cute' ? '🥰' : s.pose==='love' ? '😍' : s.pose==='wink' ? '😉' : s.pose==='cool' ? '😎' : s.pose==='dance' ? '😎' : '😊';
  var poseText = s.pose==='hi' ? 'Hi' : s.pose==='cute' ? 'Cute' : s.pose==='love' ? 'Love' : s.pose==='dance' ? 'Dance' : s.pose==='wink' ? 'Heyy' : 'Cool';
  var poseEmoji = s.pose==='hi' ? '👋' : s.pose==='cute' ? '💖' : s.pose==='love' ? '❤️' : s.pose==='dance' ? '💃' : s.pose==='wink' ? '✨' : '😎';
  return '<div class="pixoro-3d-avatar">'
    + '<div class="pixoro-3d-shadow"></div>'
    + '<div class="pixoro-3d-body">'
    + '<div class="pixoro-3d-head" style="background:'+s.skin+'">'
    + '<div class="pixoro-3d-hair" style="background:'+s.hair+'"></div>'
    + '<div class="pixoro-3d-eyes"><span class="pixoro-eye"></span><span class="pixoro-eye"></span></div>'
    + '<div class="pixoro-3d-smile"></div>'
    + '</div>'
    + '<div class="pixoro-3d-shirt" style="background:'+s.shirt+'"><div class="pixoro-3d-face-emoji">'+face+'</div></div>'
    + '<div class="pixoro-3d-arms"><span class="pixoro-3d-arm pixoro-3d-arm-left" style="background:'+s.skin+'"></span><span class="pixoro-3d-arm pixoro-3d-arm-right pixoro-3d-wave" style="background:'+s.skin+'">'+poseEmoji+'</span></div>'
    + '<div class="pixoro-3d-legs"><span style="background:'+s.pants+'"></span><span style="background:'+s.pants+'"></span></div>'
    + '<div class="pixoro-3d-shoes"><span></span><span></span></div>'
    + '</div>'
    + '<div class="pixoro-3d-pose-text">'+poseText+'</div>'
    + '</div>';
};
window.pixoroRenderSecretAvatar = function(){
  var back = document.querySelector('.pixoro-flip-back');
  if(!back) return;
  back.innerHTML = window.pixoroGet3DAvatar();
  try{ localStorage.setItem('pixoro_secret_v1265', JSON.stringify(window.pixoroSecret)); }catch(e){}
};
// ✅ Old Name ku Kooda - Same Function da - Pazhaya Code Odaiyaadhu da
window.pixoroCreateMyAvatarFromPhoto = function(){ window.pixoroRenderSecretAvatar(); };
window.pixoroApplyAvatarPose = function(){ window.pixoroRenderSecretAvatar(); };
window.pixoroLoadMyAvatar = function(){
  try{ var v = localStorage.getItem('pixoro_secret_v1265'); if(v) window.pixoroSecret = JSON.parse(v); }catch(e){}
  window.pixoroRenderSecretAvatar();
  return 'pixoro-secret';
};
window.pixoroLoadSecretAvatar = window.pixoroLoadMyAvatar;
window.pixoroSetSecretPose = function(pose){ window.pixoroSecret.pose = pose; window.pixoroRenderSecretAvatar(); };
window.pixoroSetSecretSkin = function(c){ window.pixoroSecret.skin = c; window.pixoroRenderSecretAvatar(); };
window.pixoroSetSecretShirt = function(c){ window.pixoroSecret.shirt = c; window.pixoroRenderSecretAvatar(); };
window.pixoroSetSecretHair = function(c){ window.pixoroSecret.hair = c; window.pixoroRenderSecretAvatar(); };

// ===== v1265 - FLIP - Kaiya Thotta Thirupum da =====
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
  if(front && frontUrl){ front.src = frontUrl; window.pixoroMyPhotoUrl = frontUrl; }
  window.pixoroLoadMyAvatar();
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
  base.avatar_back_url = 'pixoro-secret:' + JSON.stringify(window.pixoroSecret);
  let {error:e1}=await supa.from('profiles').update(base).eq('id', user.id);
  if(e1) return showToast('Save Aagala da: '+e1.message);
  if(photoUrl){ window.MY_PFP=photoUrl; window.ME_PFP=photoUrl; if(window.VIEW_PROFILE) window.VIEW_PROFILE.avatar_url=photoUrl; window.pixoroRenderSecretAvatar(); }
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
  setTimeout(()=>{ location.href='profile.html?user='+encodeURIComponent(u)+'&v=1265'; },600);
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

// ✅ v1265 - Avatar Picker - Photo / Secret Avatar da - Photo va Back la Podadha da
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
    var styles=['hi','cute','love','dance','wink','cool'];
    list.innerHTML=styles.map(function(st){ var old = window.pixoroSecret.pose; window.pixoroSecret.pose = st; var html = window.pixoroGet3DAvatar(); window.pixoroSecret.pose = old; return '<div data-style="'+st+'" class="pixoro-avatar-item" style="width:100%;aspect-ratio:1/1;border-radius:50%;background:#1a1a1a;border:1px solid #333;cursor:pointer;overflow:hidden">'+html+'</div>'; }).join('');
    list.querySelectorAll('.pixoro-avatar-item').forEach(function(el){
      el.onclick=function(){
        window.pixoroSetSecretPose(el.getAttribute('data-style'));
        var sh=document.getElementById('avatarPickerSheet'); if(sh) sh.style.display='none';
        var es=document.getElementById('editSheet'); if(es) es.style.display='flex';
        if(typeof showToast==='function') showToast('Avatar Maathitiya da ❤️ - Back la 3D Avatar Dhaan Varum da');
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
  window.pixoroRenderSecretAvatar();
  var ep=document.getElementById('editPfpPreview'); if(ep){ ep.src=url; ep.style.display='block'; }
  showToast('Photo Select Pannitiya da - Save Pannidu da ❤️');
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
  setTimeout(function(){ var f=document.getElementById('pfpImg'); if(f && f.src) window.pixoroSetAvatarFlipImages(f.src, null); else window.pixoroLoadMyAvatar(); }, 800);
  setInterval(function(){ window.pixoroFlipAvatar(); }, 5000);
});
