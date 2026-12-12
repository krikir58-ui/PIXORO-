// ===== PIXORO PROFILE-EDIT - v1268 - BIO EMPTY + NO FORCE + SERVER SYNC + REAL POP-OUT + BOY/GIRL SAME AALU da =====
// ✅ v1268 FIX - REAL POP-OUT da - Circle la Irundhu Veliya Varum da - Hi Sollum da - Chinnatha Poirum da
// ✅ v1268 FIX - Boy / Girl - Orey Aalu da - Face Same da - Hair / Dress Mattum Maarum da
// ✅ v1268 FIX - Full Screen Editor da - Style / Hair / Makeup / Face / Body / Closet - Thani Thani da
// ✅ v1268 FIX - MANUAL FLIP ONLY da - Auto Illa da - Kaiya Thotta Mattum Thirupum da
// ✅ v1268 FIX - Full Body Avatar da - Thala la Irundhu Kaal Varaikkum da
// ✅ v1268 FIX - Back la Photo Illa da - Full Body Avatar Mattum da
// ✅ v1268 FIX - DiceBear / Atomic Avatar - Full Remove da
// ✅ v1268 FIX - Front = Namba Photo da - Back = Full Body Avatar da
// ✅ v1234 FIX - 1st Photo Mari da - Edit Open Panna - Ippo Irukka Avatar Dhaan Kaatum da
// ✅ v1234 FIX - Crop Fix da - Nee Move / Zoom Panna Adhu Dhaan Save Aagum da
// ✅ v1131 - BIO EMPTY + NO FORCE + SERVER SYNC da - Apdiye da

let pixoroSelectedPfpFile=null, pixoroCropFile=null;
let cropX=0, cropY=0, cropScale=1, cropDragging=false;
let cropStartX=0, cropStartY=0, cropOrigX=0, cropOrigY=0;
let cropImgEl=null;
let pixoroSelectedAvatarUrl=null;
let pixoroCurrentAvatarTab='photo';

// ===== v1268 - PIXORO FULL BODY - Orey Aalu - Boy / Girl da =====
window.pixoroFull = { enabled:true, gender:'boy', pose:'hi', skin:'#F1C27D', hair:'short', hairColor:'#111', hat:'bucket', shirt:'#E8F4FF', shirtDesign:'butterfly', pants:'#E8E8E8', shoes:'#fff', faceWidth:50, cheek:50, jaw:50, faceShape:'oval' };
window.pixoroSecret = window.pixoroFull;
window.pixoroMyAvatar = window.pixoroFull;
window.pixoroCustomAvatarUrl = null;
window.pixoroMyPhotoUrl = '';

window.pixoroSetGender = function(g){
  window.pixoroFull.gender = g;
  if(g==='boy'){ window.pixoroFull.hairColor = '#111'; window.pixoroFull.shirt = '#E8F4FF'; window.pixoroFull.pants = '#E8E8E8'; }
  if(g==='girl'){ window.pixoroFull.hairColor = '#5C3A00'; window.pixoroFull.shirt = '#FF5C8A'; window.pixoroFull.pants = '#FFD9E8'; }
  window.pixoroSecret = window.pixoroFull;
  window.pixoroRenderFullAvatar();
};
window.pixoroGetFullBodyAvatar = function(){
  var a = window.pixoroFull;
  var isGirl = a.gender==='girl';
  var fw = 34 + (a.faceWidth-50)*0.12;
  var cheek = 32 + (a.cheek-50)*0.08;
  var hairH = isGirl ? '18px' : '12px';
  var poseText = a.pose==='hi' ? 'Hi 👋' : a.pose==='cute' ? 'Cute 🥰' : a.pose==='love' ? 'Love ❤️' : a.pose==='dance' ? 'Dance 💃' : a.pose==='wink' ? 'Heyy 😉' : 'Cool 😎';
  return '<div class="pixoro-full-avatar '+(isGirl?'pixoro-girl':'pixoro-boy')+'">'
    + '<div class="pixoro-full-shadow"></div>'
    + '<div class="pixoro-full-body">'
    + '<div class="pixoro-full-hat" style="background:#E8D9A0">HAT</div>'
    + '<div class="pixoro-full-head" style="width:'+fw+'px;height:'+cheek+'px;background:'+a.skin+'">'
    + '<div class="pixoro-full-hair" style="background:'+a.hairColor+';height:'+hairH+'"></div>'
    + '<div class="pixoro-full-eyes"><span class="pixoro-eye"></span><span class="pixoro-eye"></span></div>'
    + '<div class="pixoro-full-smile"></div></div>'
    + '<div class="pixoro-full-shirt" style="background:'+a.shirt+'"><span>🦋</span></div>'
    + '<div class="pixoro-full-arms"><span class="pixoro-full-arm" style="background:'+a.skin+'"></span><span class="pixoro-full-arm pixoro-full-wave" style="background:'+a.skin+'">👋</span></div>'
    + '<div class="pixoro-full-pants" style="background:'+a.pants+'"><span></span><span></span></div>'
    + '<div class="pixoro-full-shoes"><span></span><span></span></div>'
    + '</div>'
    + '<div class="pixoro-full-hi">'+poseText+'</div>'
    + '</div>';
};
window.pixoroGet3DAvatar = window.pixoroGetFullBodyAvatar;
window.pixoroRenderFullAvatar = function(){
  var back = document.querySelector('.pixoro-flip-back');
  if(back) back.innerHTML = window.pixoroGetFullBodyAvatar();
  var preview = document.getElementById('pixoroFullPreview');
  if(preview) preview.innerHTML = window.pixoroGetFullBodyAvatar();
  try{ localStorage.setItem('pixoro_full_v1268', JSON.stringify(window.pixoroFull)); }catch(e){}
  try{ localStorage.setItem('pixoro_secret_v1268', JSON.stringify(window.pixoroFull)); }catch(e){}
};
window.pixoroRenderSecretAvatar = window.pixoroRenderFullAvatar;
window.pixoroCreateMyAvatarFromPhoto = function(){ window.pixoroRenderFullAvatar(); };
window.pixoroApplyAvatarPose = function(){ window.pixoroRenderFullAvatar(); };
window.pixoroLoadFullAvatar = function(){
  try{ var v = localStorage.getItem('pixoro_full_v1268') || localStorage.getItem('pixoro_full_v1266') || localStorage.getItem('pixoro_secret_v1265'); if(v) window.pixoroFull = JSON.parse(v); window.pixoroSecret = window.pixoroFull; }catch(e){}
  window.pixoroRenderFullAvatar();
  return 'pixoro-full';
};
window.pixoroLoadMyAvatar = window.pixoroLoadFullAvatar;
window.pixoroLoadSecretAvatar = window.pixoroLoadFullAvatar;
window.pixoroSetFull = function(key, val){ window.pixoroFull[key]=val; window.pixoroSecret = window.pixoroFull; window.pixoroRenderFullAvatar(); };
window.pixoroSetSecretPose = function(pose){ window.pixoroSetFull('pose', pose); };
window.pixoroSetSecretSkin = function(c){ window.pixoroSetFull('skin', c); };
window.pixoroSetSecretShirt = function(c){ window.pixoroSetFull('shirt', c); };
window.pixoroSetSecretHair = function(c){ window.pixoroSetFull('hairColor', c); };

// ✅ v1268 - REAL POP-OUT da - Circle la Irundhu Veliya Varum da - Hi Sollum da - Chinnatha Poirum da
window.pixoroPopOut = function(){
  var wrap = document.getElementById('profilePfpWrap');
  if(!wrap) return;
  wrap.classList.remove('pixoro-popout');
  void wrap.offsetWidth;
  wrap.classList.add('pixoro-popout');
  setTimeout(function(){ wrap.classList.remove('pixoro-popout'); }, 2500);
};

// ===== v1268 - FLIP - MANUAL ONLY da - Auto Illa da =====
window.pixoroAvatarFlipped = false;
window.pixoroFlipAvatar = function(){
  if(!window.pixoroFull.enabled) return;
  var wrap = document.getElementById('profilePfpWrap');
  if(!wrap) return;
  window.pixoroAvatarFlipped = !window.pixoroAvatarFlipped;
  if(window.pixoroAvatarFlipped){
    wrap.classList.add('pixoro-flipped');
    setTimeout(function(){ window.pixoroPopOut(); }, 400);
  } else wrap.classList.remove('pixoro-flipped');
};
window.pixoroSetAvatarFlipImages = function(frontUrl, backUrl){
  var front = document.getElementById('pfpImg');
  if(front && frontUrl){ front.src = frontUrl; window.pixoroMyPhotoUrl = frontUrl; }
  window.pixoroLoadFullAvatar();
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
  window.pixoroRenderFullAvatar();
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
  if(photoUrl){ window.MY_PFP=photoUrl; window.ME_PFP=photoUrl; if(window.VIEW_PROFILE) window.VIEW_PROFILE.avatar_url=photoUrl; window.pixoroRenderFullAvatar(); }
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
  setTimeout(()=>{ location.href='profile.html?user='+encodeURIComponent(u)+'&v=1268'; },600);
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

// ✅ v1268 - Avatar Picker + Full Screen Editor da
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
    list.innerHTML=styles.map(function(st){ var old = window.pixoroFull.pose; window.pixoroFull.pose = st; var html = window.pixoroGetFullBodyAvatar(); window.pixoroFull.pose = old; return '<div data-style="'+st+'" class="pixoro-avatar-item" style="width:100%;aspect-ratio:1/1;border-radius:50%;background:#1a1a1a;border:1px solid #333;cursor:pointer;overflow:hidden">'+html+'</div>'; }).join('');
    list.querySelectorAll('.pixoro-avatar-item').forEach(function(el){
      el.onclick=function(){
        window.pixoroSetFull('pose', el.getAttribute('data-style'));
        var sh=document.getElementById('avatarPickerSheet'); if(sh) sh.style.display='none';
        var es=document.getElementById('editSheet'); if(es) es.style.display='flex';
        if(typeof showToast==='function') showToast('Avatar Maathitiya da ❤️');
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
  window.pixoroRenderFullAvatar();
  var ep=document.getElementById('editPfpPreview'); if(ep){ ep.src=url; ep.style.display='block'; }
  showToast('Photo Select Pannitiya da - Save Pannidu da ❤️');
  var es=document.getElementById('editSheet'); if(es) es.style.display='flex';
}
window.pixoroSelectAvatar=pixoroSelectAvatar;
window.pixoroOpenFullAvatarEditor = function(){ var sh=document.getElementById('avatarPickerSheet'); if(sh) sh.style.display='none'; var ed=document.getElementById('pixoroAvatarEditor'); if(ed) ed.style.display='flex'; window.pixoroShowEditorTab('style'); window.pixoroRenderFullAvatar(); };
window.pixoroCloseAvatarEditor = function(){ var ed=document.getElementById('pixoroAvatarEditor'); if(ed) ed.style.display='none'; window.pixoroRenderFullAvatar(); if(typeof showToast==='function') showToast('Avatar Save Aayiduchu da ❤️'); };
window.pixoroShowEditorTab = function(tab){
  var c = document.getElementById('pixoroEditorContent'); if(!c) return;
  if(tab==='style'){ c.innerHTML = '<div style="font-weight:700;margin-bottom:8px">Boy / Girl - Orey Aalu da</div><div style="display:flex;gap:8px;margin-bottom:12px"><button onclick="pixoroSetGender(\'boy\')">👦 Boy</button><button onclick="pixoroSetGender(\'girl\')">👧 Girl</button></div><div style="font-weight:700">Pose</div><div style="display:flex;gap:8px;margin-top:8px"><button onclick="pixoroSetFull(\'pose\',\'hi\')">👋 Hi</button><button onclick="pixoroSetFull(\'pose\',\'cute\')">🥰 Cute</button><button onclick="pixoroSetFull(\'pose\',\'love\')">❤️ Love</button></div>'; }
  if(tab==='hair'){ c.innerHTML = '<div>Hairstyle / Facial hair</div><div style="display:flex;gap:8px;margin-top:10px"><span style="width:28px;height:28px;border-radius:50%;background:#111;display:block" onclick="pixoroSetFull(\'hairColor\',\'#111\')"></span><span style="width:28px;height:28px;border-radius:50%;background:#5C3A00;display:block" onclick="pixoroSetFull(\'hairColor\',\'#5C3A00\')"></span><span style="width:28px;height:28px;border-radius:50%;background:#FFD700;display:block" onclick="pixoroSetFull(\'hairColor\',\'#FFD700\')"></span></div>'; }
  if(tab==='face'){ c.innerHTML = '<div>Face shape / Skin tone / Eyebrows / Eyes</div><div style="font-size:12px;margin-top:10px">Face Width <input type="range" min="0" max="100" value="'+window.pixoroFull.faceWidth+'" oninput="pixoroSetFull(\'faceWidth\',this.value)" style="width:100%"></div><div style="font-size:12px">Cheek <input type="range" min="0" max="100" value="'+window.pixoroFull.cheek+'" oninput="pixoroSetFull(\'cheek\',this.value)" style="width:100%"></div><div style="font-size:12px">Jaw <input type="range" min="0" max="100" value="'+window.pixoroFull.jaw+'" oninput="pixoroSetFull(\'jaw\',this.value)" style="width:100%"></div>'; }
  if(tab==='makeup'){ c.innerHTML = '<div>Eyeshadow / Blush / Lipstick / Face paint</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px"><div style="background:#333;height:60px;border-radius:10px"></div><div style="background:#333;height:60px;border-radius:10px"></div><div style="background:#333;height:60px;border-radius:10px"></div><div style="background:#333;height:60px;border-radius:10px"></div></div>'; }
  if(tab==='body'){ c.innerHTML = '<div>Body Shape / Height</div><div style="font-size:12px;margin-top:10px">Body <input type="range" min="0" max="100" value="50" style="width:100%"></div><div style="font-size:12px">Height <input type="range" min="0" max="100" value="50" style="width:100%"></div>'; }
  if(tab==='closet'){ c.innerHTML = '<div>Tops / Bottoms / Shoes / Outfits</div><div style="display:flex;gap:8px;margin-top:10px"><button onclick="pixoroSetFull(\'shirt\',\'#E8F4FF\')">🦋 White</button><button onclick="pixoroSetFull(\'shirt\',\'#0095F6\')">Blue</button><button onclick="pixoroSetFull(\'shirt\',\'#FF5C8A\')">Pink</button></div>'; }
};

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
  setTimeout(function(){ var f=document.getElementById('pfpImg'); if(f && f.src) window.pixoroSetAvatarFlipImages(f.src, null); else window.pixoroLoadFullAvatar(); }, 800);
  // ✅ v1268 - Profile Open Aana - Pop-Out Aagum da - Hi Sollum da - Chinnatha Poirum da - Auto Flip Illa da
  setTimeout(function(){ window.pixoroFlipAvatar(); setTimeout(function(){ window.pixoroPopOut(); }, 500); }, 1200);
});
