// ===== PIXORO AVATAR EDITOR - v1302 - BODY FACE EYE LEG BOX da =====
window.pixoroFull = { enabled:true, gender:'girl', skin:'#F1C27D', hairStyle:'puff', hairColor:'#3A2415', lips:'smile', pose:'stand', shirtStyle:'dress', shirtColor:'#FFFFFF', pantsStyle:'skirt', pantsColor:'#FF8FAB', shoes:'#111111', bg:'linear-gradient(180deg,#FFC0D6,#FF8FAB)', accessory:'none', expression:'happy', bodyType:'slim', beard:'none', watch:'none' };
window._pixoroHiPlayed=false; window._pixoroHiTimer=null; window._pixoroCurrentZoom='full';
window._pixoroHistory=[]; window._pixoroFuture=[];

window.pixoroPushHistory=function(){ try{ window._pixoroHistory.push(JSON.stringify(window.pixoroFull)); if(window._pixoroHistory.length>25) window._pixoroHistory.shift(); window._pixoroFuture=[]; }catch(e){} };
window.pixoroUndo=function(){ if(!window._pixoroHistory.length) return; window._pixoroFuture.push(JSON.stringify(window.pixoroFull)); try{ window.pixoroFull=JSON.parse(window._pixoroHistory.pop()); }catch(e){} window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };
window.pixoroRedo=function(){ if(!window._pixoroFuture.length) return; window._pixoroHistory.push(JSON.stringify(window.pixoroFull)); try{ window.pixoroFull=JSON.parse(window._pixoroFuture.pop()); }catch(e){} window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };
window.pixoroRotateCamera=function(d){ if(window.Pixoro3D) window.Pixoro3D.rotate(d); };
window.pixoroZoomCamera=function(d){ if(window._pixoro3DZoom) window._pixoro3DZoom(d); };
window.pixoroResetAvatar=function(){ window.pixoroPushHistory(); window.pixoroFull={enabled:true,gender:'girl',skin:'#F1C27D',hairStyle:'puff',hairColor:'#3A2415',lips:'smile',pose:'stand',shirtStyle:'dress',shirtColor:'#FFFFFF',pantsStyle:'skirt',pantsColor:'#FF8FAB',shoes:'#111111',bg:'linear-gradient(180deg,#FFC0D6,#FF8FAB)',accessory:'none',expression:'happy',bodyType:'slim',beard:'none',watch:'none'}; if(window._pixoro3DSetPose) window._pixoro3DSetPose('stand'); window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };

window.pixoroPlayHiOnce=function(){ if(window._pixoroHiPlayed) return; window._pixoroHiPlayed=true; window.pixoroFull.pose='hi'; if(window._pixoro3DSetPose) window._pixoro3DSetPose('hi'); clearTimeout(window._pixoroHiTimer); window._pixoroHiTimer=setTimeout(function(){ if(window.pixoroFull.pose==='hi'){ window.pixoroFull.pose='stand'; if(window._pixoro3DSetPose) window._pixoro3DSetPose('stand'); } },2500); };
window.pixoroAfterChangeHi=function(){ window._pixoroHiPlayed=false; window.pixoroPlayHiOnce(); };
window.pixoroSetGender=function(g){ window.pixoroPushHistory(); window.pixoroFull.gender=g; if(g==='boy'){ window.pixoroFull.hairStyle='short'; window.pixoroFull.shirtStyle='tee'; window.pixoroFull.pantsStyle='pant'; window.pixoroFull.pantsColor='#222222'; } else { window.pixoroFull.hairStyle='puff'; window.pixoroFull.shirtStyle='dress'; window.pixoroFull.pantsStyle='skirt'; window.pixoroFull.pantsColor='#FF8FAB'; } window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetHairStyle=function(s){ window.pixoroPushHistory(); window.pixoroFull.hairStyle=s; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetHairColor=function(c){ window.pixoroPushHistory(); window.pixoroFull.hairColor=c; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetFull=function(k,v){ window.pixoroPushHistory(); window.pixoroFull[k]=v; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetPose=function(p){ window.pixoroFull.pose=p; if(window._pixoro3DSetPose) window._pixoro3DSetPose(p); };
window.pixoroSaveLocal=function(){ try{ localStorage.setItem('pixoro_full_v1302',JSON.stringify(window.pixoroFull)); localStorage.setItem('pixoro_full_v1301',JSON.stringify(window.pixoroFull)); }catch(e){} };
window.pixoroVoiceLipSync=function(){ window.pixoroSetPose('hi'); };
window.pixoroPhotoImport=function(ev){ var f=ev.target.files&&ev.target.files[0]; if(!f) return; var r=new FileReader(); r.onload=function(e){ window.MY_PFP=e.target.result; window.pixoroSaveLocal(); }; r.readAsDataURL(f); };

window.pixoroGetHumanAvatar=function(a,outside,zoomMode){
  a=Object.assign({},window.pixoroFull,a||{});
  var vb = zoomMode==='face' ? '55 -5 110 110' : zoomMode==='hair' ? '45 -10 130 130' : zoomMode==='leg' ? '50 180 120 180' : '0 0 220 360';
  return '<svg viewBox="'+vb+'" width="100%" height="100%" style="display:block;background:'+(a.bg||'#FF8FAB')+'"><ellipse cx="110" cy="52" rx="42" ry="44" fill="'+a.skin+'"/><path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+a.hairColor+'"/><ellipse cx="94" cy="52" rx="4" ry="5" fill="#111"/><ellipse cx="126" cy="52" rx="4" ry="5" fill="#111"/><path d="M96 74 Q110 84 124 74" stroke="#8A3A3A" stroke-width="2.5" fill="none"/><path d="M74 108 L146 108 L148 214 L72 214 Z" fill="'+a.shirtColor+'"/><path d="M96 214 L112 214 L110 330 L98 330 Z M112 214 L128 214 L126 330 L114 330 Z" fill="'+(a.gender==='girl'?a.skin:a.pantsColor)+'"/></svg>';
};
window.pixoroGetFullBodyAvatar=window.pixoroGetHumanAvatar;
window.pixoroRenderFullAvatar=function(){ var bg=document.getElementById('pixoroBgBox'); if(bg) bg.style.background=window.pixoroFull.bg; var v=document.getElementById('pixoro3dViewer'); if(v) v.style.background=window.pixoroFull.bg; };
window.pixoroShowBehindAvatar=function(){}; window.pixoroRenderEditTwoPhotos=function(){};
window.pixoroBox=function(override,onclick,zoomMode){ var tmp=Object.assign({},window.pixoroFull,override||{}); return '<div class="pixoro-mini-box" onclick="'+onclick+'"><div class="pixoro-mini-box-top">'+window.pixoroGetHumanAvatar(tmp,true,zoomMode||'full')+'</div></div>'; };

window.pixoroShowEditorTab=function(tab){
  document.querySelectorAll('.pixoro-tab').forEach(function(b){ b.classList.remove('active'); if(b.getAttribute('onclick')&&b.getAttribute('onclick').includes(tab)) b.classList.add('active'); });
  if(window.pixoroZoomPart) window.pixoroZoomPart(tab);
  var c=document.getElementById('pixoroEditorContent'); if(!c) return;
  var grid=function(arr){ return '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:4px 0">'+arr.join('')+'</div>'; };
  if(tab==='style'||tab==='body') c.innerHTML=grid([window.pixoroBox({gender:'boy'},"pixoroSetGender('boy')",'full'),window.pixoroBox({gender:'girl'},"pixoroSetGender('girl')",'full'),window.pixoroBox({gender:'boy',shirtColor:'#0095F6'},"pixoroSetGender('boy')",'full'),window.pixoroBox({gender:'girl',shirtColor:'#FF8FAB'},"pixoroSetGender('girl')",'full')]);
  else if(tab==='hair') c.innerHTML=grid(['#1A1A1A','#3A2415','#FFD700','#FF6B6B','#0095F6','#FF8FAB','#888','#00C853'].map(function(col){ return window.pixoroBox({hairColor:col},"pixoroSetHairColor('"+col+"')",'hair'); }));
  else if(tab==='face'||tab==='makeup') c.innerHTML=grid(['#F1C27D','#E8B88A','#C68642','#8D5524','#FFDAB9','#A0522D','#FFE0BD','#FF8FAB'].map(function(s){ return window.pixoroBox({skin:s},"pixoroSetFull('skin','"+s+"')",'face'); }));
  else if(tab==='closet') c.innerHTML=grid(['#0095F6','#FF8FAB','#FFFFFF','#111111','#FFD700','#00C853','#FF6B00','#8E24AA'].map(function(col){ return window.pixoroBox({shirtColor:col},"pixoroSetFull('shirtColor','"+col+"')",'full'); }));
  else if(tab==='accessories') c.innerHTML=grid([window.pixoroBox({accessory:'glasses'},"pixoroSetFull('accessory','glasses')",'face'),window.pixoroBox({accessory:'cap'},"pixoroSetFull('accessory','cap')",'face'),window.pixoroBox({watch:'watch'},"pixoroSetFull('watch','watch')",'full'),window.pixoroBox({accessory:'none'},"pixoroSetFull('accessory','none')",'full')]);
  else if(tab==='pose'||tab==='animations') c.innerHTML=grid([window.pixoroBox({pose:'hi'},"pixoroSetPose('hi')",'full'),window.pixoroBox({pose:'wave'},"pixoroSetPose('bye')",'full'),window.pixoroBox({pose:'stand'},"pixoroSetPose('stand')",'full'),window.pixoroBox({pose:'dance'},"pixoroSetPose('dance')",'full')]);
  else if(tab==='bg') c.innerHTML=grid(['linear-gradient(180deg,#FFC0D6,#FF8FAB)','#111111','linear-gradient(180deg,#00E5FF,#2B3FE0)','#00C853'].map(function(col){ return window.pixoroBox({bg:col},"pixoroSetFull('bg','"+col+"')",'full'); }));
  else c.innerHTML=grid([window.pixoroBox({pantsColor:'#222222'},"pixoroSetFull('pantsColor','#222222')",'leg'),window.pixoroBox({pantsColor:'#0095F6'},"pixoroSetFull('pantsColor','#0095F6')",'leg'),window.pixoroBox({pantsColor:'#FF8FAB'},"pixoroSetFull('pantsColor','#FF8FAB')",'leg'),window.pixoroBox({pantsColor:'#FFFFFF'},"pixoroSetFull('pantsColor','#FFFFFF')",'leg')]);
};
window.pixoroSaveAvatarEditor=function(){ window.pixoroSaveLocal(); location.href='profile.html'; };
window.pixoroProfilePfpClick=function(){}; window.pixoroFlipAvatar=function(){}; window.pixoroPopOut=function(){};

document.addEventListener('DOMContentLoaded',function(){
  try{ var v=localStorage.getItem('pixoro_full_v1302')||localStorage.getItem('pixoro_full_v1301'); if(v) window.pixoroFull=Object.assign(window.pixoroFull,JSON.parse(v)); }catch(e){}
  window.pixoroRenderFullAvatar();
  window.pixoroShowEditorTab('body');
  setTimeout(function(){ window.pixoroPlayHiOnce(); },600);
});
