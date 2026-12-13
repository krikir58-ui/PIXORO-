// ===== PIXORO AVATAR EDITOR - v1303 - 2D FULL WORK da =====
window.pixoroFull = { enabled:true, gender:'girl', skin:'#F1C27D', hairStyle:'puff', hairColor:'#3A2415', lips:'smile', pose:'stand', shirtStyle:'dress', shirtColor:'#FFFFFF', pantsStyle:'skirt', pantsColor:'#FF8FAB', shoes:'#111111', bg:'linear-gradient(180deg,#FFC0D6,#FF8FAB)', accessory:'none', expression:'happy', bodyType:'slim', beard:'none', watch:'none' };
window._pixoroHiPlayed=false; window._pixoroHiTimer=null; window._pixoroCurrentZoom='full';
window._pixoroHistory=[]; window._pixoroFuture=[]; window._pixoroZoomLevel=1; window._pixoroRotate=0;

window.pixoroPushHistory=function(){ try{ window._pixoroHistory.push(JSON.stringify(window.pixoroFull)); if(window._pixoroHistory.length>25) window._pixoroHistory.shift(); window._pixoroFuture=[]; }catch(e){} };
window.pixoroUndo=function(){ if(!window._pixoroHistory.length) return; window._pixoroFuture.push(JSON.stringify(window.pixoroFull)); try{ window.pixoroFull=JSON.parse(window._pixoroHistory.pop()); }catch(e){} window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };
window.pixoroRedo=function(){ if(!window._pixoroFuture.length) return; window._pixoroHistory.push(JSON.stringify(window.pixoroFull)); try{ window.pixoroFull=JSON.parse(window._pixoroFuture.pop()); }catch(e){} window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };
window.pixoroRotateCamera=function(d){ window._pixoroRotate=(window._pixoroRotate||0)+d*45; window.pixoroRenderFullAvatar(); };
window.pixoroZoomCamera=function(d){ window._pixoroZoomLevel=Math.max(.6,Math.min(2.2,(window._pixoroZoomLevel||1)+d*.2)); window.pixoroRenderFullAvatar(); };
window.pixoroResetAvatar=function(){ window.pixoroPushHistory(); window.pixoroFull={enabled:true,gender:'girl',skin:'#F1C27D',hairStyle:'puff',hairColor:'#3A2415',lips:'smile',pose:'stand',shirtStyle:'dress',shirtColor:'#FFFFFF',pantsStyle:'skirt',pantsColor:'#FF8FAB',shoes:'#111111',bg:'linear-gradient(180deg,#FFC0D6,#FF8FAB)',accessory:'none',expression:'happy',bodyType:'slim',beard:'none',watch:'none'}; window._pixoroZoomLevel=1; window._pixoroRotate=0; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); };

window.pixoroPlayHiOnce=function(){ if(window._pixoroHiPlayed) return; window._pixoroHiPlayed=true; window.pixoroFull.pose='hi'; window.pixoroRenderFullAvatar(); try{ speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance('Hi da')); }catch(e){} clearTimeout(window._pixoroHiTimer); window._pixoroHiTimer=setTimeout(function(){ if(window.pixoroFull.pose==='hi'){ window.pixoroFull.pose='stand'; window.pixoroRenderFullAvatar(); } },2200); };
window.pixoroAfterChangeHi=function(){ window._pixoroHiPlayed=false; window.pixoroPlayHiOnce(); };
window.pixoroSetGender=function(g){ window.pixoroPushHistory(); window.pixoroFull.gender=g; if(g==='boy'){ window.pixoroFull.hairStyle='short'; window.pixoroFull.shirtStyle='tee'; window.pixoroFull.pantsStyle='pant'; window.pixoroFull.pantsColor='#222222'; } else { window.pixoroFull.hairStyle='puff'; window.pixoroFull.shirtStyle='dress'; window.pixoroFull.pantsStyle='skirt'; window.pixoroFull.pantsColor='#FF8FAB'; } window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetHairStyle=function(s){ window.pixoroPushHistory(); window.pixoroFull.hairStyle=s; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetHairColor=function(c){ window.pixoroPushHistory(); window.pixoroFull.hairColor=c; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetFull=function(k,v){ window.pixoroPushHistory(); window.pixoroFull[k]=v; window.pixoroRenderFullAvatar(); window.pixoroSaveLocal(); window.pixoroAfterChangeHi(); };
window.pixoroSetPose=function(p){ window.pixoroFull.pose=p; window.pixoroRenderFullAvatar(); if(p==='hi'){ try{speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance('Hi da'));}catch(e){} } if(p==='bye'||p==='wave'){ try{speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance('Bye da'));}catch(e){} } window.pixoroSaveLocal(); };
window.pixoroSaveLocal=function(){ try{ localStorage.setItem('pixoro_full_v1303',JSON.stringify(window.pixoroFull)); localStorage.setItem('pixoro_full_v1302',JSON.stringify(window.pixoroFull)); }catch(e){} };
window.pixoroVoiceLipSync=function(){ window.pixoroSetPose('hi'); };
window.pixoroPhotoImport=function(ev){ var f=ev.target.files&&ev.target.files[0]; if(!f) return; var r=new FileReader(); r.onload=function(e){ window.MY_PFP=e.target.result; window.pixoroSaveLocal(); }; r.readAsDataURL(f); };

window.pixoroGetHumanAvatar=function(a,outside,zoomMode){
  a=Object.assign({},window.pixoroFull,a||{});
  var vb = zoomMode==='face' ? '55 -5 110 110' : zoomMode==='hair' ? '45 -10 130 130' : zoomMode==='leg' ? '50 180 120 180' : zoomMode==='closet' ? '50 85 120 160' : '0 0 220 360';
  var pose=a.pose||'stand';
  var hair='<path d="M66 26 C66 6 92 0 112 2 C136 4 150 20 148 48 C146 52 142 46 140 36 C132 18 108 16 94 20 C80 24 68 34 66 48 Z" fill="'+a.hairColor+'"/>';
  if(a.hairStyle==='short') hair='<path d="M68 30 C68 6 92 0 112 2 C136 4 150 20 148 44 C146 48 142 42 140 32 C132 16 108 14 94 18 C80 22 70 32 68 44 Z" fill="'+a.hairColor+'"/>';
  if(a.hairStyle==='long') hair+='<path d="M66 38 L66 110 L78 110 L78 38 Z M142 38 L154 110 L142 110 Z" fill="'+a.hairColor+'"/>';
  if(a.hairStyle==='bun') hair+='<circle cx="110" cy="0" r="16" fill="'+a.hairColor+'"/>';
  var legFill = a.gender==='girl' ? a.skin : a.pantsColor;
  var rightArm = (pose==='hi'||pose==='wave'||pose==='bye')
    ? '<g class="pixoro-arm-hi"><path d="M146 118 C158 100 166 84 172 70 L180 74 L166 118 Z" fill="'+a.skin+'"/><circle cx="176" cy="66" r="8" fill="'+a.skin+'"/></g>'
    : '<path d="M146 118 C160 134 164 152 162 168 L158 190 L150 192 L144 168 L140 140 Z" fill="'+a.skin+'"/>';
  var bubble = pose==='hi' ? '<g><rect x="148" y="4" width="56" height="24" rx="12" fill="#fff"/><text x="176" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="#111">Hi 👋</text></g>' : (pose==='bye'||pose==='wave') ? '<g><rect x="142" y="4" width="64" height="24" rx="12" fill="#fff"/><text x="174" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#111">Bye 👋</text></g>' : '';
  var beard = a.beard==='beard' ? '<path d="M78 58 Q110 96 142 58 Q138 92 110 94 Q82 92 78 58 Z" fill="'+a.hairColor+'" opacity="0.85"/>' : '';
  var acc = a.accessory==='glasses' ? '<g stroke="#111" stroke-width="2" fill="rgba(255,255,255,.25)"><rect x="80" y="44" width="24" height="16" rx="6"/><rect x="116" y="44" width="24" height="16" rx="6"/></g>' : a.accessory==='cap' ? '<path d="M66 28 C66 8 92 0 112 2 C134 4 152 14 154 30 L66 30 Z" fill="#FF2D75"/>' : '';
  var watch = a.watch==='watch' ? '<rect x="150" y="168" width="16" height="11" rx="3" fill="#111"/>' : '';
  return '<svg viewBox="'+vb+'" width="100%" height="100%" style="display:block;background:transparent" preserveAspectRatio="xMidYMax meet"><g class="pixoro-anim-body">'
    +'<path d="M96 208 L110 208 L108 330 L98 330 Z M112 208 L126 208 L124 330 L114 330 Z" fill="'+legFill+'"/>'
    +'<ellipse cx="104" cy="338" rx="12" ry="6" fill="'+a.shoes+'"/><ellipse cx="120" cy="338" rx="12" ry="6" fill="'+a.shoes+'"/>'
    +'<path d="M74 108 C78 100 92 94 110 94 C128 94 142 100 146 108 L150 126 L144 128 L146 210 L74 210 L76 128 L70 126 Z" fill="'+a.shirtColor+'"/>'
    +(a.gender==='girl'?'<path d="M74 210 L146 210 L154 248 L66 248 Z" fill="'+a.pantsColor+'"/>':'')
    +'<path d="M74 118 C60 134 54 152 56 168 L62 190 L70 192 L76 168 L80 140 Z" fill="'+a.skin+'"/>'
    + rightArm
    +'<ellipse cx="110" cy="52" rx="42" ry="44" fill="'+a.skin+'"/>'+hair
    +'<ellipse cx="94" cy="52" rx="4" ry="5" fill="#111"/><ellipse cx="126" cy="52" rx="4" ry="5" fill="#111"/>'
    +'<path d="M96 74 Q110 84 124 74" stroke="#8A3A3A" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
    + beard + acc + watch + bubble + '</g></svg>';
};
window.pixoroGetFullBodyAvatar=window.pixoroGetHumanAvatar;

window.pixoroRenderFullAvatar=function(){
  var p=document.getElementById('pixoroFullPreview');
  if(p){ p.innerHTML=window.pixoroGetHumanAvatar(window.pixoroFull,false,window._pixoroCurrentZoom||'full'); p.style.transform='rotateY('+(window._pixoroRotate||0)+'deg) scale('+(0.92*(window._pixoroZoomLevel||1))+')'; }
  var bg=document.getElementById('pixoroBgBox'); if(bg) bg.style.background=window.pixoroFull.bg;
  var v=document.getElementById('pixoro3dViewer'); if(v) v.style.background=window.pixoroFull.bg;
  var mh=document.getElementById('pixoroMiniHead'); if(mh) mh.innerHTML=window.pixoroGetHumanAvatar(window.pixoroFull,true,'face');
};
window.pixoroShowBehindAvatar=function(){}; window.pixoroRenderEditTwoPhotos=function(){};
window.pixoroBox=function(override,onclick,zoomMode){ var tmp=Object.assign({},window.pixoroFull,override||{}); return '<div class="pixoro-mini-box" onclick="'+onclick+'"><div class="pixoro-mini-box-top">'+window.pixoroGetHumanAvatar(tmp,true,zoomMode||'full')+'</div></div>'; };

window.pixoroShowEditorTab=function(tab){
  document.querySelectorAll('.pixoro-tab').forEach(function(b){ b.classList.remove('active'); if(b.getAttribute('onclick')&&b.getAttribute('onclick').includes("'"+tab+"'")) b.classList.add('active'); });
  var zoomMap={style:'full',body:'full',hair:'hair',makeup:'face',face:'face',closet:'closet',accessories:'face',pose:'full',animations:'full',bg:'full'};
  window._pixoroCurrentZoom=zoomMap[tab]||'full'; window.pixoroRenderFullAvatar();
  var c=document.getElementById('pixoroEditorContent'); if(!c) return;
  var grid=function(arr){ return '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:4px 0">'+arr.join('')+'</div>'; };
  if(tab==='style'||tab==='body') c.innerHTML=grid([window.pixoroBox({gender:'boy',bodyType:'slim'},"pixoroSetGender('boy')",'full'),window.pixoroBox({gender:'girl',bodyType:'slim'},"pixoroSetGender('girl')",'full'),window.pixoroBox({gender:'boy',shirtColor:'#0095F6'},"pixoroSetGender('boy')",'full'),window.pixoroBox({gender:'girl',shirtColor:'#FF8FAB'},"pixoroSetGender('girl')",'full')]);
  else if(tab==='hair') c.innerHTML=grid(['short','long','puff','bun'].map(function(s){ return window.pixoroBox({hairStyle:s},"pixoroSetHairStyle('"+s+"')",'hair'); }).concat(['#1A1A1A','#3A2415','#FFD700','#FF8FAB'].map(function(col){ return window.pixoroBox({hairColor:col},"pixoroSetHairColor('"+col+"')",'hair'); })));
  else if(tab==='face'||tab==='makeup') c.innerHTML=grid(['#F1C27D','#E8B88A','#C68642','#8D5524','#FFDAB9','#A0522D','#FFE0BD','#FF8FAB'].map(function(s){ return window.pixoroBox({skin:s},"pixoroSetFull('skin','"+s+"')",'face'); }));
  else if(tab==='closet') c.innerHTML=grid(['#0095F6','#FF8FAB','#FFFFFF','#111111','#FFD700','#00C853','#FF6B00','#8E24AA'].map(function(col){ return window.pixoroBox({shirtColor:col},"pixoroSetFull('shirtColor','"+col+"')",'closet'); }));
  else if(tab==='accessories') c.innerHTML=grid([window.pixoroBox({accessory:'glasses'},"pixoroSetFull('accessory','glasses')",'face'),window.pixoroBox({accessory:'cap'},"pixoroSetFull('accessory','cap')",'face'),window.pixoroBox({watch:'watch'},"pixoroSetFull('watch','watch')",'full'),window.pixoroBox({accessory:'none'},"pixoroSetFull('accessory','none')",'full')]);
  else if(tab==='pose'||tab==='animations') c.innerHTML=grid([window.pixoroBox({pose:'hi'},"pixoroSetPose('hi')",'full'),window.pixoroBox({pose:'wave'},"pixoroSetPose('bye')",'full'),window.pixoroBox({pose:'stand'},"pixoroSetPose('stand')",'full'),window.pixoroBox({pose:'dance'},"pixoroSetPose('dance')",'full')]);
  else if(tab==='bg') c.innerHTML=grid(['linear-gradient(180deg,#FFC0D6,#FF8FAB)','#111111','linear-gradient(180deg,#00E5FF,#2B3FE0)','#00C853'].map(function(col){ return window.pixoroBox({bg:col},"pixoroSetFull('bg','"+col+"')",'full'); }));
  else c.innerHTML=grid([window.pixoroBox({pantsColor:'#222222'},"pixoroSetFull('pantsColor','#222222')",'leg'),window.pixoroBox({pantsColor:'#0095F6'},"pixoroSetFull('pantsColor','#0095F6')",'leg'),window.pixoroBox({pantsColor:'#FF8FAB'},"pixoroSetFull('pantsColor','#FF8FAB')",'leg'),window.pixoroBox({pantsColor:'#FFFFFF'},"pixoroSetFull('pantsColor','#FFFFFF')",'leg')]);
};
window.pixoroSaveAvatarEditor=function(){ window.pixoroSaveLocal(); location.href='profile.html'; };
window.pixoroProfilePfpClick=function(){}; window.pixoroFlipAvatar=function(){}; window.pixoroPopOut=function(){};

document.addEventListener('DOMContentLoaded',function(){
  try{ var v=localStorage.getItem('pixoro_full_v1303')||localStorage.getItem('pixoro_full_v1302'); if(v) window.pixoroFull=Object.assign(window.pixoroFull,JSON.parse(v)); }catch(e){}
  if(window.pixoroFull.pose==='hi') window.pixoroFull.pose='stand';
  window.pixoroRenderFullAvatar();
  window.pixoroShowEditorTab('body');
  setTimeout(function(){ window.pixoroPlayHiOnce(); },600);
});
