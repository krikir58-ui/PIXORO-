// ===== PIXORO PROFILE-EDIT - v1131 - BIO EMPTY + NO FORCE + SERVER SYNC da =====
let pixoroSelectedPfpFile=null, pixoroCropFile=null;
let cropX=0, cropY=0, cropScale=1, cropDragging=false;
let cropStartX=0, cropStartY=0, cropOrigX=0, cropOrigY=0;
let cropImgEl=null;

function openEditSheet(){
  if(!window.VIEW_PROFILE || String(window.VIEW_PROFILE.id)!==String(window.ME_ID)) return;
  // ✅ v1131 - EDIT - Real Bio Dhaan da - Empty na Empty da - Naan Edhuvum Vaikka Maaten da
  document.getElementById('editName').value = window.VIEW_PROFILE.name || window.VIEW_PROFILE.full_name || window.VIEW_PROFILE.display_name || '';
  document.getElementById('editUsername').value = window.VIEW_USER || '';
  document.getElementById('editBio').value = window.VIEW_PROFILE.bio || '';
  document.getElementById('editLink').value = window.VIEW_PROFILE.link || window.VIEW_PROFILE.website || '';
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
  if(pixoroSelectedPfpFile){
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
  if(photoUrl){ window.MY_PFP=photoUrl; window.ME_PFP=photoUrl; }
  if(u!==window.ME_RAW){
    supa.from('posts').update({username:u}).eq('username', window.ME_RAW).then(()=>{});
    supa.from('stories').update({username:u}).eq('username', window.ME_RAW).then(()=>{});
  }
  // ✅ v1131 - Save Panna Odane - Local la Update Pannu da - Aprom Dhaan Redirect da
  if(window.VIEW_PROFILE){ window.VIEW_PROFILE.bio=b; window.VIEW_PROFILE.name=n; window.VIEW_PROFILE.full_name=n; window.VIEW_PROFILE.display_name=n; window.VIEW_PROFILE.username=u; window.VIEW_PROFILE.link=l; window.VIEW_PROFILE.website=l; }
  let _bioEl=document.getElementById('bioText'); if(_bioEl) _bioEl.innerText=b;
  let _dnEl=document.getElementById('displayName'); if(_dnEl) _dnEl.innerText=n;
  let _linkEl=document.getElementById('linkText'); if(_linkEl) _linkEl.innerText=l;
  try{ localStorage.removeItem('pixoro_bio'); }catch(e){}
  showToast('Server la save aayiduchu da ✅');
  pixoroSelectedPfpFile=null; pixoroCropFile=null;
  document.getElementById('editSheet').style.display='none';
  setTimeout(()=>{ location.href='profile.html?u='+user.id; },600);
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
function closeCrop(){ document.getElementById('cropOverlay').style.display='none'; }
window.closeCrop=closeCrop;
function resetCrop(){ cropX=0; cropY=0; cropScale=1; let z=document.getElementById('zoomRange'); if(z) z.value=1; updateCropTransform(); }
window.resetCrop=resetCrop;
function applyCrop(){
  let cropImg=document.getElementById('cropImg');
  if(!cropImg || !pixoroCropFile){ let ov=document.getElementById('cropOverlay'); if(ov) ov.style.display='none'; return; }
  let canvas=document.createElement('canvas'); let size=400; canvas.width=size; canvas.height=size;
  let ctx=canvas.getContext('2d'); let iw=cropImg.naturalWidth, ih=cropImg.naturalHeight; let s=Math.min(iw,ih); let sx=(iw-s)/2, sy=(ih-s)/2;
  ctx.drawImage(cropImg,sx,sy,s,s,0,0,size,size);
  canvas.toBlob((blob)=>{ if(blob){ pixoroSelectedPfpFile=new File([blob],'profile.jpg',{type:'image/jpeg'}); let ep=document.getElementById('editPfpPreview'); if(ep) ep.src=URL.createObjectURL(blob); } document.getElementById('cropOverlay').style.display='none'; document.getElementById('editSheet').style.display='flex'; },'image/jpeg',0.9);
}
window.applyCrop=applyCrop;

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
  if(_pfpInput) _pfpInput.addEventListener('change', e=>{ let f=e.target.files[0]; if(!f) return; pixoroCropFile=f; let r=new FileReader(); r.onload=ev=>{ openCrop(ev.target.result); let ep=document.getElementById('editPfpPreview'); if(ep) ep.src=ev.target.result; }; r.readAsDataURL(f); });
});
