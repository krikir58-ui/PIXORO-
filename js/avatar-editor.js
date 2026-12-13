// ===== PIXORO AVATAR EDITOR - v1283 - ELLA OPTION da =====
// ✅ Undo / Redo da - Camera Rotate Zoom da - Thala Cut Illa da
// ✅ Hair Fade da - Face Beard da - Accessories Watch da
// ✅ Background Neon Studio Nature da - Voice Lip Sync da - Photo Import da
// ✅ Kai Viraloda da - Kaalu Knee oda da - Shoe Ottiya da
// ✅ Hi Oru Time Mattum da

window.pixoroFull = { enabled:true, gender:'girl', skin:'#F1C27D', hairStyle:'puff', hairColor:'#3A2415', lips:'smile', pose:'stand', shirtStyle:'dress', shirtColor:'#FFFFFF', pantsStyle:'skirt', pantsColor:'#FF8FAB', shoes:'#111111', bg:'linear-gradient(180deg,#FFC0D6,#FF8FAB)', accessory:'none', expression:'happy', bodyType:'slim', beard:'none', watch:'none' };
window._pixoroHiPlayed=false; window._pixoroHiTimer=null; window._pixoroCurrentZoom='full';
window._pixoroHistory=[]; window._pixoroFuture=[]; window._pixoroZoomLevel=1; window._pixoroRotate=0;

window.pixoroPushHistory=function(){ try{ window._pixoroHistory.push(JSON.stringify(window.pixoroFull)); if(window._pixoroHistory.length>25) window._pixoroHistory.shift(); window._pixoroFuture=[]; }catch(e){} };
window.pixoroUndo=function(){ if(!window._pixoroHistory.length) return; window._pixoroFuture.push(JSON.stringify(window.pixoroFull)); try{ window.pixoroFull=JSON.parse(window._pixoroHistory.pop()); }catch(e){} window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };
window.pixoroRedo=function(){ if(!window._pixoroFuture.length) return; window._pixoroHistory.push(JSON.stringify(window.pixoroFull)); try{ window.pixoroFull=JSON.parse(window._pixoroFuture.pop()); }catch(e){} window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };
window.pixoroRotateCamera=function(d){ window._pixoroRotate=(window._pixoroRotate||0)+d*45; var p=document.getElementById('pixoroFullPreview'); if(p) p.style.transform='rotateY('+window._pixoroRotate+'deg) scale('+(0.92*(window._pixoroZoomLevel||1))+')'; if(window.Pixoro3D) window.Pixoro3D.rotate(d); };
window.pixoroZoomCamera=function(d){ window._pixoroZoomLevel=Math.max(.6,Math.min(2.2,(window._pixoroZoomLevel||1)+d*.2)); var p=document.getElementById('pixoroFullPreview'); if(p) p.style.transform='rotateY('+(window._pixoroRotate||0)+'deg) scale('+(0.92*window._pixoroZoomLevel)+')'; };
window.pixoroResetAvatar=function(){ window.pixoroPushHistory(); window.pixoroFull={enabled:true,gender:'girl',skin:'#F1C27D',hairStyle:'puff',hairColor:'#3A2415',lips:'smile',pose:'stand',shirtStyle:'dress',shirtColor:'#FFFFFF',pantsStyle:'skirt',pantsColor:'#FF8FAB',shoes:'#111111',bg:'linear-gradient(180deg,#FFC0D6,#FF8FAB)',accessory:'none',expression:'happy',bodyType:'slim',beard:'none',watch:'none'}; window._pixoroZoomLevel=1; window._pixoroRotate=0; var p=document.getElementById('pixoroFullPreview'); if(p) p.style.transform='scale(0.92)'; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };

window.pixoroPlayHiOnce=function(){ if(window._pixoroHiPlayed) return; window._pixoroHiPlayed=true; window.pixoroFull.pose='hi'; window.pixoroRenderFullAvatar(); clearTimeout(window._pixoroHiTimer); window._pixoroHiTimer=setTimeout(function(){ if(window.pixoroFull.pose==='hi'){ window.pixoroFull.pose='stand'; window.pixoroRenderFullAvatar(); } },1800); };
window.pixoroAfterChangeHi=function(){ window._pixoroHiPlayed=false; window.pixoroPlayHiOnce(); };

window.pixoroSetGender=function(g){ window.pixoroPushHistory(); window.pixoroFull.gender=g; if(g==='boy'){ window.pixoroFull.hairStyle='short'; window.pixoroFull.hairColor='#1A1A1A'; window.pixoroFull.shirtStyle='tee'; window.pixoroFull.shirtColor='#FFFFFF'; window.pixoroFull.pantsStyle='pant'; window.pixoroFull.pantsColor='#222222'; window.pixoroFull.skin='#E8B88A'; } if(g==='girl'){ window.pixoroFull.hairStyle='puff'; window.pixoroFull.hairColor='#3A2415'; window.pixoroFull.shirtStyle='dress'; window.pixoroFull.shirtColor='#FFFFFF'; window.pixoroFull.pantsStyle='skirt'; window.pixoroFull.pantsColor='#FF8FAB'; window.pixoroFull.skin='#F1C27D'; } window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetHairStyle=function(s){ window.pixoroPushHistory(); window.pixoroFull.hairStyle=s; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetHairColor=function(c){ window.pixoroPushHistory(); window.pixoroFull.hairColor=c; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetFull=function(k,v){ window.pixoroPushHistory(); window.pixoroFull[k]=v; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetPose=function(p){ window.pixoroPushHistory(); window.pixoroFull.pose=p; if(p==='hi'){ window._pixoroHiPlayed=false; window.pixoroPlayHiOnce(); } else window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };
window.pixoroSaveLocal=function(){ try{ var s=JSON.stringify(window.pixoroFull); localStorage.setItem('pixoro_full_v1283',s); localStorage.setItem('pixoro_full_v1282',s); localStorage.setItem('pixoro_full_v1281',s); localStorage.setItem('pixoro_avatar_behind_photo','1'); }catch(e){} };
window.pixoroVoiceLipSync=function(){ var old=window.pixoroFull.pose; window.pixoroFull.pose='hi'; window.pixoroRenderFullAvatar(); var s=document.getElementById('pixoro3dStatus'); if(s) s.innerText='Pesuradhu Pola Lip Sync 🎤'; setTimeout(function(){ window.pixoroFull.pose=old==='hi'?'stand':old; window.pixoroRenderFullAvatar(); if(s) s.innerText='Avatar Ready da'; },2500); };
window.pixoroPhotoImport=function(ev){ var f=ev.target.files&&ev.target.files[0]; if(!f) return; var r=new FileReader(); r.onload=function(e){ window.pixoroMyPhotoUrl=e.target.result; window.MY_PFP=e.target.result; window.pixoroRenderEditTwoPhotos(); window.pixoroSaveLocal(); }; r.readAsDataURL(f); };

window.pixoroGetHumanAvatar=function(a,outside,zoomMode){
  a=Object.assign({},a||window.pixoroFull); if(outside) a.pose='stand';
  if(!a.bodyType) a.bodyType='slim'; if(!a.beard) a.beard='none'; if(!a.watch) a.watch='none';
  var H=a.hairColor;
  var hairs={
    short:'<path d="M68 30 C68 6 92 0 112 2 C136 4 150 20 148 44 C146 48 142 42 140 32 C132 16 108 14 94 18 C80 22 70 32 68 44 Z" fill="'+H+'"/>',
    long:'<path d="M64 18 C58 -2 90 -4 112 0 C136 4 154 20 152 58 L152 132 C152 137 144 137 144 127 L144 56 C144 30 130 18 112 18 C92 18 78 30 78 56 L78 132 C78 137 70 137 70 127 Z" fill="'+H+'"/>',
    puff:'<ellipse cx="110" cy="6" rx="36" ry="17" fill="'+H+'"/><path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+H+'"/><path d="M66 38 L66 110 C66 115 72 115 72 105 L72 38 Z" fill="'+H+'"/><path d="M150 38 L150 110 C150 115 144 115 144 105 L144 38 Z" fill="'+H+'"/>',
    ponytail:'<path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+H+'"/><path d="M148 28 C158 38 162 68 158 104 C156 114 148 114 148 104 C148 78 146 48 142 33 Z" fill="'+H+'"/>',
    bun:'<circle cx="110" cy="0" r="17" fill="'+H+'"/><path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+H+'"/>',
    braid:'<path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+H+'"/><path d="M70 58 L64 88 L72 93 L66 118 L76 123 L70 148 L80 153 L74 178 L86 183 L82 208 C82 213 90 213 90 208 L92 148 L88 118 L94 88 L90 58 Z" fill="'+H+'"/>',
    side:'<path d="M68 26 C68 6 92 0 112 2 C136 4 150 20 148 48 C146 52 140 46 138 36 C130 18 106 16 92 20 C78 24 68 34 66 48 Z" fill="'+H+'"/><path d="M140 38 L150 88 C152 98 144 98 142 88 L136 38 Z" fill="'+H+'"/>',
    curly:'<circle cx="78" cy="18" r="12" fill="'+H+'"/><circle cx="96" cy="8" r="14" fill="'+H+'"/><circle cx="118" cy="6" r="14" fill="'+H+'"/><circle cx="138" cy="16" r="12" fill="'+H+'"/><circle cx="146" cy="34" r="10" fill="'+H+'"/><path d="M68 28 C68 10 92 4 112 6 C134 8 150 22 148 46 C146 50 142 44 140 34 C132 18 108 16 94 20 C80 24 68 34 66 46 Z" fill="'+H+'"/>',
    buzz:'<path d="M72 26 C72 10 92 4 112 6 C132 8 146 20 144 40 C138 22 108 18 92 22 C80 26 72 34 72 44 Z" fill="'+H+'"/>',
    twoBun:'<circle cx="72" cy="4" r="13" fill="'+H+'"/><circle cx="148" cy="4" r="13" fill="'+H+'"/><path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+H+'"/>'
  };
  var hair=hairs[a.hairStyle]||hairs.puff;
  var isGirl=a.gender==='girl';
  var bw = a.bodyType==='gym' ? 12 : a.bodyType==='plus' ? 18 : 0;
  var legLx = 96-bw/2, legRx = 126+bw/2;
  var legs;
  if(isGirl){
    legs = '<path d="M'+legLx+' 208 L'+(legLx+4)+' 258 L'+(legLx+2)+' 318 L'+(legLx+12)+' 318 L'+(legLx+14)+' 258 L'+(legLx+14)+' 208 Z" fill="'+a.skin+'"/>'
         + '<path d="M112 208 L126 208 L124 258 L122 318 L112 318 L114 258 Z" fill="'+a.skin+'"/>'
         + '<ellipse cx="'+(legLx+8)+'" cy="262" rx="6" ry="8" fill="#000" opacity="0.06"/>'
         + '<ellipse cx="118" cy="262" rx="6" ry="8" fill="#000" opacity="0.06"/>';
  } else {
    legs = '<path d="M'+legLx+' 208 L'+(legLx-2)+' 330 L'+(legLx+14)+' 330 L112 208 Z" fill="'+a.pantsColor+'"/>'
         + '<path d="M110 208 L'+legRx+' 208 L'+legRx+' 330 L112 330 Z" fill="'+a.pantsColor+'"/>';
  }
  var shoes = '<g><path d="M'+(legLx-2)+' 318 L'+(legLx+14)+' 318 L'+(legLx+16)+' 330 L'+(legLx+18)+' 338 L'+(legLx-4)+' 338 Q'+(legLx-6)+' 328 '+(legLx-2)+' 318 Z" fill="'+a.shoes+'"/>'
            + '<path d="M110 318 L126 318 L128 330 L130 338 L108 338 Q106 328 110 318 Z" fill="'+a.shoes+'"/>'
            + '<path d="M'+(legLx-4)+' 338 L'+(legLx+18)+' 338 L'+(legLx+18)+' 342 L'+(legLx-4)+' 342 Z" fill="#fff" opacity="0.9"/>'
            + '<path d="M108 338 L130 338 L130 342 L108 342 Z" fill="#fff" opacity="0.9"/></g>';
  var shirt;
  if(a.shirtStyle==='dress'){ shirt='<path d="M'+(74-bw)+' 108 C78 100 92 94 110 94 C128 94 142 100 '+(146+bw)+' 108 L'+(150+bw)+' 124 L144 126 L'+(146+bw)+' 210 L'+(74-bw)+' 210 L76 126 L'+(70-bw)+' 124 Z" fill="'+a.shirtColor+'"/><path d="M74 210 L146 210 L154 248 L66 248 Z" fill="'+a.pantsColor+'"/>'; }
  else if(a.shirtStyle==='hoodie'){ shirt='<path d="M'+(72-bw)+' 108 C76 98 92 92 110 92 C128 92 144 98 '+(148+bw)+' 108 L152 130 L144 134 L146 214 L74 214 L76 134 L'+(68-bw)+' 130 Z" fill="'+a.shirtColor+'"/>'; }
  else { shirt='<path d="M'+(72-bw)+' 108 C76 98 92 92 110 92 C128 92 144 98 '+(148+bw)+' 108 L156 128 L146 134 L148 214 L72 214 L74 134 L'+(64-bw)+' 128 Z" fill="'+a.shirtColor+'"/>'; }
  var pose=a.pose||'stand';
  var leftHand = '<g><path d="M'+(72-bw)+' 118 C60 134 54 152 56 168 L62 190 L70 192 L76 168 L80 140 L82 122 Z" fill="'+a.skin+'"/><path d="M58 188 L60 202 M64 192 L64 206 M70 192 L72 204" stroke="'+a.skin+'" stroke-width="4" stroke-linecap="round"/></g>';
  var rightArm;
  if(!outside && (pose==='hi'||pose==='wave')){
    rightArm = '<g class="pixoro-arm-hi"><path d="M'+(148+bw)+' 118 C158 100 166 84 172 70 L180 74 L166 118 L156 124 Z" fill="'+a.skin+'"/><path d="M172 68 L170 52 M177 64 L177 48 M182 68 L186 54" stroke="'+a.skin+'" stroke-width="4" stroke-linecap="round"/><circle cx="176" cy="66" r="7" fill="'+a.skin+'"/></g>';
  } else {
    rightArm = '<g><path d="M'+(148+bw)+' 118 C160 134 164 152 162 168 L158 190 L150 192 L144 168 L140 140 L138 122 Z" fill="'+a.skin+'"/><path d="M152 188 L150 202 M158 192 L160 206 M164 190 L166 202" stroke="'+a.skin+'" stroke-width="4" stroke-linecap="round"/></g>';
  }
  var hiBubble=(!outside&&pose==='hi')?'<g class="pixoro-hi-bubble"><rect x="148" y="6" width="52" height="22" rx="11" fill="#fff"/><text x="174" y="21" text-anchor="middle" font-size="12" font-weight="800" fill="#111">Hi 👋</text></g>':(!outside&&pose==='wave')?'<g class="pixoro-hi-bubble"><rect x="142" y="6" width="64" height="22" rx="11" fill="#fff"/><text x="174" y="21" text-anchor="middle" font-size="11" font-weight="800" fill="#111">Bye 👋</text></g>':'';
  var lips=(!outside&&pose==='hi')?'<g class="pixoro-mouth"><path d="M96 74 Q110 86 124 74 Q110 78 96 74 Z" fill="#B03A3A"/></g>':a.lips==='lipstick'?'<path d="M96 74 Q110 86 124 74 Q110 78 96 74 Z" fill="#E91E63"/>':'<path d="M96 74 Q110 84 124 74" stroke="#8A3A3A" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  var beardSvg='';
  if(a.beard==='beard') beardSvg='<path d="M78 58 Q110 96 142 58 Q138 92 110 94 Q82 92 78 58 Z" fill="'+H+'" opacity="0.85"/>';
  if(a.beard==='moustache') beardSvg='<path d="M96 70 Q110 62 124 70 Q118 76 110 73 Q102 76 96 70 Z" fill="'+H+'"/>';
  if(a.beard==='fullbeard') beardSvg='<path d="M74 52 Q74 98 110 100 Q146 98 146 52 Q146 78 132 86 Q110 92 88 86 Q74 78 74 52 Z" fill="'+H+'" opacity="0.9"/>';
  if(a.watch==='watch') beardSvg+='<rect x="150" y="168" width="16" height="11" rx="3" fill="#111"/><circle cx="158" cy="173" r="4" fill="#FFD700"/>';
  var acc='';
  if(a.accessory==='glasses') acc='<g stroke="#111" stroke-width="2" fill="rgba(255,255,255,.25)"><rect x="80" y="44" width="24" height="16" rx="6"/><rect x="116" y="44" width="24" height="16" rx="6"/><path d="M104 50 L116 50" stroke="#111" fill="none"/></g>';
  if(a.accessory==='cap') acc='<path d="M66 28 C66 8 92 0 112 2 C134 4 152 14 154 30 L66 30 Z" fill="#FF2D75"/><path d="M66 30 L154 30 L160 36 L60 36 Z" fill="#FF2D75"/>';
  if(a.accessory==='earring') acc='<circle cx="64" cy="62" r="4" fill="#FFD700"/><circle cx="156" cy="62" r="4" fill="#FFD700"/>';
  if(a.accessory==='necklace') acc='<path d="M92 100 Q110 118 128 100" stroke="#FFD700" stroke-width="3" fill="none"/><circle cx="110" cy="112" r="5" fill="#FFD700"/>';
  var expr=a.expression||'happy';
  var brows=expr==='serious'?'<path d="M84 38 L104 42 M116 42 L136 38" stroke="#111" stroke-width="2.5" fill="none" stroke-linecap="round"/>':'<path d="M84 40 Q94 34 104 40" stroke="#111" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M116 40 Q126 34 136 40" stroke="#111" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  var vb='0 0 220 360'; if(zoomMode==='face') vb='55 -5 110 110'; if(zoomMode==='hair') vb='45 -10 130 130'; if(zoomMode==='body') vb='50 80 120 180'; if(zoomMode==='closet') vb='50 85 120 160'; if(zoomMode==='accessories') vb='50 20 120 120';
  return '<svg viewBox="'+vb+'" width="100%" height="100%" style="background:transparent;display:block" preserveAspectRatio="xMidYMax meet"><g class="'+(outside?'':'pixoro-anim-body')+' pixoro-pose-'+pose+'">'
    + legs + shoes
    + shirt + '<rect x="100" y="82" width="20" height="18" rx="8" fill="'+a.skin+'"/>'
    + leftHand + rightArm
    + '<ellipse cx="68" cy="52" rx="7" ry="10" fill="'+a.skin+'"/><ellipse cx="152" cy="52" rx="7" ry="10" fill="'+a.skin+'"/>'
    + '<ellipse cx="110" cy="52" rx="42" ry="44" fill="'+a.skin+'"/>'
    + hair
    + '<g class="'+(outside?'':'pixoro-anim-eyes')+'"><ellipse cx="94" cy="52" rx="4.2" ry="5.2" fill="#111"/><ellipse cx="126" cy="52" rx="4.2" ry="5.2" fill="#111"/><circle cx="95" cy="50" r="1.4" fill="#fff"/><circle cx="127" cy="50" r="1.4" fill="#fff"/></g>'
    + brows + '<path d="M110 52 L106 64 Q110 68 114 64" stroke="#C88A5A" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    + lips + beardSvg + '<ellipse cx="86" cy="66" rx="6" ry="3" fill="#FF8FAB" opacity="0.55"/><ellipse cx="134" cy="66" rx="6" ry="3" fill="#FF8FAB" opacity="0.55"/>'
    + acc + hiBubble + '</g></svg>';
};
window.pixoroGetFullBodyAvatar=window.pixoroGetHumanAvatar;
window.pixoroRenderFullAvatar=function(){
  var p=document.getElementById('pixoroFullPreview');
  if(p){ p.innerHTML=window.pixoroGetHumanAvatar(window.pixoroFull,false,window._pixoroCurrentZoom||'full'); p.style.transform='rotateY('+(window._pixoroRotate||0)+'deg) scale('+(0.92*(window._pixoroZoomLevel||1))+')'; }
  var bg=document.getElementById('pixoroBgBox'); if(bg&&window.pixoroFull.bg) bg.style.background=window.pixoroFull.bg;
  var mh=document.getElementById('pixoroMiniHead'); if(mh) mh.innerHTML=window.pixoroGetHumanAvatar(window.pixoroFull,true,'face');
  window.pixoroShowBehindAvatar(); window.pixoroRenderEditTwoPhotos();
};
window.pixoroShowBehindAvatar=function(){
  var wrap=document.getElementById('profilePfpWrap'); if(!wrap) return;
  if(localStorage.getItem('pixoro_avatar_behind_photo')!=='1') return;
  wrap.style.width='84px'; wrap.style.height='84px'; wrap.style.borderRadius='50%'; wrap.style.overflow='hidden'; wrap.style.position='relative';
  var old=wrap.querySelector('.pixoro-behind-avatar'); if(old) old.remove();
  var back=document.createElement('div'); back.className='pixoro-behind-avatar';
  back.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;background:'+(window.pixoroFull.bg||'#FF8FAB');
  back.innerHTML=window.pixoroGetHumanAvatar(window.pixoroFull,true,'full'); wrap.prepend(back);
  var img=document.getElementById('pfpImg'); if(img){ img.style.position='relative'; img.style.zIndex='2'; img.style.width='100%'; img.style.height='100%'; img.style.objectFit='cover'; img.style.borderRadius='50%'; }
};
window.pixoroRenderEditTwoPhotos=function(){
  var wrap=document.getElementById('editTwoPhotos'); if(!wrap) return;
  var photo=window.pixoroMyPhotoUrl||window.MY_PFP||window.ME_PFP||(window.VIEW_PROFILE&&(window.VIEW_PROFILE.avatar_url||window.VIEW_PROFILE.profile_pic))||'';
  wrap.innerHTML='<div style="display:flex;gap:16px;justify-content:center;align-items:flex-end"><div onclick="pixoroOpenPhotoPicker()" class="pixoro-edit-photo-box" style="width:84px;height:84px;border-radius:50%;overflow:hidden;background:#222;cursor:pointer;border:2px solid #333;flex-shrink:0">'+(photo?'<img src="'+photo+'" style="width:100%;height:100%;object-fit:cover;display:block">':'<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#888;font-size:11px;text-align:center">Photo<br>Poduu</div>')+'</div><div onclick="pixoroGoAvatarEditor()" class="pixoro-edit-avatar-box" style="width:92px;height:130px;border-radius:14px;overflow:hidden;background:'+(window.pixoroFull.bg||'#FF8FAB')+';cursor:pointer;border:2px solid #333;flex-shrink:0;display:flex;align-items:flex-end;justify-content:center">'+window.pixoroGetHumanAvatar(window.pixoroFull,true,'full')+'</div></div><div style="display:flex;gap:16px;justify-content:center;margin-top:6px"><div style="width:84px;text-align:center;font-size:11px;color:#aaa">Photo</div><div style="width:92px;text-align:center;font-size:11px;color:#aaa">Avatar Edit</div></div>';
};
window.pixoroBox=function(override,onclick,zoomMode){ var tmp=Object.assign({},window.pixoroFull,override||{}); var outside=!(override&&override.pose); return '<div class="pixoro-mini-box" onclick="'+onclick+'"><div class="pixoro-mini-box-top"><div style="width:100%;height:100%;display:flex;align-items:flex-end;justify-content:center">'+window.pixoroGetHumanAvatar(tmp,outside,zoomMode||'full')+'</div></div></div>'; };
window.pixoroShowEditorTab=function(tab){
  document.querySelectorAll('.pixoro-tab').forEach(function(b){ b.classList.remove('active'); });
  var btns=document.querySelectorAll('.pixoro-tab'); var idx={style:0,body:0,hair:1,makeup:2,face:3,closet:4,accessories:5,pose:6,animations:6,bg:7}[tab]; if(btns[idx]) btns[idx].classList.add('active');
  var zoomMap={style:'full',body:'full',hair:'hair',makeup:'face',face:'face',closet:'closet',accessories:'accessories',pose:'full',animations:'full',bg:'full'};
  window._pixoroCurrentZoom=zoomMap[tab]||'full'; window.pixoroRenderFullAvatar();
  var c=document.getElementById('pixoroEditorContent'); if(!c) return;
  var grid=function(html){ if(Array.isArray(html)) html=html.join(''); return '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:4px 0">'+html+'</div>'; };
  if(tab==='style'||tab==='body') c.innerHTML=grid([
    window.pixoroBox({gender:'boy',bodyType:'slim'},"pixoroSetGender('boy');pixoroSetFull('bodyType','slim')",'full'),
    window.pixoroBox({gender:'girl',bodyType:'slim'},"pixoroSetGender('girl');pixoroSetFull('bodyType','slim')",'full'),
    window.pixoroBox({gender:'boy',bodyType:'gym'},"pixoroSetGender('boy');pixoroSetFull('bodyType','gym')",'full'),
    window.pixoroBox({gender:'girl',bodyType:'gym'},"pixoroSetGender('girl');pixoroSetFull('bodyType','gym')",'full'),
    window.pixoroBox({gender:'boy',bodyType:'plus'},"pixoroSetGender('boy');pixoroSetFull('bodyType','plus')",'full'),
    window.pixoroBox({gender:'girl',bodyType:'plus'},"pixoroSetGender('girl');pixoroSetFull('bodyType','plus')",'full'),
    window.pixoroBox({gender:'boy',bodyType:'gym',shirtColor:'#0095F6'},"pixoroSetGender('boy');pixoroSetFull('bodyType','gym')",'full'),
    window.pixoroBox({gender:'girl',bodyType:'gym',shirtColor:'#FF8FAB'},"pixoroSetGender('girl');pixoroSetFull('bodyType','gym')",'full')
  ].join(''));
  if(tab==='hair') c.innerHTML='<div style="font-size:12px;color:#aaa">Hair Style - Thala Zoom da</div>'+grid(['short','long','puff','ponytail','bun','braid','side','curly','buzz','twoBun'].map(function(s){ return window.pixoroBox({hairStyle:s},"pixoroSetHairStyle('"+s+"')",'hair'); }).join(''))+'<div style="font-size:12px;color:#aaa;margin-top:8px">Hair Colour</div>'+grid(['#1A1A1A','#3A2415','#5C3A00','#FFD700','#FF6B6B','#0095F6','#FF8FAB','#888888'].map(function(col){ return window.pixoroBox({hairColor:col},"pixoroSetHairColor('"+col+"')",'hair'); }).join(''))+'<div style="font-size:12px;color:#aaa;margin-top:8px">Fade / Length</div>'+grid([
    window.pixoroBox({hairStyle:'buzz'},"pixoroSetHairStyle('buzz')",'hair'),
    window.pixoroBox({hairStyle:'short'},"pixoroSetHairStyle('short')",'hair'),
    window.pixoroBox({hairStyle:'long'},"pixoroSetHairStyle('long')",'hair'),
    window.pixoroBox({hairStyle:'curly'},"pixoroSetHairStyle('curly')",'hair')
  ].join(''));
  if(tab==='face') c.innerHTML='<div style="font-size:12px;color:#aaa">Skin - Zoom da</div>'+grid(['#F1C27D','#E8B88A','#C68642','#8D5524','#FFDAB9','#A0522D','#FFE0BD','#6B4226'].map(function(s){ return window.pixoroBox({skin:s},"pixoroSetFull('skin','"+s+"')",'face'); }).join(''))+'<div style="font-size:12px;color:#aaa;margin-top:8px">Beard / Moustache</div>'+grid([
    window.pixoroBox({beard:'none'},"pixoroSetFull('beard','none')",'face'),
    window.pixoroBox({beard:'beard'},"pixoroSetFull('beard','beard')",'face'),
    window.pixoroBox({beard:'moustache'},"pixoroSetFull('beard','moustache')",'face'),
    window.pixoroBox({beard:'fullbeard'},"pixoroSetFull('beard','fullbeard')",'face')
  ].join(''))+'<div style="font-size:12px;color:#aaa;margin-top:8px">Expression</div>'+grid([
    window.pixoroBox({expression:'happy'},"pixoroSetFull('expression','happy')",'face'),
    window.pixoroBox({expression:'cool'},"pixoroSetFull('expression','cool')",'face'),
    window.pixoroBox({expression:'serious'},"pixoroSetFull('expression','serious')",'face'),
    window.pixoroBox({expression:'happy',accessory:'glasses'},"pixoroSetFull('accessory','glasses')",'face')
  ].join(''));
  if(tab==='makeup') c.innerHTML=grid([
    window.pixoroBox({lips:'smile'},"pixoroSetFull('lips','smile')",'face'),
    window.pixoroBox({lips:'lipstick'},"pixoroSetFull('lips','lipstick')",'face'),
    window.pixoroBox({lips:'line'},"pixoroSetFull('lips','line')",'face'),
    window.pixoroBox({lips:'smile',skin:'#FFDAB9'},"pixoroSetFull('skin','#FFDAB9')",'face'),
    window.pixoroBox({lips:'lipstick',skin:'#F1C27D'},"pixoroSetFull('lips','lipstick')",'face'),
    window.pixoroBox({lips:'smile',expression:'cool'},"pixoroSetFull('expression','cool')",'face'),
    window.pixoroBox({lips:'smile',expression:'serious'},"pixoroSetFull('expression','serious')",'face'),
    window.pixoroBox({lips:'line',skin:'#E8B88A'},"pixoroSetFull('skin','#E8B88A')",'face')
  ].join(''));
  if(tab==='closet') c.innerHTML='<div style="font-size:12px;color:#aaa">Shirt - Body Zoom da</div>'+grid(['#0095F6','#FF8FAB','#FFFFFF','#111111','#FFD700','#00C853','#FF6B00','#8E24AA','#FF5252','#00BCD4'].map(function(col){ return window.pixoroBox({shirtColor:col},"pixoroSetFull('shirtColor','"+col+"')",'closet'); }).join(''))+'<div style="font-size:12px;color:#aaa;margin-top:8px">Pant - Body Zoom da</div>'+grid(['#222222','#111111','#0095F6','#FF8FAB','#FFFFFF','#5C3A00','#FFD700','#00C853'].map(function(col){ return window.pixoroBox({pantsColor:col},"pixoroSetFull('pantsColor','"+col+"')",'closet'); }).join(''));
  if(tab==='accessories') c.innerHTML='<div style="font-size:12px;color:#aaa">Accessories - Zoom da</div>'+grid([
    window.pixoroBox({accessory:'none',watch:'none'},"pixoroSetFull('accessory','none');pixoroSetFull('watch','none')",'accessories'),
    window.pixoroBox({accessory:'glasses'},"pixoroSetFull('accessory','glasses')",'accessories'),
    window.pixoroBox({accessory:'cap'},"pixoroSetFull('accessory','cap')",'accessories'),
    window.pixoroBox({accessory:'earring'},"pixoroSetFull('accessory','earring')",'accessories'),
    window.pixoroBox({accessory:'necklace'},"pixoroSetFull('accessory','necklace')",'accessories'),
    window.pixoroBox({watch:'watch'},"pixoroSetFull('watch','watch')",'accessories'),
    window.pixoroBox({watch:'watch',accessory:'glasses'},"pixoroSetFull('watch','watch');pixoroSetFull('accessory','glasses')",'accessories'),
    window.pixoroBox({accessory:'cap',gender:'boy'},"pixoroSetFull('accessory','cap')",'accessories')
  ].join(''));
  if(tab==='pose'||tab==='animations') c.innerHTML=grid([
    window.pixoroBox({pose:'hi'},"pixoroSetPose('hi')",'full'),
    window.pixoroBox({pose:'wave'},"pixoroSetPose('wave')",'full'),
    window.pixoroBox({pose:'stand'},"pixoroSetPose('stand')",'full'),
    window.pixoroBox({pose:'walk'},"pixoroSetPose('walk')",'full'),
    window.pixoroBox({pose:'sit'},"pixoroSetPose('sit')",'full'),
    window.pixoroBox({pose:'dance'},"pixoroSetPose('dance')",'full'),
    window.pixoroBox({pose:'idle'},"pixoroSetPose('idle')",'full'),
    window.pixoroBox({pose:'hi',bodyType:'gym'},"pixoroSetPose('hi')",'full')
  ].join(''));
  if(tab==='bg') c.innerHTML='<div style="font-size:12px;color:#aaa">Background - Neon Black Blue Studio Nature</div>'+grid([
    window.pixoroBox({bg:'linear-gradient(180deg,#FFC0D6,#FF8FAB)'},"pixoroSetFull('bg','linear-gradient(180deg,#FFC0D6,#FF8FAB)')",'full'),
    window.pixoroBox({bg:'#111111'},"pixoroSetFull('bg','#111111')",'full'),
    window.pixoroBox({bg:'linear-gradient(180deg,#00E5FF,#2B3FE0)'},"pixoroSetFull('bg','linear-gradient(180deg,#00E5FF,#2B3FE0)')",'full'),
    window.pixoroBox({bg:'linear-gradient(180deg,#FFE0B2,#FF8FAB)'},"pixoroSetFull('bg','linear-gradient(180deg,#FFE0B2,#FF8FAB)')",'full'),
    window.pixoroBox({bg:'#00C853'},"pixoroSetFull('bg','#00C853')",'full'),
    window.pixoroBox({bg:'linear-gradient(180deg,#8E24AA,#FF2D75)'},"pixoroSetFull('bg','linear-gradient(180deg,#8E24AA,#FF2D75)')",'full'),
    window.pixoroBox({bg:'radial-gradient(circle at 50% 35%,#353546,#111118 65%,#050507)'},"pixoroSetFull('bg','radial-gradient(circle at 50% 35%,#353546,#111118 65%,#050507)')",'full'),
    window.pixoroBox({bg:'linear-gradient(180deg,#A8E063,#56AB2F)'},"pixoroSetFull('bg','linear-gradient(180deg,#A8E063,#56AB2F)')",'full')
  ].join(''))+'<div class="pixoro-advanced-row"><button class="pixoro-voice-btn" onclick="pixoroVoiceLipSync()">🎤 Voice Lip Sync</button><button onclick="pixoroResetAvatar()">Reset Avatar</button><label>📷 Photo Import<input type="file" accept="image/*" style="display:none" onchange="pixoroPhotoImport(event)"></label></div>';
};
window.pixoroSaveAvatarEditor=function(){ window.pixoroSaveLocal(); window.pixoroRenderFullAvatar(); location.href='profile.html'; };
window.pixoroProfilePfpClick=function(){ var w=document.getElementById('profilePfpWrap'); if(w) w.classList.toggle('pixoro-fullscreen'); };
window.pixoroFlipAvatar=function(){}; window.pixoroPopOut=function(){};
document.addEventListener('DOMContentLoaded',function(){
  try{ var v=localStorage.getItem('pixoro_full_v1283')||localStorage.getItem('pixoro_full_v1282')||localStorage.getItem('pixoro_full_v1281')||localStorage.getItem('pixoro_full_v1280'); if(v) window.pixoroFull=Object.assign(window.pixoroFull,JSON.parse(v)); }catch(e){}
  if(!window.pixoroFull.bodyType) window.pixoroFull.bodyType='slim';
  if(!window.pixoroFull.beard) window.pixoroFull.beard='none';
  if(!window.pixoroFull.watch) window.pixoroFull.watch='none';
  if(window.pixoroFull.pose==='hi') window.pixoroFull.pose='stand';
  window._pixoroZoomLevel=1; window._pixoroRotate=0; window._pixoroCurrentZoom='full';
  var bg=document.getElementById('pixoroBgBox'); if(bg) bg.style.background=window.pixoroFull.bg||'#FF8FAB';
  var p=document.getElementById('pixoroFullPreview'); if(p) p.style.transform='scale(0.92)';
  window.pixoroShowEditorTab('style'); window.pixoroRenderFullAvatar();
  setTimeout(function(){ window.pixoroPlayHiOnce(); },400);
});
