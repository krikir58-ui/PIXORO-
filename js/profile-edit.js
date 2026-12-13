// ===== PIXORO PROFILE-EDIT - v1277 - PHOTO ONLY da =====
let pixoroSelectedPfpFile=null, pixoroCropFile=null;
let cropX=0, cropY=0, cropScale=1, cropDragging=false;
let cropStartX=0, cropStartY=0, cropOrigX=0, cropOrigY=0;
let cropImgEl=null;
let pixoroMyPhotoUrl='';

window.pixoroProfilePfpClick=function(){ window.pixoroOpenPhotoPicker(); };
window.pixoroOpenAvatarPicker=function(){ window.pixoroOpenPhotoPicker(); };
window.pixoroOpenPhotoPicker=function(){
  var sh=document.getElementById('avatarPickerSheet'); if(sh) sh.style.display='none';
  var _pi=document.getElementById('pfpInput'); if(_pi) _pi.click();
};
window.pixoroGoAvatarEditor=function(){ window.pixoroOpenPhotoPicker(); };
window.pixoroOpenFullAvatarEditor=window.pixoroGoAvatarEditor;
window.pixoroShowBehindAvatar=function(){};
window.pixoroRenderFullAvatar=function(){};
window.pixoroLoadFullAvatar=function(){};
window.pixoroPopOut=function(){};
window.pixoroFlipAvatar=function(){};
window.pixoroSetAvatarFlipImages=function(frontUrl){
  var front=document.getElementById('pfpImg');
  if(front&&frontUrl){front.src=frontUrl; window.pixoroMyPhotoUrl=frontUrl;}
};

function openEditSheet(){
  if(!window.VIEW_PROFILE||String(window.VIEW_PROFILE.id)!==String(window.ME_ID)) return;
  document.getElementById('editName').value=window.VIEW_PROFILE.name||window.VIEW_PROFILE.full_name||window.VIEW_PROFILE.display_name||'';
  document.getElementById('editUsername').value=window.VIEW_USER||'';
  document.getElementById('editBio').value=window.VIEW_PROFILE.bio||'';
  document.getElementById('editLink').value=window.VIEW_PROFILE.link||window.VIEW_PROFILE.website||'';
  var _curPfp=window.VIEW_PROFILE.avatar_url||window.VIEW_PROFILE.profile_pic||window.VIEW_PROFILE.photo_url||window.MY_PFP||window.ME_PFP||'';
  window.pixoroMyPhotoUrl=_curPfp;
  var _ep=document.getElementById('editPfpPreview');
  if(_ep){ if(_curPfp){_ep.src=_curPfp;_ep.style.display='block';}else{_ep.src='';_ep.style.display='none';} }
  pixoroSelectedPfpFile=null; pixoroCropFile=null;
  var _pi=document.getElementById('pfpInput'); if(_pi)_pi.value='';
  document.getElementById('editSheet').style.display='flex';
}
window.openEditSheet=openEditSheet;

async function saveEdit(btn){
  let supa=(typeof pixoroProfileGetSupa==='function')?pixoroProfileGetSupa():null;
  if(!supa) return showToast('Konjam wait pannu da');
  let saveBtn=btn||document.querySelector('.saveBtn');
  if(saveBtn){saveBtn.disabled=true; saveBtn.innerText='Saving...';}
  try{
    let {data:{user}}=await supa.auth.getUser();
    if(!user){ showToast('Login pannu da'); return; }
    let n=document.getElementById('editName').value.trim();
    let u=(typeof cleanUser==='function')?cleanUser(document.getElementById('editUsername').value.trim()):document.getElementById('editUsername').value.trim();
    let b=document.getElementById('editBio').value;
    let l=document.getElementById('editLink').value.trim();
    if(!u){ showToast('Username podu da'); return; }
    let photoUrl=null;
    if(pixoroSelectedPfpFile){
      let fileName=user.id+'/'+Date.now()+'_profile.jpg';
      let {error:upErr}=await supa.storage.from('avatars').upload(fileName,pixoroSelectedPfpFile,{upsert:true,contentType:'image/jpeg'});
      if(upErr){ showToast('Photo upload aagala da'); return; }
      let {data}=supa.storage.from('avatars').getPublicUrl(fileName);
      photoUrl=data.publicUrl;
    }
    let base={username:u,bio:b,name:n,full_name:n,display_name:n,link:l,website:l};
    if(photoUrl){base.avatar_url=photoUrl;base.profile_pic=photoUrl;base.photo_url=photoUrl;}
    let {error:e1}=await supa.from('profiles').update(base).eq('id',user.id);
    if(e1){ showToast('Save aagala da'); return; }
    if(photoUrl){window.MY_PFP=photoUrl;window.ME_PFP=photoUrl;if(window.VIEW_PROFILE)window.VIEW_PROFILE.avatar_url=photoUrl;}
    if(u!==window.ME_RAW){supa.from('posts').update({username:u}).eq('username',window.ME_RAW).then(()=>{});supa.from('stories').update({username:u}).eq('username',window.ME_RAW).then(()=>{});}
    if(window.VIEW_PROFILE){window.VIEW_PROFILE.bio=b;window.VIEW_PROFILE.name=n;window.VIEW_PROFILE.full_name=n;window.VIEW_PROFILE.display_name=n;window.VIEW_PROFILE.username=u;window.VIEW_PROFILE.link=l;window.VIEW_PROFILE.website=l;}
    let _bioEl=document.getElementById('bioText'); if(_bioEl)_bioEl.innerText=b;
    let _dnEl=document.getElementById('displayName'); if(_dnEl)_dnEl.innerText=n;
    let _linkEl=document.getElementById('linkText'); if(_linkEl)_linkEl.innerText=l;
    if(photoUrl){let _pfpEl=document.getElementById('pfpImg'); if(_pfpEl){_pfpEl.src=photoUrl;_pfpEl.style.display='block';} try{localStorage.setItem('pixoro_avatar_'+user.id,photoUrl);}catch(e){}}
    try{localStorage.removeItem('pixoro_bio');}catch(e){}
    showToast('Save aayiduchu da ✅');
    pixoroSelectedPfpFile=null; pixoroCropFile=null;
    document.getElementById('editSheet').style.display='none';
    setTimeout(()=>{location.href='profile.html?user='+encodeURIComponent(u)+'&v=1277';},600);
  }catch(e){
    showToast('Save aagala da');
  }finally{
    if(saveBtn){saveBtn.disabled=false; saveBtn.innerText='Save';}
  }
}
window.saveEdit=saveEdit;

function updateCropTransform(){if(!cropImgEl)return;cropImgEl.style.transform=`translate(-50%,-50%) translate(${cropX}px,${cropY}px) scale(${cropScale})`;}
function openCrop(src){
  cropX=0;cropY=0;cropScale=1;
  let zr=document.getElementById('zoomRange'); if(zr)zr.value=1;
  cropImgEl=document.getElementById('cropImg');
  if(cropImgEl){cropImgEl.src=src;cropImgEl.onload=()=>{let w=cropImgEl.naturalWidth,h=cropImgEl.naturalHeight;if(w>h){cropImgEl.style.width='auto';cropImgEl.style.height='280px';}else{cropImgEl.style.width='280px';cropImgEl.style.height='auto';}updateCropTransform();};}
  document.getElementById('cropOverlay').style.display='flex';
  document.getElementById('editSheet').style.display='none';
}
function closeCrop(){document.getElementById('cropOverlay').style.display='none';document.getElementById('editSheet').style.display='flex';}
window.closeCrop=closeCrop;
function resetCrop(){cropX=0;cropY=0;cropScale=1;let z=document.getElementById('zoomRange');if(z)z.value=1;updateCropTransform();}
window.resetCrop=resetCrop;
function applyCrop(){
  let cropImg=document.getElementById('cropImg');
  if(!cropImg||!pixoroCropFile){let ov=document.getElementById('cropOverlay');if(ov)ov.style.display='none';document.getElementById('editSheet').style.display='flex';return;}
  let canvas=document.createElement('canvas');let size=400;canvas.width=size;canvas.height=size;
  let ctx=canvas.getContext('2d');
  let iw=cropImg.naturalWidth,ih=cropImg.naturalHeight;
  let dispW=cropImg.clientWidth||280,dispH=cropImg.clientHeight||280;
  let scaleX=iw/dispW,scaleY=ih/dispH;
  let s=Math.min(iw,ih);
  let cx=iw/2-(cropX*scaleX/cropScale);
  let cy=ih/2-(cropY*scaleY/cropScale);
  let cropSize=s/cropScale;
  let sx=cx-cropSize/2,sy=cy-cropSize/2;
  sx=Math.max(0,Math.min(iw-cropSize,sx));sy=Math.max(0,Math.min(ih-cropSize,sy));
  ctx.drawImage(cropImg,sx,sy,cropSize,cropSize,0,0,size,size);
  canvas.toBlob((blob)=>{if(blob){pixoroSelectedPfpFile=new File([blob],'profile.jpg',{type:'image/jpeg'});let ep=document.getElementById('editPfpPreview');if(ep){ep.src=URL.createObjectURL(blob);ep.style.display='block';}}document.getElementById('cropOverlay').style.display='none';document.getElementById('editSheet').style.display='flex';},'image/jpeg',0.9);
}
window.applyCrop=applyCrop;

document.addEventListener('DOMContentLoaded',function(){
  let _zr=document.getElementById('zoomRange');
  if(_zr)_zr.addEventListener('input',e=>{cropScale=parseFloat(e.target.value);updateCropTransform();});
  let circle=document.getElementById('cropCircle');
  if(circle){
    circle.addEventListener('pointerdown',e=>{cropDragging=true;cropStartX=e.clientX;cropStartY=e.clientY;cropOrigX=cropX;cropOrigY=cropY;circle.setPointerCapture(e.pointerId);});
    circle.addEventListener('pointermove',e=>{if(!cropDragging)return;cropX=cropOrigX+(e.clientX-cropStartX);cropY=cropOrigY+(e.clientY-cropStartY);cropX=Math.max(-100,Math.min(100,cropX));cropY=Math.max(-100,Math.min(100,cropY));updateCropTransform();});
    circle.addEventListener('pointerup',()=>cropDragging=false);
  }
  let _pfpInput=document.getElementById('pfpInput');
  if(_pfpInput)_pfpInput.addEventListener('change',e=>{let f=e.target.files[0];if(!f)return;pixoroCropFile=f;let r=new FileReader();r.onload=ev=>{openCrop(ev.target.result);};r.readAsDataURL(f);});
  setTimeout(function(){var f=document.getElementById('pfpImg');if(f&&f.src)window.pixoroSetAvatarFlipImages(f.src);},800);
});
