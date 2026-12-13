// ===== PIXORO AVATAR EDITOR - v1301 - 3D CLEAN da =====
window.pixoroFull = { enabled:true, gender:'girl', skin:'#F1C27D', hairStyle:'puff', hairColor:'#3A2415', lips:'smile', pose:'stand', shirtStyle:'dress', shirtColor:'#FFFFFF', pantsStyle:'skirt', pantsColor:'#FF8FAB', shoes:'#111111', bg:'linear-gradient(180deg,#FFC0D6,#FF8FAB)', accessory:'none', expression:'happy', bodyType:'slim', beard:'none', watch:'none' };
window._pixoroHiPlayed=false; window._pixoroHiTimer=null; window._pixoroCurrentZoom='full';
window._pixoroHistory=[]; window._pixoroFuture=[]; window._pixoroZoomLevel=1; window._pixoroRotate=0;

window.pixoroPushHistory=function(){ try{ window._pixoroHistory.push(JSON.stringify(window.pixoroFull)); if(window._pixoroHistory.length>25) window._pixoroHistory.shift(); window._pixoroFuture=[]; }catch(e){} };
window.pixoroUndo=function(){ if(!window._pixoroHistory.length) return; window._pixoroFuture.push(JSON.stringify(window.pixoroFull)); try{ window.pixoroFull=JSON.parse(window._pixoroHistory.pop()); }catch(e){} window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };
window.pixoroRedo=function(){ if(!window._pixoroFuture.length) return; window._pixoroHistory.push(JSON.stringify(window.pixoroFull)); try{ window.pixoroFull=JSON.parse(window._pixoroFuture.pop()); }catch(e){} window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };

window.pixoroRotateCamera=function(d){ if(window.Pixoro3D) window.Pixoro3D.rotate(d); };
window.pixoroZoomCamera=function(d){ if(window._pixoro3DZoom) window._pixoro3DZoom(d); };
window.pixoroResetAvatar=function(){ window.pixoroPushHistory(); window.pixoroFull={enabled:true,gender:'girl',skin:'#F1C27D',hairStyle:'puff',hairColor:'#3A2415',lips:'smile',pose:'stand',shirtStyle:'dress',shirtColor:'#FFFFFF',pantsStyle:'skirt',pantsColor:'#FF8FAB',shoes:'#111111',bg:'linear-gradient(180deg,#FFC0D6,#FF8FAB)',accessory:'none',expression:'happy',bodyType:'slim',beard:'none',watch:'none'}; if(window._pixoro3DSetPose) window._pixoro3DSetPose('stand'); window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };

window.pixoroPlayHiOnce=function(){ if(window._pixoroHiPlayed) return; window._pixoroHiPlayed=true; window.pixoroFull.pose='hi'; if(window._pixoro3DSetPose) window._pixoro3DSetPose('hi'); clearTimeout(window._pixoroHiTimer); window._pixoroHiTimer=setTimeout(function(){ if(window.pixoroFull.pose==='hi'){ window.pixoroFull.pose='stand'; if(window._pixoro3DSetPose) window._pixoro3DSetPose('stand'); } },2500); };
window.pixoroAfterChangeHi=function(){ window._pixoroHiPlayed=false; window.pixoroPlayHiOnce(); };

window.pixoroSetGender=function(g){ window.pixoroPushHistory(); window.pixoroFull.gender=g; if(g==='boy'){ window.pixoroFull.hairStyle='short'; window.pixoroFull.hairColor='#1A1A1A'; window.pixoroFull.shirtStyle='tee'; window.pixoroFull.shirtColor='#FFFFFF'; window.pixoroFull.pantsStyle='pant'; window.pixoroFull.pantsColor='#222222'; window.pixoroFull.skin='#E8B88A'; } if(g==='girl'){ window.pixoroFull.hairStyle='puff'; window.pixoroFull.hairColor='#3A2415'; window.pixoroFull.shirtStyle='dress'; window.pixoroFull.shirtColor='#FFFFFF'; window.pixoroFull.pantsStyle='skirt'; window.pixoroFull.pantsColor='#FF8FAB'; window.pixoroFull.skin='#F1C27D'; } window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetHairStyle=function(s){ window.pixoroPushHistory(); window.pixoroFull.hairStyle=s; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetHairColor=function(c){ window.pixoroPushHistory(); window.pixoroFull.hairColor=c; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetFull=function(k,v){ window.pixoroPushHistory(); window.pixoroFull[k]=v; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetPose=function(p){ window.pixoroFull.pose=p; if(window._pixoro3DSetPose) window._pixoro3DSetPose(p); };
window.pixoroSaveLocal=function(){ try{ var s=JSON.stringify(window.pixoroFull); localStorage.setItem('pixoro_full_v1301',s); localStorage.setItem('pixoro_full_v1283',s); localStorage.setItem('pixoro_avatar_behind_photo','1'); }catch(e){} };
window.pixoroVoiceLipSync=function(){ window.pixoroSetPose('hi'); };
window.pixoroPhotoImport=function(ev){ var f=ev.target.files&&ev.target.files[0]; if(!f) return; var r=new FileReader(); r.onload=function(e){ window.pixoroMyPhotoUrl=e.target.result; window.MY_PFP=e.target.result; window.pixoroSaveLocal(); }; r.readAsDataURL(f); };

window.pixoroGetHumanAvatar=function(a,outside,zoomMode){ return ''; };
window.pixoroGetFullBodyAvatar=window.pixoroGetHumanAvatar;
window.pixoroRenderFullAvatar=function(){
  var bg=document.getElementById('pixoroBgBox'); if(bg&&window.pixoroFull.bg) bg.style.background=window.pixoroFull.bg;
  var viewer=document.getElementById('pixoro3dViewer'); if(viewer&&window.pixoroFull.bg) viewer.style.background=window.pixoroFull.bg;
};
window.pixoroShowBehindAvatar=function(){};
window.pixoroRenderEditTwoPhotos=function(){};
window.pixoroBox=function(){ return ''; };
window.pixoroShowEditorTab=function(tab){};
window.pixoroSaveAvatarEditor=function(){ window.pixoroSaveLocal(); location.href='profile.html'; };
window.pixoroProfilePfpClick=function(){ var w=document.getElementById('profilePfpWrap'); if(w) w.classList.toggle('pixoro-fullscreen'); };
window.pixoroFlipAvatar=function(){}; window.pixoroPopOut=function(){};

document.addEventListener('DOMContentLoaded',function(){
  try{ var v=localStorage.getItem('pixoro_full_v1301')||localStorage.getItem('pixoro_full_v1283'); if(v) window.pixoroFull=Object.assign(window.pixoroFull,JSON.parse(v)); }catch(e){}
  if(window.pixoroFull.pose==='hi') window.pixoroFull.pose='stand';
  var bg=document.getElementById('pixoroBgBox'); if(bg) bg.style.background=window.pixoroFull.bg||'#FF8FAB';
  window.pixoroRenderFullAvatar();
  setTimeout(function(){ window.pixoroPlayHiOnce(); },600);
});
