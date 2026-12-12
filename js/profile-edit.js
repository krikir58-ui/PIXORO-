// ===== PIXORO PROFILE-EDIT - v1273 - CLEAN da =====
// ✅ v1273 - Animation 3D da - Breathe + Blink + Wave da
// ✅ v1273 - Hair Thotta Colour Maaradhu da - Style Thani / Colour Thani da
// ✅ v1273 - Hair Nariya da - Puff / Ponytail / Bun / Braid / Curly da
// ✅ v1273 - Box Name Illa da - Kai Full da - Real Aalu Mari da
// ✅ v1273 - Save Panna Photo Pinnadi Avatar da - Photo Munnadi da
// ✅ v1273 - HAT / Butterfly / Hi / Cute Illa da - Auto Flip Illa da

let pixoroSelectedPfpFile=null, pixoroCropFile=null;
let cropX=0, cropY=0, cropScale=1, cropDragging=false;
let cropStartX=0, cropStartY=0, cropOrigX=0, cropOrigY=0;
let cropImgEl=null;
let pixoroSelectedAvatarUrl=null;
let pixoroMyPhotoUrl='';

// ✅ Avatar Data - v1273 da - hairStyle Thani / hairColor Thani da
window.pixoroFull = { enabled:true, gender:'boy', skin:'#E8B88A', hairStyle:'short', hairColor:'#1A1A1A', lips:'smile', shirt:'tee', shirtColor:'#0095F6', pants:'pant', pantsColor:'#222222', shoes:'#FFFFFF', bg:'#2B3FE0' };
window.pixoroSetHairStyle = function(s){ window.pixoroFull.hairStyle=s; window.pixoroRenderFullAvatar(); };
window.pixoroSetHairColor = function(c){ window.pixoroFull.hairColor=c; window.pixoroRenderFullAvatar(); };

// ✅ Real Aalu SVG - Kai Full da - Animation Group da - HAT / Butterfly Illa da
window.pixoroGetFullBodyAvatar = function(a){
  a=a||window.pixoroFull; var H=a.hairColor||'#1A1A1A';
  var hairs={
    short:'<path d="M68 32 C68 8 92 2 112 4 C136 6 150 22 148 46 C146 50 142 44 140 34 C132 18 108 16 94 20 C80 24 70 34 68 46 Z" fill="'+H+'"/>',
    long:'<path d="M66 20 C60 0 92 -2 112 2 C136 6 152 22 150 60 L150 130 C150 135 142 135 142 125 L142 55 C142 30 130 18 112 18 C92 18 78 30 78 55 L78 130 C78 135 70 135 70 125 Z" fill="'+H+'"/>',
    puff:'<ellipse cx="110" cy="8" rx="34" ry="16" fill="'+H+'"/><path d="M66 28 C66 8 92 2 112 4 C136 6 150 22 148 50 C146 54 142 48 140 38 C132 20 108 18 94 22 C80 26 68 36 66 50 Z" fill="'+H+'"/><path d="M66 40 L66 110 C66 115 72 115 72 105 L72 40 Z" fill="'+H+'"/><path d="M150 40 L150 110 C150 115 144 115 144 105 L144 40 Z" fill="'+H+'"/>',
    ponytail:'<path d="M66 28 C66 8 92 2 112 4 C136 6 150 22 148 50 C146 54 142 48 140 38 C132 20 108 18 94 22 C80 26 68 36 66 50 Z" fill="'+H+'"/><path d="M148 30 C158 40 162 70 158 105 C156 115 148 115 148 105 C148 80 146 50 142 35 Z" fill="'+H+'"/>',
    bun:'<circle cx="110" cy="2" r="16" fill="'+H+'"/><path d="M66 28 C66 8 92 2 112 4 C136 6 150 22 148 50 C146 54 142 48 140 38 C132 20 108 18 94 22 C80 26 68 36 66 50 Z" fill="'+H+'"/>',
    braid:'<path d="M66 28 C66 8 92 2 112 4 C136 6 150 22 148 50 C146 54 142 48 140 38 C132 20 108 18 94 22 C80 26 68 36 66 50 Z" fill="'+H+'"/><path d="M70 60 L64 90 L72 95 L66 120 L76 125 L70 150 L80 155 L74 180 L86 185 L82 210 C82 215 90 215 90 210 L92 150 L88 120 L94 90 L90 60 Z" fill="'+H+'"/>',
    side:'<path d="M68 28 C68 8 92 2 112 4 C136 6 150 22 148 50 C146 54 140 48 138 38 C130 20 106 18 92 22 C78 26 68 36 66 50 Z" fill="'+H+'"/><path d="M140 40 L150 90 C152 100 144 100 142 90 L136 40 Z" fill="'+H+'"/>',
    curly:'<circle cx="78" cy="20" r="12" fill="'+H+'"/><circle cx="96" cy="10" r="14" fill="'+H+'"/><circle cx="118" cy="8" r="14" fill="'+H+'"/><circle cx="138" cy="18" r="12" fill="'+H+'"/><circle cx="146" cy="36" r="10" fill="'+H+'"/><path d="M68 30 C68 12 92 6 112 8 C134 10 150 24 148 48 C146 52 142 46 140 36 C132 20 108 18 94 22 C80 26 68 36 66 48 Z" fill="'+H+'"/>'
  };
  var hair=hairs[a.hairStyle]||hairs[a.hair]||hairs.short;
  var legs=a.gender==='girl' ? '<path d="M98 250 L100 320 L108 320 L110 250 Z" fill="'+a.skin+'"/><path d="M112 250 L114 320 L122 320 L124 250 Z" fill="'+a.skin+'"/>' : '<path d="M98 250 L96 330 L110 330 L112 250 Z" fill="'+(a.pantsColor||a.pants||'#222')+'"/><path d="M110 250 L124 250 L126 330 L114 330 Z" fill="'+(a.pantsColor||a.pants||'#222')+'"/>';
  var shirt=a.shirt==='dress' ? '<path d="M70 128 C70 108 90 100 110 100 C130 100 150 108 150 128 L154 250 L66 250 Z" fill="'+(a.shirtColor||a.shirt||'#0095F6')+'"/>' : '<path d="M70 128 C70 108 90 100 110 100 C130 100 150 108 150 128 L150 250 L70 250 Z" fill="'+(a.shirtColor||a.shirt||'#0095F6')+'"/>';
  var lips=a.lips==='lipstick' ? '<path d="M96 74 Q110 86 124 74 Q110 78 96 74 Z" fill="#E91E63"/>' : '<path d="M96 74 Q110 84 124 74" stroke="#8A3A3A" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 220 360" width="100%" height="100%" style="background:transparent;display:block"><g class="pixoro-anim-body">'
    + legs + '<ellipse cx="101" cy="338" rx="14" ry="7" fill="'+(a.shoes||'#fff')+'"/><ellipse cx="123" cy="338" rx="14" ry="7" fill="'+(a.shoes||'#fff')+'"/>'
    + shirt + '<rect x="100" y="86" width="20" height="20" rx="8" fill="'+a.skin+'"/>'
    + '<path d="M70 122 C60 140 56 160 58 175 L66 176 L74 148 L80 124 Z" fill="'+a.skin+'"/><circle cx="62" cy="182" r="9" fill="'+a.skin+'"/>'
    + '<path d="M150 122 C160 140 164 160 162 175 L154 176 L146 148 L140 124 Z" fill="'+a.skin+'"/><circle cx="158" cy="182" r="9" fill="'+a.skin+'"/>'
    + '<ellipse cx="68" cy="52" rx="7" ry="10" fill="'+a.skin+'"/><ellipse cx="152" cy="52" rx="7" ry="10" fill="'+a.skin+'"/>'
    + '<ellipse cx="110" cy="52" rx="42" ry="44" fill="'+a.skin+'"/><ellipse cx="110" cy="60" rx="36" ry="34" fill="'+a.skin+'" opacity="0.3"/>'
    + hair
    + '<g class="pixoro-anim-eyes"><ellipse cx="94" cy="52" rx="4" ry="5" fill="#111"/><ellipse cx="126" cy="52" rx="4" ry="5" fill="#111"/><circle cx="95" cy="50" r="1.2" fill="#fff"/><circle cx="127" cy="50" r="1.2" fill="#fff"/></g>'
    + '<path d="M84 40 Q94 34 104 40" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M116 40 Q126 34 136 40" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '<path d="M110 52 L106 64 Q110 68 114 64" stroke="#C88A5A" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    + lips
    + '<ellipse cx="86" cy="66" rx="6" ry="3" fill="#FF8FAB" opacity="0.5"/><ellipse cx="134" cy="66" rx="6" ry="3" fill="#FF8FAB" opacity="0.5"/>'
    + '</g></svg>';
};
window.pixoroGetHumanAvatar = window.pixoroGetFullBodyAvatar;
window.pixoroRenderFullAvatar = function(){
  var back = document.querySelector('.pixoro-flip-back');
  if(back) back.innerHTML = '';
  var front = document.getElementById('pixoroFullPreview');
  if(front) front.innerHTML = window.pixoroGetFullBodyAvatar();
  window.pixoroShowBehindAvatar();
};
// ✅ Save Panna - Photo Pinnadi Avatar da - Photo Munnadi da
window.pixoroShowBehindAvatar = function(){
  var wrap=document.getElementById('profilePfpWrap'); if(!wrap) return;
  if(localStorage.getItem('pixoro_avatar_behind_photo')!=='1') return;
  wrap.style.background='linear-gradient(180deg,'+(window.pixoroFull.bg||'#2B3FE0')+',#1A2FD1)';
  wrap.style.position='relative'; wrap.style.overflow='hidden';
  var old=wrap.querySelector('.pixoro-behind-avatar'); if(old) old.remove();
  var back=document.createElement('div'); back.className='pixoro-behind-avatar';
  back.style.cssText='position:absolute;inset:0;opacity:0.35;z-index:0;pointer-events:none';
  back.innerHTML=window.pixoroGetFullBodyAvatar(); wrap.prepend(back);
  var f=wrap.querySelector('.pixoro-flip-front'); if(f){ f.style.position='relative'; f.style.zIndex='2'; }
  var img=document.getElementById('pfpImg'); if(img){ img.style.position='relative'; img.style.zIndex='2'; }
};
window.pixoroLoadFullAvatar = function(){
  try{ var v = localStorage.getItem('pixoro_full_v1273') || localStorage.getItem('pixoro_full_v1272'); if(v) window.pixoroFull = JSON.parse(v); }catch(e){}
  window.pixoroRenderFullAvatar();
};
window.pixoroPopOut = function(){};
window.pixoroAvatarFlipped = false;
window.pixoroProfilePfpClick = function(){
  var wrap = document.getElementById('profilePfpWrap'); if(!wrap) return;
  wrap.classList.toggle('pixoro-fullscreen');
};
window.pixoroFlipAvatar = function(){};
window.pixoroSetAvatarFlipImages = function(frontUrl){
  var front = document.getElementById('pfpImg');
  if(front && frontUrl){ front.src = frontUrl; window.pixoroMyPhotoUrl = frontUrl; }
  window.pixoroLoadFullAvatar();
};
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
  // ✅ Save Panna Photo Pinnadi Avatar Varum da
  try{ localStorage.setItem('pixoro_avatar_behind_photo','1'); localStorage.setItem('pixoro_full_v1273', JSON.stringify(window.pixoroFull)); }catch(e){}
  window.pixoroShowBehindAvatar();
  showToast('Server la save aayiduchu da ✅');
  pixoroSelectedPfpFile=null; pixoroCropFile=null; pixoroSelectedAvatarUrl=null;
  document.getElementById('editSheet').style.display='none';
  setTimeout(()=>{ location.href='profile.html?user='+encodeURIComponent(u)+'&v=1273'; },600);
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
});
